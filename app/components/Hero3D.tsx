"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox, ContactShadows } from "@react-three/drei";
import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useValidation } from "./ValidationContext";
import type { ValidationStatus } from "@/lib/validateTaxId";

// The medallion mirrors the live form's actual result instead of always
// showing a "verified" check — ring color and glyph both key off status.
// invalid_checksum gets its own warmer orange (not the CSS --warn olive,
// which reads as near-identical to the gold outer ring under 3D lighting)
// and its own triangle glyph, so it doesn't collapse into invalid_format's X.
const sealLookByStatus: Record<ValidationStatus, { ring: string; glyph: "check" | "x" | "warn" | null }> = {
  empty: { ring: "#5b6472", glyph: null },
  valid: { ring: "#0e6e5d", glyph: "check" },
  invalid_format: { ring: "#8c2f2a", glyph: "x" },
  invalid_checksum: { ring: "#c2600f", glyph: "warn" },
};

function useCheckMarkShape() {
  // Memoized — without this, every mouse-move-driven re-render (tilt state
  // changes on each pointermove) rebuilt this Shape and its geometry from scratch.
  return useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.62, 0.02);
    shape.lineTo(-0.22, -0.4);
    shape.lineTo(0.68, 0.46);
    shape.lineTo(0.5, 0.64);
    shape.lineTo(-0.2, -0.04);
    shape.lineTo(-0.42, 0.22);
    shape.closePath();
    return shape;
  }, []);
}

function CheckMark() {
  const shape = useCheckMarkShape();

  return (
    <mesh position={[0, 0, 0.42]} scale={0.78} castShadow>
      <extrudeGeometry args={[shape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3 }]} />
      <meshStandardMaterial color="#e9f2ee" metalness={0.4} roughness={0.25} />
    </mesh>
  );
}

function XMark() {
  const material = <meshStandardMaterial color="#e9f2ee" metalness={0.4} roughness={0.25} />;
  return (
    <group position={[0, 0, 0.42]}>
      <mesh rotation={[0, 0, Math.PI / 4]} castShadow>
        <boxGeometry args={[1.05, 0.2, 0.12]} />
        {material}
      </mesh>
      <mesh rotation={[0, 0, -Math.PI / 4]} castShadow>
        <boxGeometry args={[1.05, 0.2, 0.12]} />
        {material}
      </mesh>
    </group>
  );
}

function useTriangleShape() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.62);
    shape.lineTo(-0.58, -0.42);
    shape.lineTo(0.58, -0.42);
    shape.closePath();
    return shape;
  }, []);
}

function WarnMark() {
  const shape = useTriangleShape();

  return (
    <group position={[0, -0.05, 0.42]} scale={0.78}>
      <mesh castShadow>
        <extrudeGeometry args={[shape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3 }]} />
        <meshStandardMaterial color="#e9f2ee" metalness={0.4} roughness={0.25} />
      </mesh>
      {/* exclamation mark, cut from the same pale material, sitting on top */}
      <mesh position={[0, 0.02, 0.19]}>
        <boxGeometry args={[0.12, 0.42, 0.08]} />
        <meshStandardMaterial color="#151b2b" />
      </mesh>
      <mesh position={[0, -0.28, 0.19]}>
        <boxGeometry args={[0.12, 0.12, 0.08]} />
        <meshStandardMaterial color="#151b2b" />
      </mesh>
    </group>
  );
}

