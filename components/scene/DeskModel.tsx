"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Theme } from "@/lib/types";

/** Position and size of the CRT screen, shared with the camera dolly. */
export const SCREEN = { x: 0, y: 1.27, z: 0.48, w: 1.5, h: 1.1 };

type V3 = [number, number, number];

function Box({ size, position, color, rotation, radius = 0.02, rough = 0.7, metal = 0 }: {
  size: V3; position: V3; color: string; rotation?: V3; radius?: number; rough?: number; metal?: number;
}) {
  return (
    <RoundedBox args={size} radius={radius} smoothness={3} position={position} rotation={rotation} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} />
    </RoundedBox>
  );
}

function useScreenTexture() {
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 750;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return { canvas, texture };
  }, []);
  const blink = useRef(-1);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(({ clock }) => {
    const phase = Math.floor(clock.elapsedTime * 2) % 2;
    if (phase === blink.current) return;
    blink.current = phase;
    const g = canvas.getContext("2d");
    if (!g) return;
    const glow = g.createRadialGradient(512, 375, 80, 512, 375, 620);
    glow.addColorStop(0, "#0d2a1d");
    glow.addColorStop(1, "#030a07");
    g.fillStyle = glow;
    g.fillRect(0, 0, 1024, 750);
    g.shadowColor = "#5cf2a5";
    g.shadowBlur = 12;
    g.fillStyle = "#5cf2a5";
    g.textAlign = "left";
    g.font = "32px Consolas, monospace";
    ["PortfolioOS [ready]", "", "guest@desk:~$ whoami", "visitor", "guest@desk:~$ ./open-portfolio"].forEach((line, i) =>
      g.fillText(line, 60, 90 + i * 52),
    );
    g.textAlign = "center";
    g.font = "bold 70px Consolas, monospace";
    g.fillText("> click to enter" + (phase ? "_" : " "), 512, 540);
    g.shadowBlur = 0;
    g.fillStyle = "rgba(0,0,0,0.22)";
    for (let y = 0; y < 750; y += 5) g.fillRect(0, y, 1024, 2);
    texture.needsUpdate = true;
  });

  return texture;
}

function Computer({ onClick, active }: { onClick: () => void; active: boolean }) {
  const [hover, setHover] = useState(false);
  const texture = useScreenTexture();
  const lit = hover && active;
  const beige = <meshStandardMaterial color="#d6cbac" roughness={0.6} emissive="#5cf2a5" emissiveIntensity={lit ? 0.09 : 0} />;

  useEffect(() => {
    document.body.style.cursor = lit ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [lit]);

  const part = (args: V3, position: V3, radius = 0.05) => (
    <RoundedBox args={args} radius={radius} smoothness={3} position={position} castShadow receiveShadow>
      {beige}
    </RoundedBox>
  );

  return (
    <group
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
      }}
      onPointerOut={() => setHover(false)}
    >
      {/* system case under the monitor */}
      {part([2.15, 0.34, 1.25], [0, 0.17, -0.05])}
      <Box size={[0.7, 0.05, 0.02]} position={[0.55, 0.22, 0.58]} color="#3b382f" />
      <Box size={[0.7, 0.025, 0.02]} position={[0.55, 0.12, 0.58]} color="#3b382f" />
      <mesh position={[-0.85, 0.17, 0.585]}>
        <circleGeometry args={[0.035, 20]} />
        <meshBasicMaterial color="#5cf2a5" toneMapped={false} />
      </mesh>
      {part([0.8, 0.12, 0.7], [0, 0.39, -0.1], 0.03)}
      {/* CRT body and tapered back */}
      {part([1.95, 1.6, 0.85], [0, 1.25, -0.02], 0.1)}
      {part([1.45, 1.2, 0.55], [0, 1.22, -0.65], 0.14)}
      {/* bezel */}
      {part([1.95, 0.22, 0.14], [0, SCREEN.y + 0.66, 0.46], 0.04)}
      {part([1.95, 0.24, 0.14], [0, SCREEN.y - 0.67, 0.46], 0.04)}
      {part([0.22, 1.12, 0.14], [-0.865, SCREEN.y, 0.46], 0.04)}
      {part([0.22, 1.12, 0.14], [0.865, SCREEN.y, 0.46], 0.04)}
      <mesh position={[SCREEN.x, SCREEN.y, SCREEN.z]}>
        <planeGeometry args={[SCREEN.w, SCREEN.h]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <pointLight position={[0, SCREEN.y, 1.4]} color="#5cf2a5" intensity={lit ? 0.9 : 0.4} distance={3} />
    </group>
  );
}

