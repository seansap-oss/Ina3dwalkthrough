import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function HologramArtifact({
  mode,
  onAngle,
}: {
  mode: 'tiger' | 'flag';
  onAngle: (deg: number) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const lastReport = useRef(0);

  // Subtle holographic tiger-medallion wireframe geometry
  const torusGeo = useMemo(() => new THREE.TorusGeometry(1.38, 0.045, 16, 64), []);
  const innerRingGeo = useMemo(() => new THREE.TorusGeometry(1.06, 0.02, 12, 48), []);
  const emblemGeo = useMemo(() => new THREE.OctahedronGeometry(0.68, 1), []);
  const flagPlaneGeo = useMemo(() => new THREE.PlaneGeometry(2.8, 1.85, 18, 12), []);

  useEffect(() => {
    return () => {
      torusGeo.dispose();
      innerRingGeo.dispose();
      emblemGeo.dispose();
      flagPlaneGeo.dispose();
    };
  }, [emblemGeo, flagPlaneGeo, innerRingGeo, torusGeo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.36;
      groupRef.current.position.y = Math.sin(t * 0.9) * 0.08;
      if (t - lastReport.current > 0.2) {
        lastReport.current = t;
        onAngle(Math.round(((t * 0.36 * 180) / Math.PI) % 360));
      }
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.22;
    }

    // Subtle wind wave when in Moirang Flag mode
    if (mode === 'flag') {
      const pos = flagPlaneGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const wave = Math.sin(x * 1.9 - t * 2.2) * 0.12 + Math.cos(y * 1.2 + t) * 0.03;
        pos.setZ(i, wave);
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* High-contrast Pepper's Ghost rim lighting on pure black */}
      <ambientLight intensity={0.18} color="#9bc4ff" />
      <directionalLight position={[4, 3, 2]} intensity={2.2} color="#dcebff" />
      <directionalLight position={[-5, -2, -3]} intensity={1.6} color="#5ca6ff" />
      <pointLight position={[0, 2.8, 1.5]} intensity={14} distance={10} color="#7cb8ff" />

      <group ref={groupRef}>
        {mode === 'tiger' ? (
          <>
            {/* Outer medallion rim */}
            <mesh geometry={torusGeo}>
              <meshStandardMaterial
                color="#dcebff"
                emissive="#4f96ff"
                emissiveIntensity={0.65}
                metalness={0.85}
                roughness={0.18}
              />
            </mesh>
            {/* Inner wireframe reticle */}
            <mesh ref={ringRef} geometry={innerRingGeo}>
              <meshBasicMaterial color="#9bc4ff" wireframe transparent opacity={0.75} />
            </mesh>
            {/* Central glowing Springing Tiger relic core */}
            <mesh geometry={emblemGeo} scale={[1.2, 0.72, 0.45]}>
              <meshStandardMaterial
                color="#e8f1ff"
                emissive="#3b8cff"
                emissiveIntensity={0.55}
                wireframe
              />
            </mesh>
            {/* Solid specular inner heart for Pepper's Ghost luminance */}
            <mesh scale={[0.58, 0.34, 0.22]}>
              <octahedronGeometry args={[0.8, 0]} />
              <meshStandardMaterial
                color="#f5f8ff"
                emissive="#6eaaff"
                emissiveIntensity={0.8}
                metalness={0.9}
                roughness={0.12}
              />
            </mesh>
          </>
        ) : (
          <>
            {/* Moirang Tricolour flagpole wireframe */}
            <mesh position={[-1.45, -0.35, 0]}>
              <cylinderGeometry args={[0.03, 0.035, 3.1, 10]} />
              <meshStandardMaterial
                color="#dcebff"
                emissive="#5ca6ff"
                emissiveIntensity={0.8}
              />
            </mesh>
            {/* Flowing holographic flag wireframe mesh */}
            <mesh geometry={flagPlaneGeo}>
              <meshStandardMaterial
                color="#a8ceff"
                emissive="#4f96ff"
                emissiveIntensity={0.75}
                wireframe
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Translucent luminous backing */}
            <mesh geometry={flagPlaneGeo}>
              <meshBasicMaterial
                color="#2563c2"
                transparent
                opacity={0.16}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </>
        )}
      </group>

      {/* Subtle circular base projector ring */}
      <mesh position={[0, -2.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.5, 64]} />
        <meshBasicMaterial color="#4f96ff" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -2.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.75, 0.78, 48]} />
        <meshBasicMaterial color="#9bc4ff" transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function HologramPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'tiger' | 'flag'>('tiger');
  const [azimuth, setAzimuth] = useState(0);

  // ESC returns home immediately
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        navigate('/');
      } else if (e.key === ' ' || e.key === 'Enter') {
        setMode((prev) => (prev === 'tiger' ? 'flag' : 'tiger'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  return (
    <div
      className="fixed inset-0 bg-[#000000] text-[#EDEAE1] overflow-hidden select-none cursor-pointer"
      onClick={() => setMode((prev) => (prev === 'tiger' ? 'flag' : 'tiger'))}
      role="region"
      aria-label="Hologram Pepper's Ghost Projection"
    >
      {/* Pure #000000 Three.js Canvas */}
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0.2, 5.2], fov: 44 }}>
        <color attach="background" args={['#000000']} />
        <HologramArtifact mode={mode} onAngle={setAzimuth} />
      </Canvas>

      {/* Floating Courier Prime Technical Callouts (zero UI clutter) */}
      <div className="fixed top-6 left-7 font-archival text-[11px] uppercase tracking-[0.2em] text-[#EDEAE1]/60 pointer-events-none space-y-1">
        <div>
          {mode === 'tiger' ? 'MOI-1944-027 · SPRINGING TIGER' : 'MOI-1944-001 · MOIRANG FLAG'}
        </div>
        <div className="text-[10px] text-[#EDEAE1]/35">
          Z6 · BLUE GLASS SANCTUARY
        </div>
      </div>

      <div className="fixed top-6 right-7 text-right font-archival text-[11px] uppercase tracking-[0.2em] text-[#EDEAE1]/60 pointer-events-none space-y-1">
        <div>AZIMUTH {String(azimuth).padStart(3, '0')}°</div>
        <div className="text-[10px] text-[#EDEAE1]/35">
          OPTICAL PRISM · 1:1
        </div>
      </div>

      <div className="fixed bottom-6 left-7 font-archival text-[10px] uppercase tracking-[0.2em] text-[#EDEAE1]/40 pointer-events-none">
        CLICK TO SWITCH RELIC · ESC TO RETURN HOME
      </div>

      <div className="fixed bottom-6 right-7 font-archival text-[10px] uppercase tracking-[0.2em] text-[#EDEAE1]/40 pointer-events-none">
        14 · 04 · 1944 · MOIRANG
      </div>
    </div>
  );
}
