"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useMemo, useState, useEffect } from "react";
import * as THREE from "three";

// Brand palette
const COLORS = ["#B5492A", "#6B7F5E", "#B9A892"];

type ShapeKind = "torus" | "icosahedron" | "box" | "octahedron" | "dodecahedron";

interface ShapeDef {
  kind: ShapeKind;
  position: [number, number, number];
  scale: number;
  color: string;
  rotationSpeed: [number, number, number];
  floatAmp: number;
  floatSpeed: number;
  phase: number;
}

// Deterministic pseudo-random so SSR/CSR match
function makeShapes(): ShapeDef[] {
  const kinds: ShapeKind[] = ["torus", "icosahedron", "box", "octahedron", "dodecahedron"];
  const defs: ShapeDef[] = [];
  let seed = 42;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (let i = 0; i < 9; i++) {
    defs.push({
      kind: kinds[i % kinds.length],
      position: [
        (rand() - 0.5) * 14,
        (rand() - 0.5) * 9,
        (rand() - 0.5) * 6 - 3,
      ],
      scale: 0.45 + rand() * 0.7,
      color: COLORS[i % COLORS.length],
      rotationSpeed: [
        (rand() - 0.5) * 0.3,
        (rand() - 0.5) * 0.3,
        (rand() - 0.5) * 0.2,
      ],
      floatAmp: 0.3 + rand() * 0.5,
      floatSpeed: 0.2 + rand() * 0.4,
      phase: rand() * Math.PI * 2,
    });
  }
  return defs;
}

function Geometry({ kind }: { kind: ShapeKind }) {
  switch (kind) {
    case "torus":
      return <torusGeometry args={[0.7, 0.28, 16, 32]} />;
    case "icosahedron":
      return <icosahedronGeometry args={[0.9, 0]} />;
    case "box":
      return <boxGeometry args={[1.1, 1.1, 1.1]} />;
    case "octahedron":
      return <octahedronGeometry args={[1, 0]} />;
    case "dodecahedron":
      return <dodecahedronGeometry args={[0.95, 0]} />;
  }
}

function Shape({ def, scrollRef }: { def: ShapeDef; scrollRef: React.MutableRefObject<number> }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    // Scroll velocity drives rotation direction/speed
    const scrollBoost = 1 + scrollRef.current * 8;
    ref.current.rotation.x += def.rotationSpeed[0] * 0.01 * scrollBoost;
    ref.current.rotation.y += def.rotationSpeed[1] * 0.01 * scrollBoost;
    ref.current.rotation.z += def.rotationSpeed[2] * 0.01 * scrollBoost;
    // Gentle vertical drift
    ref.current.position.y =
      def.position[1] + Math.sin(t * def.floatSpeed + def.phase) * def.floatAmp;
  });

  return (
    <mesh ref={ref} position={def.position} scale={def.scale}>
      <Geometry kind={def.kind} />
      <meshStandardMaterial
        color={def.color}
        transparent
        opacity={0.28}
        roughness={0.5}
        metalness={0.1}
        wireframe={def.kind === "icosahedron" || def.kind === "dodecahedron"}
      />
    </mesh>
  );
}

function Scene() {
  const shapes = useMemo(() => makeShapes(), []);
  const scrollRef = useRef(0);
  const lastScroll = useRef(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScroll.current;
      lastScroll.current = y;
      // Normalised, decaying scroll velocity
      scrollRef.current = Math.max(-0.06, Math.min(0.06, delta * 0.002));
    };
    const decay = () => {
      scrollRef.current *= 0.92;
      raf = requestAnimationFrame(decay);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(decay);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 8, 5]} intensity={0.6} />
      <directionalLight position={[-5, -3, 2]} intensity={0.25} />
      {shapes.map((def, i) => (
        <Shape key={i} def={def} scrollRef={scrollRef} />
      ))}
    </>
  );
}

export default function BackgroundScene() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Disable on small screens & when user prefers reduced motion
    const mq = window.matchMedia("(min-width: 768px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(mq.matches && !reduced.matches);
    update();
    mq.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{ contain: "strict" }}
    >
      <Canvas
        camera={{ position: [0, 0, 9], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        style={{ background: "transparent" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
