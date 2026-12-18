import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  GUIDED_RAIL_POINTS,
  MUSEUM_DIMENSIONS,
  MUSEUM_ZONES,
  type ZoneManifest,
} from '../data/museumManifest';
import { useMuseumStore, type ZoneId } from '../store/useMuseumStore';

const W = MUSEUM_DIMENSIONS.widthMeters;
const D = MUSEUM_DIMENSIONS.depthMeters;
const CX = W / 2;
const CZ = D / 2;

interface IsometricFloorPlan3DProps {
  variant?: 'embedded' | 'minimap';
  onTeleportZone?: (zone: ZoneManifest) => void;
  className?: string;
}

function IsometricScene({
  onSelectZone,
  compact,
}: {
  onSelectZone: (zone: ZoneManifest) => void;
  compact: boolean;
}) {
  const activeZone = useMuseumStore((s) => s.activeZone);
  const walkthroughProgress = useMuseumStore((s) => s.walkthroughProgress);
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null);

  const railCurve = useMemo(() => {
    const pts = GUIDED_RAIL_POINTS.map(
      ([x, , z]) => new THREE.Vector3(x - CX, 0.22, z - CZ)
    );
    return new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.45);
  }, []);

  const tubeGeo = useMemo(
    () => new THREE.TubeGeometry(railCurve, 96, 0.085, 6, false),
    [railCurve]
  );

  useEffect(() => () => tubeGeo.dispose(), [tubeGeo]);

  // Mini 36 seats in Z7
  const seatDots = useMemo(() => {
    const rowsX = [2.6, 3.4, 4.2, 5.0, 5.8, 6.6];
    const colsZ = [10.95, 11.55, 12.15, 13.65, 14.25, 14.85];
    const list: [number, number][] = [];
    rowsX.forEach((x) => colsZ.forEach((z) => list.push([x - CX, z - CZ])));
    return list;
  }, []);

  const markerRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const markerPos = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    if (markerRef.current) {
      const t = Math.min(1, Math.max(0, walkthroughProgress));
      railCurve.getPointAt(t, markerPos);
      markerRef.current.position.set(markerPos.x, 0.35, markerPos.z);
    }
    if (ringRef.current) {
      const s = 1 + 0.38 * Math.sin(clock.getElapsedTime() * 3.2);
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group>
      <ambientLight intensity={0.78} color="#f5f0e6" />
      <directionalLight position={[18, 28, 20]} intensity={0.85} color="#fff6e6" />
      <directionalLight position={[-16, 12, -12]} intensity={0.32} color="#d6d2c9" />

      {/* Ground foundation slab */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <boxGeometry args={[W + 0.6, 0.5, D + 0.6]} />
        <meshStandardMaterial color="#2a2824" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[W, 0.06, D]} />
        <meshStandardMaterial color="#d8d1c2" roughness={0.85} />
      </mesh>

      {/* Low cutaway perimeter walls */}
      <mesh position={[0, 0.72, -CZ]}>
        <boxGeometry args={[W + 0.25, 1.44, 0.25]} />
        <meshStandardMaterial color="#edeae1" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.5, CZ]}>
        <boxGeometry args={[W + 0.25, 1.0, 0.2]} />
        <meshStandardMaterial color="#c9c2b3" roughness={0.9} />
      </mesh>
      <mesh position={[CX, 0.72, 0]}>
        <boxGeometry args={[0.25, 1.44, D + 0.2]} />
        <meshStandardMaterial color="#edeae1" roughness={0.9} />
      </mesh>
      <mesh position={[-CX, 0.72, 0]}>
        <boxGeometry args={[0.25, 1.44, D + 0.2]} />
        <meshStandardMaterial color="#edeae1" roughness={0.9} />
      </mesh>

      {/* Clickable 3D zone slabs (Z1–Z7) */}
      {MUSEUM_ZONES.map((zone) => {
        const isActive = activeZone === zone.id;
        const isHovered = hoveredZone === zone.id;
        const px = zone.bounds.x + zone.bounds.width / 2 - CX;
        const pz = zone.bounds.z + zone.bounds.depth / 2 - CZ;
        const elev = isActive ? 0.16 : isHovered ? 0.12 : 0.07;

        const baseColor =
          zone.id === 6
            ? isActive
              ? '#1e4a8a'
              : '#2b4f82'
            : zone.id === 7
              ? isActive
                ? '#141413'
                : '#2d2b27'
              : isActive
                ? '#0A0A09'
                : isHovered
                  ? '#b8b09f'
                  : '#ccc4b4';

        return (
          <group key={zone.id}>
            <mesh
              position={[px, elev / 2 + 0.04, pz]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectZone(zone);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredZone(zone.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredZone((prev) => (prev === zone.id ? null : prev));
                document.body.style.cursor = 'auto';
              }}
            >
              <boxGeometry args={[zone.bounds.width - 0.18, elev, zone.bounds.depth - 0.18]} />
              <meshStandardMaterial
                color={baseColor}
                roughness={0.78}
                transparent={zone.id === 6}
                opacity={zone.id === 6 ? 0.72 : 1}
              />
            </mesh>
          </group>
        );
      })}

      {/* Architectural mini-features matching exact 3D interior */}
      {/* Z1 Interactive Book lectern */}
      <mesh position={[15.3 - CX, 0.45, 13.1 - CZ]}>
        <boxGeometry args={[0.9, 0.65, 0.7]} />
        <meshStandardMaterial color="#6e5339" roughness={0.7} />
      </mesh>
      {/* Z1 Reception desk */}
      <mesh position={[19.2 - CX, 0.42, 15.1 - CZ]}>
        <boxGeometry args={[3.1, 0.6, 0.8]} />
        <meshStandardMaterial color="#4a3c2f" roughness={0.7} />
      </mesh>
      {/* Z1 Main Entrance threshold mark (x≈15, z=16.2) */}
      <mesh position={[15.0 - CX, 0.55, CZ + 0.06]}>
        <boxGeometry args={[2.1, 0.9, 0.28]} />
        <meshStandardMaterial color="#8B1A1A" roughness={0.6} />
      </mesh>

      {/* Z2 Portrait Wing partition wall */}
      <mesh position={[18.2 - CX, 0.75, 11.4 - CZ]}>
        <boxGeometry args={[0.2, 1.35, 2.6]} />
        <meshStandardMaterial color="#edeae1" roughness={0.9} />
      </mesh>

      {/* Z3 Curved 270° Projection Drum */}
      <mesh position={[13.5 - CX, 0.78, 8.5 - CZ]}>
        <cylinderGeometry
          args={[2.72, 2.72, 1.45, 36, 1, true, (3 * Math.PI) / 4, (3 * Math.PI) / 2]}
        />
        <meshStandardMaterial color="#1f1e1c" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>

      {/* Z4 Timeline cases */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[8.9 + i * 2.55 - CX, 0.42, 1.15 - CZ]}>
          <boxGeometry args={[1.65, 0.6, 0.68]} />
          <meshStandardMaterial color="#edeae1" roughness={0.65} />
        </mesh>
      ))}

      {/* Z5 Vitrines */}
      <mesh position={[2.2 - CX, 0.42, 1.3 - CZ]}>
        <boxGeometry args={[2.1, 0.6, 0.85]} />
        <meshStandardMaterial color="#edeae1" roughness={0.65} />
      </mesh>
      <mesh position={[5.2 - CX, 0.42, 1.3 - CZ]}>
        <boxGeometry args={[1.7, 0.6, 0.85]} />
        <meshStandardMaterial color="#edeae1" roughness={0.65} />
      </mesh>
      <mesh position={[0.95 - CX, 0.65, 5.8 - CZ]}>
        <boxGeometry args={[0.8, 1.0, 3.6]} />
        <meshStandardMaterial color="#edeae1" roughness={0.65} />
      </mesh>

      {/* Z6 Glowing Translucent Blue Glass Special Display */}
      <mesh position={[7.4 - CX, 0.78, 8.2 - CZ]}>
        <boxGeometry args={[1.65, 1.3, 1.65]} />
        <meshPhysicalMaterial
          color="#3b8cff"
          emissive="#1e62d0"
          emissiveIntensity={0.65}
          transparent
          opacity={0.62}
          roughness={0.12}
        />
      </mesh>

      {/* Z7 36 Mini Seats + Screen + Exit */}
      <mesh position={[0.28 - CX, 0.72, 12.9 - CZ]}>
        <boxGeometry args={[0.18, 1.25, 4.4]} />
        <meshStandardMaterial color="#0A0A09" roughness={0.8} />
      </mesh>
      {seatDots.map(([sx, sz], i) => (
        <mesh key={i} position={[sx, 0.28, sz]}>
          <boxGeometry args={[0.38, 0.28, 0.38]} />
          <meshStandardMaterial color="#786855" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[-CX - 0.06, 0.55, 15.55 - CZ]}>
        <boxGeometry args={[0.28, 0.9, 1.1]} />
        <meshStandardMaterial color="#0A0A09" roughness={0.7} />
      </mesh>

      {/* Guided rail spline curve */}
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial color={compact ? '#edeae1' : '#8B1A1A'} transparent opacity={0.72} />
      </mesh>

      {/* Live Position Beacon Marker */}
      <group ref={markerRef} position={[15.0 - CX, 0.35, 15.2 - CZ]}>
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
          <ringGeometry args={[0.42, 0.62, 24]} />
          <meshBasicMaterial color="#8B1A1A" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 1.3, 12]} />
          <meshBasicMaterial color="#8B1A1A" />
        </mesh>
        <mesh position={[0, 1.4, 0]}>
          <sphereGeometry args={[0.32, 16, 16]} />
          <meshBasicMaterial color="#8B1A1A" />
        </mesh>
      </group>
    </group>
  );
}