function Seal({ tilt, reduceMotion, status }: { tilt: { x: number; y: number }; reduceMotion: boolean; status: ValidationStatus }) {
  const group = useRef<THREE.Group>(null);
  const { ring, glyph } = sealLookByStatus[status];

  useFrame((state) => {
    if (!group.current) return;
    // Oscillate within a limited arc, like a turntable product shot — never
    // goes edge-on, so the medallion face stays readable at all times.
    // Reduced-motion users get the auto-sway switched off; mouse tilt still
    // works since that's a direct response to a deliberate user action.
    const sway = reduceMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.45) * 0.5;
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, sway + tilt.y, 0.06);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, tilt.x, 0.06);
  });

  return (
    <group ref={group}>
      <RoundedBox args={[2.1, 1.35, 0.14]} radius={0.1} smoothness={6} castShadow receiveShadow>
        <meshStandardMaterial color="#151b2b" metalness={0.3} roughness={0.55} />
      </RoundedBox>

      <mesh position={[0, 0, 0.08]}>
        <torusGeometry args={[0.86, 0.045, 32, 100]} />
        <meshStandardMaterial color="#d1a550" metalness={0.85} roughness={0.22} />
      </mesh>

      <mesh position={[0, 0, 0.08]}>
        <torusGeometry args={[0.62, 0.05, 32, 100]} />
        <meshStandardMaterial color={ring} metalness={0.75} roughness={0.2} />
      </mesh>

      {glyph === "check" && <CheckMark />}
      {glyph === "x" && <XMark />}
      {glyph === "warn" && <WarnMark />}
    </group>
  );
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

// Flat, static version of the same medallion — shown if WebGL isn't
// available, or if the 3D scene throws at runtime. Mirrors the same
// status-driven ring color and glyph as the 3D version.
function StaticSealFallback({ status }: { status: ValidationStatus }) {
  const { ring, glyph } = sealLookByStatus[status];
  return (
    <div className="flex h-full w-full items-center justify-center">
      <svg viewBox="0 0 200 140" className="h-[72%] w-auto" aria-hidden="true">
        <rect x="35" y="15" width="110" height="110" rx="12" fill="#151b2b" />
        <circle cx="100" cy="70" r="48" fill="none" stroke="#d1a550" strokeWidth="5" />
        <circle cx="100" cy="70" r="35" fill="none" stroke={ring} strokeWidth="6" />
        {glyph === "check" && (
          <path
            d="M78 70 L92 86 L124 50"
            fill="none"
            stroke="#e9f2ee"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {glyph === "x" && (
          <path
            d="M85 55 L115 85 M115 55 L85 85"
            fill="none"
            stroke="#e9f2ee"
            strokeWidth="10"
            strokeLinecap="round"
          />
        )}
        {glyph === "warn" && (
          <>
            <path d="M100 48 L128 92 L72 92 Z" fill="#e9f2ee" strokeLinejoin="round" />
            <rect x="96" y="63" width="8" height="18" fill="#151b2b" />
            <rect x="96" y="84" width="8" height="8" fill="#151b2b" />
          </>
        )}
      </svg>
    </div>
  );
}

class CanvasErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export default function Hero3D() {
  const { result } = useValidation();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  // This component only ever mounts client-side (dynamic import with
  // ssr:false), so it's safe to read these synchronously at init via a lazy
  // initializer rather than setting state inside an effect body.
  const [webglOk] = useState(() => supportsWebGL());
  const [reduceMotion, setReduceMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    // The effect is only responsible for subscribing to future changes —
    // the initial value above already covers the current state.
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  if (!webglOk) {
    return (
      <div className="h-[280px] w-full sm:h-[380px] lg:h-[460px]">
        <StaticSealFallback status={result.status} />
      </div>
    );
  }

  return (
    <div
      className="h-[280px] w-full sm:h-[380px] lg:h-[460px]"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ x: py * 0.5, y: px * 0.5 });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <CanvasErrorBoundary fallback={<StaticSealFallback status={result.status} />}>
        <Canvas shadows camera={{ position: [0, 0, 4.2], fov: 38 }} dpr={[1, 1.75]}>
          <ambientLight intensity={0.55} />
          <directionalLight position={[3, 4, 5]} intensity={1.4} castShadow />
          <pointLight position={[-3, -1, 2]} intensity={0.8} color="#2fd4a9" />
          <pointLight position={[2, -2, -2]} intensity={0.7} color="#e8b35e" />

          {reduceMotion ? (
            <Seal tilt={tilt} reduceMotion status={result.status} />
          ) : (
            <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.6}>
              <Seal tilt={tilt} reduceMotion={false} status={result.status} />
            </Float>
          )}

          <ContactShadows position={[0, -0.9, 0]} opacity={0.35} scale={6} blur={2.2} far={2} />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
