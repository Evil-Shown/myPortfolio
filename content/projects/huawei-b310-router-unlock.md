# Huawei B310s-927 — Firmware Reverse Engineering, Root Access & Carrier Unlock

**Date:** 25 December 2026  
**Project Type:** Independent Embedded Systems / Firmware Security Research  
**Development Duration:** Approximately 12 hours (single-day sprint)  
**Hardware:** Personally owned Huawei B310s-927 (`HardwareVersion: WL1B310TM`) — HiSilicon hi6930 / Balong V7R11, Linux 3.4.5  
**Initial State:** Carrier-locked (Mobitel) on firmware `21.333.01.00.393`, WebUI `17.100.09.00.03`  
**Final State:** Root-enabled firmware (`21.321.03.00.00` stack), SIM-unlocked and verified on a Hutch LTE SIM  
**Repository:** [github.com/Evil-Shown/Huawei-B310-Router-Unlock](https://github.com/Evil-Shown/Huawei-B310-Router-Unlock)

> **One-line summary:** I unlocked a carrier-restricted Huawei B310s-927 router purely in software by reverse-engineering its Balong firmware container and signing system, building and re-signing a minimal modified update image, flashing it through the router's own WebUI, and clearing the SIM-lock record from a root shell — with no UART, soldering, USB dongle, or paid unlock service.

---

## Project Overview

The router shipped with provider-imposed restrictions: it was locked to a single carrier and its update path would not accept a normal modified firmware. Rather than use specialist hardware or a paid unlocking service, I treated it as a complete embedded-systems research problem: understand the device, understand its update and verification logic, make the smallest possible modification, test it safely, and prove the result on live hardware.

The work covered firmware container parsing, CRC and RSA signature analysis, ARM kernel symbol analysis, control-flow review of the update validator, custom image rebuild and re-signing, Web API automation, and root-level modem configuration. The final outcome was a working, identity-preserving carrier unlock — IMEI, serial number and Wi-Fi MAC all remained unchanged — and a reproducible public toolkit (144 tracked files, 53 tool scripts, 15 technical documents, a one-command PowerShell unlocker, and a signed release image).

---

## At a Glance

| | |
|---|---|
| **Target** | Huawei B310s-927 (`WL1B310TM`), HiSilicon hi6930, Balong V7R11, Linux 3.4.5 |
| **Problem** | Carrier SIM lock + restricted update path on stock firmware |
| **Approach** | Reverse-engineer firmware format → build minimal modified image → re-sign → flash via WebUI → root → clear NV simlock |
| **Key mechanism** | Signed Balong update package (RSA-2048 v1.3), password-protected root telnet autorun, RAM-only AT datalock bypass, NV item 8268 rewrite |
| **Result** | Root shell achieved, SIM lock removed, Hutch LTE Band 3 registration verified |
| **Safety** | Offline verification before flashing, identity guard, NV backup before write, single-attempt flash, no kernel code modified |
| **Artifacts** | Public repo with toolkit, release image, runbooks, research archive and result logs |

---

## Technical Approach

### 1. Reconnaissance & Firmware Investigation

I began by collecting and comparing the available firmware images for the B310s-927 family: a third-party vendor "unlock" repack (`21.321.03.00.306`, 10 sections, 57.9 MB) and genuine stock images (`21.311`, `21.316`, 11 sections including a WebUI partition).

I mapped the Balong UPDATE container format in detail:

- A `0x5c`-byte prefix followed by typed sections with `0x55AA5AA5` headers (`0x60` bytes each).
- Section types covering fastboot, partition table, kernel, VxWorks modem, DSP, NV defaults, system (`0x590000`), app (`0x5a0000`) and WebUI (`0x5b0000`).
- Filesystems packed as `newc` cpio archives.
- A per-section `CRC-16/X25` header checksum and a table of CRC-16/X25 checksums for every 4 KiB data block.

Crucially, I audited the third-party "unlock" repack before trusting it. Its `autorun.sh` opened a **passwordless root telnet**, started `adbd`, and applied three `/dev/kmem` kernel patches copied from a different model (`B315s-22`). Static analysis against the 927 kernel's 49,827 `kallsyms` symbols showed those patch offsets were **wrong for this kernel** — one landed in `Tbsp_nvm_get_nv_num`, where it would corrupt a loop counter and risk runaway writes. I rejected that image as unsafe and recovered the exact genuine stock `autorun.sh` from the clean firmware for reference.

I also established the real constraints: there is no wire-free rescue if a flash leaves the router unbootable, and flashing the `21.321` stack over `21.333` is an irreversible downgrade (21.333 is OTA-only with no standalone image).

### 2. Reverse-Engineering the Update & Signature System

The core research was understanding exactly what the router's update validator checks — and what it trusts.

- **Container round-trip:** I built a parser/builder that reconstructs a stock image byte-for-byte, with all 14,208 CRC-16/X25 blocks verifying correctly.
- **Signature blob:** I found the signature block at the end of section 0's payload, marked `0xFFAAAFFA`, containing a 904-byte wrapper (base64 package version, product ID `BV7R11C`, optional WebUI version, marker `0xA0ABACAE`) and a body of per-component 264-byte records: a 256-byte RSA signature, a flag, and a component type. Each record is RSASSA-PKCS1-v1_5 over the raw 32-byte SHA-256 of the section, RSA-2048, e=65537. There is also a dedicated attachment record (`0xF1F2F3F4`).
- **Signing key and tooling:** The signature uses the publicly leaked Huawei v1.3 key pair (public-key SHA-256 `778a8d17…`, also embedded in the router's `huaweidload` installer). I extracted the key material from the community signing tool `s.exe` and validated it by stripping and re-signing the genuine `AT_01` image — producing a **byte-for-byte identical copy of the vendor-signed file**.
- **Validator analysis:** Static review of `huaweidload`, `update`, `multiupg`, `webserver` and `libwebsdk.so` revealed how version, product ID and WebUI fields are compared, and why naive repacks fail.

### 3. Building the Minimal Signed Image ("Option A")

Instead of replacing the firmware wholesale, I built the smallest viable modification on top of the genuine 10-section `21.321.03.00.306` base:

- Only the system section (`0x590000`) was changed: `etc/autorun.sh` was replaced with a minimal script that keeps all stock boot actions, keeps the existing WebUI boot hook, and starts a **password-protected, fail-closed** `busybox telnetd` via `/bin/login`.
- `etc/passwd` and `etc/shadow` were added **inside the image**, because `/system` is mounted read-only and `/etc` is a symlink into it — credentials written at boot would never persist.
- The vendor's passwordless telnet, `adbd`, and unsafe kernel code patches were deliberately omitted.
- All 10 section-header version strings were rewritten to `:BV7R11C:21.333.01.00.393` to satisfy the anti-downgrade check, the cpio archive was rebuilt with 512-byte alignment, every data-block and header CRC was regenerated, and the image was re-signed.

I then wrote `verify_signed.py`, an offline verifier that validates the container structure, every header and block CRC, the signature marker/length/key hash, the wrapper fields, and all per-section RSA signatures before anything is sent to the router.

#### Failure, root cause and fix

The first signed build was rejected with `OnlineUpdateStatus=70` after reboot (the router safely returned on its old firmware). Instead of guessing, I traced the check in `huaweidload`: `dload_check_component_type` sets the "has WebUI version" flag only when a `0x5b0000` WebUI component exists. The 10-section image has no WebUI section, so passing `-i WEBUI:..._CPE` made the wrapper claim a WebUI version while the flag was zero — and `dload_verify_webui_ver` rejected the mismatch. Re-signing **without** the `-i WEBUI` argument produced a wrapper matching genuine `AT_01`, and the image was accepted with `OnlineUpdateStatus=90`.

### 4. Live Flash & Root Access

I implemented the router's WebUI local-update flow in Python (`flash_signed.py`): session token retrieval, SHA-256 challenge login, single-use CSRF token handling, multipart upload, and status polling.

Safety rails were built in:

- SHA-256 verification of the image before upload.
- An **identity guard** that refuses to proceed unless the device identifies as `B310*` / `WL1B310TM` — important because another router at the same default `192.168.8.1` address can answer if the PC switches Wi-Fi networks.
- Single attempt, no retries, explicit risk acceptance.

**Live result:** upload returned HTTP 200, status moved `60` → router offline → rebooting → back with `OnlineUpdateStatus=90` after ~136 seconds. `SoftwareVersion=21.321.03.00.00`, WebUI `17.100.09.00.03`, telnet port 23 open, and IMEI, serial and MAC unchanged.

### 5. Root-Level Carrier Unlock

Over telnet, I logged in as `root` (`uid=0`), fixed the minimal `PATH`, and copied `/system/xbin/atc` (mode `0600`) to `/tmp/atc` with execute permission.

The AT/NV read and write commands were still refused with `ERROR`: the kernel AT module gates them behind the global `g_bAtDataLocked` flag. I resolved its runtime address from `/proc/kallsyms` and zeroed **only that single byte in RAM via `/dev/kmem`** — a deliberately RAM-only, reboot-resetting change that modifies no kernel code and avoids the vendor's mis-derived instruction patches.

With the AT channel usable, I backed up and cleared the simlock NV record:

| Stage | Value / Result |
|---|---|
| NV item 8268 before | `01 00 00 00 01 00 00 00 04 00 00 00` (locked) |
| Write via `AT^NVWREX` | `OK` |
| Read-back | `01 00 00 00 02 00 00 00 0A 00 00 00` (unlocked) |
| After reboot | Unlocked value persisted; re-verified with a read-only check |
| Hutch SIM test | Registered on LTE Band 3; `AT+COPS?` → `HUTCH`; `AT^CARDLOCK?` → `2,10,0` |
| Identity | IMEI, serial, Wi-Fi MAC and RF calibration untouched |

Side findings included the modem's band support (LTE B3 and B40 only on this variant), live RF metrics (RSRP ≈ −110…−114 dBm, SINR ≈ 3–6 dB, ~9 Mbps on a one-bar signal), and an APN/PDP behaviour worth noting for future tuning.

### 6. Tooling, Documentation & Responsible Release

The research was packaged into a reproducible public repository:

- **53 tool scripts** — Balong parser/builder, firmware image builder, signing verifier, guarded WebUI flasher, telnet NV unlocker, diagnostics, reverse-engineering helpers.
- **15 technical documents (~2,000 lines)** — full write-up, runbooks, rollback plan, UART notes, analysis, build specs and result records.
- **One-command Windows unlocker** (`Unlock-B310.ps1`: Verify → Flash → Unlock, with staged sub-commands).
- **Signed public release image** (57.9 MB) plus `SHA256SUMS.txt`.
- **React + TypeScript HiLink dashboard prototype** (`ui-app/`) — parked once the core unlock succeeded.
- **Hygiene:** private keys, live credentials, full NVRAM backups and extracted firmware trees are gitignored; no script phones home; all tooling talks only to `192.168.8.1`.

---

## Challenges & Engineering Decisions

| Challenge | Decision / Resolution |
|---|---|
| Third-party "unlock" firmware opened passwordless root + patched kernel | Audited it, proved the patch offsets were wrong for the 927 kernel, and built a clean minimal replacement |
| Kernel code patches risky / mis-derived | Dropped them; used a single-byte RAM-only data-flag zero via `/dev/kmem` instead |
| `/etc` is read-only at boot (`/etc` → `/system/etc`) | Shipped credentials inside the system cpio rather than writing them at boot |
| Anti-downgrade version check (`21.333` installed vs `21.321` base) | Rewrote header version strings and re-computed CRCs |
| First signed image rejected (status 70) | Root-caused the WebUI-version binding in `huaweidload`; re-signed without the WebUI claim |
| Another router at `192.168.8.1` | Added model/hardware identity guard before any upload |
| No recovery path if the flash failed | Offline verification, NV backups, single-attempt constraint, documented rollback and risk acceptance |
| Opaque binary formats and validators | Python parsers/verifiers, static binary analysis, and AI-assisted cross-review (Claude, DeepSeek) to test assumptions |

---

## Results & Validation

| Check | Result |
|---|---|
| Signed image offline verification | All container CRCs, wrapper fields, key hash and 10 section RSA signatures valid |
| Live WebUI flash | HTTP 200 → status `60` → reboot → status `90` (~136 s) |
| Firmware after flash | `SoftwareVersion=21.321.03.00.00`, `WebUIVersion=17.100.09.00.03` |
| Root access | TCP 23 open; `id` → `uid=0(root) gid=0(root)` |
| NV 8268 | Locked → unlocked, persisted across reboot |
| Non-original SIM | Hutch LTE Band 3 registered (`AT+COPS?` → `HUTCH`, `AT^CARDLOCK?` → `2,10,0`) |
| Device identity | IMEI, serial and MAC verified unchanged |
| Reproducibility | Public repo with 144 files, 10 commits, 53 tools, 15 docs, one-command unlocker |

---

## Skills Demonstrated

- **Embedded firmware reverse engineering** — Balong/Huawei update containers, cpio filesystems, partition layouts, header and block checksums.
- **Cryptographic format analysis** — RSA-2048 PKCS#1 v1.5 signature layout, SHA-256 key hashing, wrapper/binding fields, signing-tool key extraction and validation.
- **Static binary & kernel analysis** — ARMv7 kernel image carving, `kallsyms` symbol resolution, offset verification, disproving unsafe patches.
- **Update-validator reasoning** — tracing rejection codes to specific verification functions and fixing root causes rather than guessing.
- **Linux & root-level debugging** — BusyBox environments, `/proc/kallsyms`, `/dev/kmem`, AT command interfaces, NV item manipulation.
- **Python & PowerShell tooling** — binary parsers/builders, RSA/CRC verifiers, Web API clients, single-command workflow automation, React/TypeScript dashboard prototype.
- **Web API reverse engineering** — HiLink authentication, CSRF token handling, multipart upload and asynchronous status polling.
- **Risk assessment & fail-safe design** — offline pre-flight verification, identity guards, backups, single-attempt flashing, rollback planning.
- **Technical writing** — comprehensive, reproducible documentation and responsible-release practices.
- **AI-assisted engineering** — used Claude and DeepSeek as independent research and review assistants, cross-checking findings and correcting invalid assumptions before touching hardware.

---

## Why This Project Matters

This was not a settings change or a guided unlock. The router's stock firmware offered no supported path to what I needed: the update validator distrusted modified images, the SIM lock lived in low-level NV data, and the AT/NV channel was gated inside the kernel. Reaching the result meant understanding an unfamiliar embedded stack from the container format up to the signature scheme and boot scripts, forming hypotheses, proving or disproving them with static analysis, and validating the final design on real hardware under real brick risk.

It also demonstrated the value of **not** taking shortcuts. The easy route — flashing a random third-party "unlock" package — would have silently opened a passwordless root shell and corrupted kernel memory. Auditing it, proving the patch offsets wrong, and engineering a minimal, verifiable, identity-preserving alternative is the actual achievement.

**Portfolio positioning:** *Independent Huawei B310s-927 Firmware Reverse Engineering, Root Access & Carrier Unlock.*

**Project scope:** All research and testing were performed on my own router. The portfolio write-up is intentionally high-level about exploit mechanics and excludes device credentials, private keys, IMEI/serial identifiers and step-by-step instructions for third parties. Credit is due to the Balong / Huawei-LTE-routers-mods community whose public documentation and research notes provided reference material.

---

## Evidence & Artifacts

- **Repository:** `https://github.com/Evil-Shown/Huawei-B310-Router-Unlock`
- **Key documents:** `README.md`, `HACKING_TECHNIQUES.md`, `UNLOCK_DONE.md`, `ANALYSIS.md`, `OPTION_A_BUILD.md`, `FLASH_NOW.md`
- **Release image:** `release/B310-927_OPTIONA_UNLOCK_21.333.01.00.393.bin` + `SHA256SUMS.txt`
- **NV backups:** `backup/nv8268_before_*.txt`, `nv8268_after_unlock_*.txt`, post-reboot read-back
- **Before/after records:** stock `21.333.01.00.393` / WebUI `17.100.09.00.03` → `21.321.03.00.00` with root telnet; status `90`
- **Git history:** 10 commits on 25 Dec 2026 covering research/tooling, build iterations, release image and documentation

### Suggested portfolio card

**Title:** Huawei B310s-927 Firmware Reverse Engineering & Carrier Unlock  
**Summary:** Reverse-engineered a carrier-locked Huawei router's Balong firmware format, RSA signing system and update validator; built and re-signed a minimal root-enabled firmware, flashed it through the router's own WebUI, and removed the SIM lock via a root shell — preserving identity and avoiding hardware tools or paid unlock services.  
**Tags:** Embedded Systems · Reverse Engineering · Firmware · Networking · Security