export function IsometricFloorPlan3D({
  variant = 'embedded',
  onTeleportZone,
  className = '',
}: IsometricFloorPlan3DProps) {
  const activeZone = useMuseumStore((s) => s.activeZone);
  const setActiveZone = useMuseumStore((s) => s.setActiveZone);
  const setWalkthroughProgress = useMuseumStore((s) => s.setWalkthroughProgress);

  const isMinimap = variant === 'minimap';

  const handleSelectZone = (zone: ZoneManifest) => {
    setActiveZone(zone.id);
    setWalkthroughProgress(zone.teleportT);
    onTeleportZone?.(zone);
  };

  return (
    <div
      className={`relative w-full h-full select-none ${
        isMinimap
          ? 'bg-[#E3DFD4]/95 border border-[#0A0A09]'
          : 'bg-[#E3DFD4]'
      } ${className}`}
    >
      <Canvas
        orthographic
        dpr={[1, 2]}
        camera={{
          position: [20, 22, 24],
          zoom: isMinimap ? 8.2 : 18.5,
          near: 0.1,
          far: 120,
        }}
        onCreated={({ camera }) => {
          camera.lookAt(0, 0, 0);
        }}
      >
        <color attach="background" args={['#E3DFD4']} />
        <IsometricScene onSelectZone={handleSelectZone} compact={isMinimap} />
      </Canvas>

      {/* Compact zone quick-teleport strip at bottom of map */}
      <div
        className={`absolute left-0 right-0 bottom-0 flex items-center justify-between gap-px bg-[#0A0A09] border-t border-[#0A0A09] ${
          isMinimap ? 'text-[9px]' : 'text-[10px]'
        }`}
      >
        {MUSEUM_ZONES.map((zone) => {
          const isActive = activeZone === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => handleSelectZone(zone)}
              title={`Teleport to ${zone.code}: ${zone.name.EN}`}
              className={`flex-1 py-1.5 font-archival uppercase tracking-wider transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#0A0A09] text-[#EDEAE1] font-bold'
                  : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
              }`}
            >
              {zone.code}
            </button>
          );
        })}
      </div>

      {/* Top label overlay */}
      <div className="absolute top-2 left-2.5 right-2.5 flex items-center justify-between pointer-events-none font-archival text-[9px] uppercase tracking-[0.14em] text-[#0A0A09]/75">
        <span>{isMinimap ? '3D Isometric Map' : 'Interactive 3D Isometric Model'}</span>
        <span>24.0×16.2m</span>
      </div>
    </div>
  );
}