function Keyboard() {
  const keys = useMemo(() => {
    const list: { x: number; z: number; w: number }[] = [];
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 13; col++) list.push({ x: -0.66 + col * 0.11, z: -0.17 + row * 0.1, w: 0.09 });
    list.push({ x: 0, z: 0.23, w: 0.62 }, { x: -0.52, z: 0.23, w: 0.2 }, { x: 0.52, z: 0.23, w: 0.2 });
    return list;
  }, []);
  return (
    <group position={[-0.1, 0.06, 1.15]} rotation={[0.06, 0, 0]}>
      <Box size={[1.62, 0.09, 0.62]} position={[0, 0, 0.02]} color="#cbbf9f" />
      {keys.map((k, i) => (
        <mesh key={i} position={[k.x, 0.065, k.z]} castShadow>
          <boxGeometry args={[k.w, 0.045, 0.08]} />
          <meshStandardMaterial color={i % 13 === 0 || i > 51 ? "#8d8674" : "#eee6cf"} roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function Cable({ points }: { points: V3[] }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), [points]);
  return (
    <mesh castShadow>
      <tubeGeometry args={[curve, 40, 0.014, 6]} />
      <meshStandardMaterial color="#2b2924" />
    </mesh>
  );
}

const MOUSE_CABLE: V3[] = [[1.25, 0.04, 0.95], [1.3, 0.02, 0.55], [1.15, 0.02, 0.1], [0.9, 0.1, -0.6]];
const KEY_CABLE: V3[] = [[-0.1, 0.05, 0.84], [-0.4, 0.02, 0.72], [-1.18, 0.02, 0.45], [-1.0, 0.1, -0.55]];

function Props({ dark }: { dark: boolean }) {
  return (
    <group>
      {/* mouse and pad */}
      <Box size={[0.58, 0.015, 0.55]} position={[1.25, 0.008, 1.13]} color="#2f3a55" />
      <group position={[1.25, 0.07, 1.12]}>
        <mesh scale={[0.12, 0.07, 0.18]} castShadow>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#d6cbac" roughness={0.5} />
        </mesh>
        <Box size={[0.006, 0.01, 0.12]} position={[0, 0.068, -0.07]} color="#77705f" radius={0.002} />
      </group>
      <Cable points={MOUSE_CABLE} />
      <Cable points={KEY_CABLE} />

      {/* desk lamp */}
      <group position={[-1.8, 0, -0.35]}>
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.28, 0.08, 32]} />
          <meshStandardMaterial color="#a8432f" roughness={0.4} metalness={0.3} />
        </mesh>
        <Box size={[0.05, 1.1, 0.05]} position={[-0.08, 0.6, 0]} rotation={[0, 0, 0.15]} color="#8a8a8a" metal={0.7} rough={0.35} />
        <Box size={[0.05, 0.75, 0.05]} position={[0.1, 1.4, 0]} rotation={[0, 0, -0.75]} color="#8a8a8a" metal={0.7} rough={0.35} />
        <group position={[0.42, 1.62, 0]} rotation={[0, 0, 0.55]}>
          <mesh castShadow>
            <coneGeometry args={[0.24, 0.32, 32, 1, true]} />
            <meshStandardMaterial color="#a8432f" roughness={0.4} metalness={0.3} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.09, 0]}>
            <sphereGeometry args={[0.07, 16, 12]} />
            <meshBasicMaterial color={dark ? "#ffd9a0" : "#f4ead8"} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* coffee mug */}
      <group position={[-1.3, 0, 0.9]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.11, 0.28, 32, 1, true]} />
          <meshStandardMaterial color="#4453d6" roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.115, 32]} />
          <meshStandardMaterial color="#3a2115" roughness={0.2} />
        </mesh>
        <mesh position={[-0.13, 0.14, 0]} castShadow>
          <torusGeometry args={[0.075, 0.022, 10, 24]} />
          <meshStandardMaterial color="#4453d6" roughness={0.3} />
        </mesh>
      </group>

      {/* books, floppy disks, sticky notes, plant */}
      <Box size={[0.7, 0.11, 0.5]} position={[1.75, 0.055, -0.25]} rotation={[0, -0.2, 0]} color="#2f6b57" />
      <Box size={[0.64, 0.1, 0.46]} position={[1.74, 0.16, -0.25]} rotation={[0, 0.1, 0]} color="#b5793a" />
      <Box size={[0.6, 0.09, 0.44]} position={[1.76, 0.255, -0.25]} rotation={[0, -0.08, 0]} color="#7a3b4b" />
      {[0, 1, 2].map((i) => (
        <group key={i} position={[1.82, 0.012 + i * 0.026, 0.55]} rotation={[0, 0.25 - i * 0.22, 0]}>
          <Box size={[0.32, 0.022, 0.32]} position={[0, 0, 0]} color={["#22252d", "#35508f", "#22252d"][i]} radius={0.008} />
          <Box size={[0.18, 0.004, 0.11]} position={[0, 0.013, 0.08]} color="#e8e2d0" radius={0.001} />
        </group>
      ))}
      <Box size={[0.2, 0.2, 0.006]} position={[0.98, 1.75, 0.45]} rotation={[0, 0, -0.14]} color="#f5d95c" radius={0.002} />
      <Box size={[0.24, 0.006, 0.24]} position={[-0.95, 0.004, 1.35]} rotation={[0, 0.3, 0]} color="#f29db0" radius={0.002} />
      <group position={[1.65, 0.36, -0.25]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.09, 0.16, 20]} />
          <meshStandardMaterial color="#b96b4b" roughness={0.9} />
        </mesh>
        {[[0, 0.18, 0], [0.08, 0.14, 0.04], [-0.08, 0.15, -0.02]].map((p, i) => (
          <mesh key={i} position={p as V3} castShadow>
            <icosahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial color="#3f8f55" flatShading roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function DeskModel({ theme, onEnter, active }: { theme: Theme; onEnter: () => void; active: boolean }) {
  const dark = theme === "dark";
  const wood = dark ? "#5a3d28" : "#a8774b";
  const leg = dark ? "#1d1f26" : "#4a4640";
  const wall = dark ? "#151b29" : "#e6ddc9";

  return (
    <group>
      <color attach="background" args={[wall]} />
      <fog attach="fog" args={[wall, 11, 22]} />

      <hemisphereLight args={dark ? ["#8d9ce0", "#1a1620", 1.3] : ["#ffffff", "#b49a78", 1.25]} />
      <directionalLight
        key={theme}
        position={dark ? [3.5, 3, 1] : [-3, 5, 4]}
        color={dark ? "#7c8cff" : "#fff0d4"}
        intensity={dark ? 1.5 : 2.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <pointLight position={[-1.3, 1.45, -0.2]} color="#ffb765" intensity={dark ? 6 : 0.6} distance={5} castShadow={dark} shadow-bias={-0.002} />

      {/* wall, floor, desk */}
      <mesh position={[0, 2, -1.9]} receiveShadow>
        <planeGeometry args={[30, 14]} />
        <meshStandardMaterial color={wall} roughness={1} />
      </mesh>
      <mesh position={[0, -2.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color={dark ? "#0d1018" : "#bfae92"} roughness={1} />
      </mesh>
      <Box size={[4.8, 0.14, 2.6]} position={[0, -0.075, 0.25]} color={wood} rough={0.55} />
      {([[-2.2, -0.85], [2.2, -0.85], [-2.2, 1.35], [2.2, 1.35]] as const).map(([x, z]) => (
        <Box key={`${x}${z}`} size={[0.14, 1.96, 0.14]} position={[x, -1.12, z]} color={leg} />
      ))}

      {/* framed poster on the wall */}
      <Box size={[0.9, 0.65, 0.05]} position={[1.9, 1.9, -1.85]} color={leg} />
      <Box size={[0.8, 0.55, 0.02]} position={[1.9, 1.9, -1.81]} color={dark ? "#1f3b4d" : "#f7f1e3"} />
      {[0.12, 0, -0.12].map((y, i) => (
        <Box key={i} size={[0.55 - i * 0.12, 0.035, 0.01]} position={[1.82 + i * 0.02, 1.9 + y, -1.795]} color={dark ? "#5cf2a5" : "#0a8f5b"} radius={0.003} />
      ))}

      <Computer onClick={onEnter} active={active} />
      <Keyboard />
      <Props dark={dark} />
    </group>
  );
}
