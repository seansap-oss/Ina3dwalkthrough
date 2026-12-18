import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Grid, OrbitControls } from '@react-three/drei';
import { ShieldAlert, RotateCcw } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  GUIDED_RAIL_POINTS,
  MUSEUM_DIMENSIONS,
  MUSEUM_ZONES,
  type ZoneManifest,
} from '../data/museumManifest';
import {
  ESCAPE_PATH_SEGMENTS,
  FIRE_EXITS,
  FIRE_EXTINGUISHERS,
} from '../data/safetyBriefing';
import { ZONE_COLORS } from '../data/interactiveArtifacts';
import { useMuseumStore, type ZoneId } from '../store/useMuseumStore';

const W = MUSEUM_DIMENSIONS.widthMeters; // 24.0
const D = MUSEUM_DIMENSIONS.depthMeters; // 16.2
const CX = W / 2;
const CZ = D / 2;

const EMBEDDED_CAM_POS: [number, number, number] = [20, 21, 27];
const MINIMAP_CAM_POS: [number, number, number] = [18, 22, 24];

interface IsometricFloorPlan3DProps {
  variant?: 'embedded' | 'minimap';
  onTeleportZone?: (zone: ZoneManifest) => void;
  onOpenSafety?: () => void;
  className?: string;
}

/** Architectural section-cut wall with dark top cap (SketchUp / AutoCAD model look) */
function SectionWall({
  position,
  size,
  color = '#ede9df',
}: {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
}) {
  const [sw, sh, sd] = size;
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[sw, sh, sd]} />
        <meshStandardMaterial color={color} roughness={0.86} />
      </mesh>
      {/* Crisp dark architectural section-cut cap */}
      <mesh position={[0, sh / 2 + 0.025, 0]}>
        <boxGeometry args={[sw + 0.01, 0.05, sd + 0.01]} />
        <meshStandardMaterial color="#1e1d1b" roughness={0.65} />
      </mesh>
    </group>
  );
}

/** Glowing ISO emerald green Fire Exit beacon above an exit door */
function ExitBeacon({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Exit doorway frame */}
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[1.45, 2.0, 0.34]} />
        <meshStandardMaterial color="#1a241f" roughness={0.6} />
      </mesh>
      {/* Glowing green ISO exit bar */}
      <mesh position={[0, 2.18, 0.02]}>
        <boxGeometry args={[1.1, 0.32, 0.24]} />
        <meshStandardMaterial
          color="#16a34a"
          emissive="#22c55e"
          emissiveIntensity={1.6}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

function ArchitecturalModelScene({
  onSelectZone,
  compact,
  resetSignal,
}: {
  onSelectZone: (zone: ZoneManifest) => void;
  compact: boolean;
  resetSignal: number;
}) {
  const activeZone = useMuseumStore((s) => s.activeZone);
  const walkthroughProgress = useMuseumStore((s) => s.walkthroughProgress);
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  // Reset camera smoothly when user clicks Reset View
  useEffect(() => {
    if (resetSignal === 0) return;
    const target = compact ? MINIMAP_CAM_POS : EMBEDDED_CAM_POS;
    camera.position.set(target[0], target[1], target[2]);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0.5, 0);
      controlsRef.current.update();
    }
  }, [camera, compact, resetSignal]);

  // Smooth CatmullRomCurve3 visitor rail tube
  const railCurve = useMemo(() => {
    const pts = GUIDED_RAIL_POINTS.map(
      ([x, , z]) => new THREE.Vector3(x - CX, 0.22, z - CZ)
    );
    return new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.45);
  }, []);

  const tubeGeo = useMemo(
    () => new THREE.TubeGeometry(railCurve, 108, 0.075, 8, false),
    [railCurve]
  );

  // Emergency egress green floor tubes + directional arrow cones pointing to Fire Exits
  const { egressGeos, egressArrows } = useMemo(() => {
    const geos: THREE.TubeGeometry[] = [];
    const arrows: { pos: [number, number, number]; quat: THREE.Quaternion }[] = [];
    const up = new THREE.Vector3(0, 1, 0);

    ESCAPE_PATH_SEGMENTS.forEach((pts) => {
      const curve = new THREE.CatmullRomCurve3(
        pts.map(([x, z]) => new THREE.Vector3(x - CX, 0.16, z - CZ)),
        false,
        'catmullrom',
        0.18
      );
      geos.push(new THREE.TubeGeometry(curve, 52, 0.09, 6, false));

      [0.2, 0.45, 0.72, 0.94].forEach((u) => {
        const p = curve.getPointAt(u);
        const t = curve.getTangentAt(u).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(up, t);
        arrows.push({ pos: [p.x, p.y + 0.03, p.z], quat });
      });
    });

    return { egressGeos: geos, egressArrows: arrows };
  }, []);

  // Gentler sweeping Z3 200° curved projection wall (short-throw twin-projector friendly, opens East)
  const curvedDrumGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const outerR = 3.05;
    const innerR = 2.8;
    const segs = 44;
    const start = (3 * Math.PI) / 2 - (100 * Math.PI) / 180;
    const end = (3 * Math.PI) / 2 + (100 * Math.PI) / 180;

    for (let i = 0; i <= segs; i++) {
      const a = start + (i / segs) * (end - start);
      const x = Math.sin(a) * outerR;
      const y = -Math.cos(a) * outerR;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    for (let i = segs; i >= 0; i--) {
      const a = start + (i / segs) * (end - start);
      const x = Math.sin(a) * innerR;
      const y = -Math.cos(a) * innerR;
      shape.lineTo(x, y);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 2.25,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
      curvedDrumGeo.dispose();
      egressGeos.forEach((g) => g.dispose());
    };
  }, [curvedDrumGeo, egressGeos, tubeGeo]);

  // 36 exact auditorium seats in Z7
  const seatPositions = useMemo(() => {
    const rowsX = [2.6, 3.4, 4.2, 5.0, 5.8, 6.6];
    const colsZ = [10.95, 11.55, 12.15, 13.65, 14.25, 14.85];
    const list: [number, number, number][] = [];
    rowsX.forEach((x, rIdx) =>
      colsZ.forEach((z) => list.push([x - CX, rIdx * 0.05, z - CZ]))
    );
    return list;
  }, []);

  // Animated live visitor beacon & pulsing floor ring
  const markerRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const z6RelicRef = useRef<THREE.Mesh>(null);
  const markerPos = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const tClock = clock.getElapsedTime();
    if (markerRef.current) {
      const t = Math.min(1, Math.max(0, walkthroughProgress));
      railCurve.getPointAt(t, markerPos);
      markerRef.current.position.set(markerPos.x, 0.3, markerPos.z);
    }
    if (ringRef.current) {
      const s = 1 + 0.32 * Math.sin(tClock * 3.0);
      ringRef.current.scale.set(s, s, 1);
    }
    if (z6RelicRef.current) {
      z6RelicRef.current.rotation.y = tClock * 0.7;
    }
  });

  return (
    <group>
      {/* Studio architectural lighting (warm key + cool rim + soft fill) */}
      <ambientLight intensity={0.42} color="#f3efe6" />
      <hemisphereLight args={['#fbf7ee', '#4c463d', 0.52]} />
      <directionalLight
        position={[22, 28, 22]}
        intensity={1.35}
        color="#fff4e0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-18, 12, -16]} intensity={0.45} color="#cbd8ea" />
      {/* Cool blue glow inside Z6 sanctuary */}
      <pointLight position={[7.4 - CX, 2.2, 8.2 - CZ]} intensity={14} distance={9} color="#3b8cff" />

      {/* SketchUp / AutoCAD Drafting OrbitControls */}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        target={[0, 0.5, 0]}
        minDistance={11}
        maxDistance={52}
        minPolarAngle={0.22}
        maxPolarAngle={Math.PI / 2 - 0.14}
      />

      {/* Subtle Architectural Ground Grid (AutoCAD / SketchUp presentation table) */}
      <Grid
        position={[0, -0.58, 0]}
        args={[64, 64]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#b8b1a2"
        sectionSize={4}
        sectionThickness={1}
        sectionColor="#8e8677"
        fadeDistance={48}
        fadeStrength={1.2}
      />

      {/* Soft grounded shadow beneath the plinth */}
      <ContactShadows
        position={[0, -0.56, 0]}
        opacity={0.38}
        scale={46}
        blur={2.2}
        far={12}
      />

      {/* Architectural Presentation Plinth Slab */}
      <mesh position={[0, -0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[W + 1.0, 0.52, D + 1.0]} />
        <meshStandardMaterial color="#1f1e1b" roughness={0.78} metalness={0.12} />
      </mesh>
      {/* Interior floor slab */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[W, 0.12, D]} />
        <meshStandardMaterial color="#cfc5b2" roughness={0.72} />
      </mesh>

      {/* Architectural Cutaway Perimeter Walls with Dark Section Caps */}
      {/* North Wall (z=0) */}
      <SectionWall position={[0, 1.35, -CZ + 0.14]} size={[W, 2.7, 0.28]} />
      {/* East Wall (x=24) */}
      <SectionWall position={[CX - 0.14, 1.35, 0]} size={[0.28, 2.7, D]} />
      {/* South Wall (z=16.2) split for Main Entrance opening at x=15.0 */}
      <SectionWall position={[-CX + 6.9, 0.72, CZ - 0.14]} size={[13.8, 1.44, 0.26]} color="#dfd9cc" />
      <SectionWall position={[CX - 3.9, 0.72, CZ - 0.14]} size={[7.8, 1.44, 0.26]} color="#dfd9cc" />
      {/* West Wall (x=0) split for far-left Fire Exit at z=15.55 */}
      <SectionWall position={[-CX + 0.14, 1.35, -CZ + 7.45]} size={[0.28, 2.7, 14.9]} />

      {/* Color-Coded Clickable 3D Zone Floor Slabs (Z1–Z7) */}
      {MUSEUM_ZONES.map((zone) => {
        const isActive = activeZone === zone.id;
        const isHovered = hoveredZone === zone.id;
        const px = zone.bounds.x + zone.bounds.width / 2 - CX;
        const pz = zone.bounds.z + zone.bounds.depth / 2 - CZ;
        const elev = isActive ? 0.16 : isHovered ? 0.12 : 0.07;
        const zoneHex = ZONE_COLORS[zone.id];

        return (
          <mesh
            key={zone.id}
            position={[px, elev / 2 + 0.055, pz]}
            receiveShadow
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
              color={zoneHex}
              emissive={zoneHex}
              emissiveIntensity={isActive ? 0.28 : isHovered ? 0.18 : 0.05}
              roughness={0.58}
              metalness={0.05}
              transparent
              opacity={isActive ? 0.96 : 0.78}
            />
          </mesh>
        );
      })}

      {/* Zone 1: Reception Desk, Interactive Book Lectern, Flag & Tiger */}
      <group>
        <mesh position={[19.2 - CX, 0.56, 15.1 - CZ]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.96, 0.85]} />
          <meshStandardMaterial color="#4a3a2a" roughness={0.62} />
        </mesh>
        <mesh position={[19.2 - CX, 1.07, 15.1 - CZ]} castShadow>
          <boxGeometry args={[3.32, 0.08, 0.94]} />
          <meshStandardMaterial color="#ebe5d8" roughness={0.42} />
        </mesh>
        <mesh position={[15.3 - CX, 0.52, 13.1 - CZ]} castShadow>
          <boxGeometry args={[0.96, 0.88, 0.68]} />
          <meshStandardMaterial color="#2e2822" roughness={0.55} />
        </mesh>
        <mesh position={[22.3 - CX, 1.25, 14.3 - CZ]} castShadow>
          <boxGeometry args={[0.24, 2.3, 2.0]} />
          <meshStandardMaterial color="#1f1e1c" roughness={0.75} />
        </mesh>
      </group>

      {/* Zone 2: Portrait Gallery partition + framed gallery plates */}
      <SectionWall position={[18.2 - CX, 1.15, 11.4 - CZ]} size={[0.24, 2.15, 2.6]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[CX - 0.34, 1.45, 6.6 + i * 1.48 - CZ]} castShadow>
          <boxGeometry args={[0.08, 1.22, 0.95]} />
          <meshStandardMaterial color="#2a2723" roughness={0.5} />
        </mesh>
      ))}

      {/* Zone 3: Real thick extruded 270° Curved Projection Drum Wall + Timber Bench */}
      <mesh
        geometry={curvedDrumGeo}
        position={[13.5 - CX, 0.08, 8.5 - CZ]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#2a2722" roughness={0.78} />
      </mesh>
      <mesh position={[13.55 - CX, 0.36, 9.65 - CZ]} castShadow>
        <boxGeometry args={[1.9, 0.44, 0.56]} />
        <meshStandardMaterial color="#7a5a3a" roughness={0.62} />
      </mesh>

      {/* Zone 4: Timeline Wall Panels & Glass Display Cases */}
      {[0, 1, 2, 3].map((i) => {
        const x = 8.9 + i * 2.55 - CX;
        return (
          <group key={i} position={[x, 0, 1.0 - CZ]}>
            <mesh position={[0, 1.38, -0.68]} castShadow>
              <boxGeometry args={[1.95, 1.15, 0.08]} />
              <meshStandardMaterial color="#23211d" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.46, 0.18]} castShadow>
              <boxGeometry args={[1.65, 0.72, 0.68]} />
              <meshStandardMaterial color="#2f2c27" roughness={0.68} />
            </mesh>
            <mesh position={[0, 1.02, 0.18]}>
              <boxGeometry args={[1.6, 0.44, 0.64]} />
              <meshPhysicalMaterial color="#eef5f7" transparent opacity={0.34} roughness={0.1} />
            </mesh>
          </group>
        );
      })}

      {/* Zone 5: Horizontal & Vertical Glass Vitrines + Ceiling-Hung Overhead Frames */}
      <group>
        <mesh position={[2.2 - CX, 0.48, 1.3 - CZ]} castShadow>
          <boxGeometry args={[2.1, 0.76, 0.85]} />
          <meshStandardMaterial color="#332f29" roughness={0.65} />
        </mesh>
        <mesh position={[5.2 - CX, 0.48, 1.3 - CZ]} castShadow>
          <boxGeometry args={[1.7, 0.76, 0.85]} />
          <meshStandardMaterial color="#332f29" roughness={0.65} />
        </mesh>
        {[3.8, 6.2, 8.4].map((z, i) => (
          <group key={i} position={[0.95 - CX, 0, z - CZ]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <boxGeometry args={[0.82, 0.65, 1.06]} />
              <meshStandardMaterial color="#302c27" roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.3, 0]}>
              <boxGeometry args={[0.78, 1.15, 1.02]} />
              <meshPhysicalMaterial color="#edf3f5" transparent opacity={0.32} roughness={0.1} />
            </mesh>
          </group>
        ))}
        {/* Translucent suspended ceiling-frame indicator inside Z5 */}
        <mesh position={[3.2 - CX, 2.25, 5.4 - CZ]} castShadow>
          <boxGeometry args={[2.0, 0.08, 0.14]} />
          <meshStandardMaterial color="#c46c2b" roughness={0.5} />
        </mesh>
      </group>

      {/* Zone 6: Glowing Translucent Blue Glass Special Display Sanctuary */}
      <group position={[7.4 - CX, 0, 8.2 - CZ]}>
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 1.0, 0.9]} />
          <meshStandardMaterial color="#141b26" roughness={0.5} metalness={0.25} />
        </mesh>
        <mesh ref={z6RelicRef} position={[0, 1.38, 0]} castShadow>
          <octahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial
            color="#e2be6e"
            emissive="#2563c2"
            emissiveIntensity={0.5}
            metalness={0.9}
            roughness={0.15}
          />
        </mesh>
        <mesh position={[0, 1.25, 0]}>
          <boxGeometry args={[1.68, 2.15, 1.68]} />
          <meshPhysicalMaterial
            color="#3585ff"
            emissive="#1e62d0"
            emissiveIntensity={0.55}
            transparent
            opacity={0.44}
            roughness={0.08}
            metalness={0.18}
          />
        </mesh>
        <mesh position={[0, 2.34, 0]}>
          <boxGeometry args={[1.76, 0.08, 1.76]} />
          <meshStandardMaterial color="#0f1726" roughness={0.4} metalness={0.6} />
        </mesh>
      </group>

      {/* Zone 7: Acoustic Partition, Dark Screen & 36 Sculpted Mini Auditorium Seats */}
      <SectionWall position={[7.45 - CX, 1.05, 14.3 - CZ]} size={[0.22, 1.95, 3.6]} color="#2a2723" />
      <mesh position={[0.32 - CX, 1.2, 12.9 - CZ]} castShadow>
        <boxGeometry args={[0.16, 2.1, 4.4]} />
        <meshStandardMaterial color="#0c0c0b" roughness={0.75} />
      </mesh>
      {seatPositions.map(([sx, sy, sz], i) => (
        <group key={i} position={[sx, sy + 0.12, sz]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.38, 0.12, 0.42]} />
            <meshStandardMaterial color="#6e543a" roughness={0.72} />
          </mesh>
          <mesh position={[0.16, 0.36, 0]} castShadow>
            <boxGeometry args={[0.08, 0.38, 0.42]} />
            <meshStandardMaterial color="#4a3826" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* OHS / Health & Safety: Illuminated Green Fire Exits */}
      {FIRE_EXITS.map((exit) => (
        <ExitBeacon
          key={exit.id}
          position={[exit.x - CX, 0.1, exit.z - CZ]}
          rotationY={exit.rotationY}
        />
      ))}

      {/* OHS: Vibrant Green Emergency Escape Floor Paths + Directional Arrows */}
      {egressGeos.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial
            color="#22c55e"
            emissive="#16a34a"
            emissiveIntensity={1.25}
          />
        </mesh>
      ))}
      {egressArrows.map((arrow, i) => (
        <mesh key={`arr-${i}`} position={arrow.pos} quaternion={arrow.quat}>
          <coneGeometry args={[0.24, 0.56, 8]} />
          <meshStandardMaterial
            color="#4ade80"
            emissive="#22c55e"
            emissiveIntensity={1.45}
          />
        </mesh>
      ))}

      {/* OHS: Red Fire Extinguisher Markers */}
      {FIRE_EXTINGUISHERS.map((ext) => (
        <mesh key={ext.id} position={[ext.x - CX, 0.55, ext.z - CZ]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 0.72, 12]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.4} metalness={0.3} />
        </mesh>
      ))}

      {/* Outdoor Assembly / Muster Point outside Main Entrance */}
      <mesh position={[15.0 - CX, -0.02, CZ + 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.62, 0.85, 32]} />
        <meshBasicMaterial color="#16a34a" side={THREE.DoubleSide} />
      </mesh>

      {/* Guided Rail Spline */}
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color={compact ? '#edeae1' : '#8B1A1A'}
          emissive={compact ? '#8B1A1A' : '#4a0c0c'}
          emissiveIntensity={0.3}
          roughness={0.4}
        />
      </mesh>

      {/* Live Animated Visitor Beacon Marker */}
      <group ref={markerRef} position={[15.0 - CX, 0.3, 15.2 - CZ]}>
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
          <ringGeometry args={[0.42, 0.64, 24]} />
          <meshBasicMaterial color="#8B1A1A" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 1.45, 12]} />
          <meshStandardMaterial color="#8B1A1A" emissive="#8B1A1A" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0, 1.55, 0]}>
          <sphereGeometry args={[0.34, 16, 16]} />
          <meshStandardMaterial color="#edeae1" emissive="#8B1A1A" emissiveIntensity={0.35} />
        </mesh>
      </group>
    </group>
  );
}

export function IsometricFloorPlan3D({
  variant = 'embedded',
  onTeleportZone,
  onOpenSafety,
  className = '',
}: IsometricFloorPlan3DProps) {
  const activeZone = useMuseumStore((s) => s.activeZone);
  const setActiveZone = useMuseumStore((s) => s.setActiveZone);
  const setWalkthroughProgress = useMuseumStore((s) => s.setWalkthroughProgress);
  const [resetSignal, setResetSignal] = useState(0);

  const isMinimap = variant === 'minimap';

  const handleSelectZone = (zone: ZoneManifest) => {
    setActiveZone(zone.id);
    setWalkthroughProgress(zone.teleportT);
    onTeleportZone?.(zone);
  };

  return (
    <div
      className={`relative w-full h-full select-none ${
        isMinimap ? 'bg-[#E3DFD4]/95 border border-[#0A0A09]' : 'bg-[#E3DFD4]'
      } ${className}`}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: isMinimap ? MINIMAP_CAM_POS : EMBEDDED_CAM_POS,
          fov: isMinimap ? 38 : 34,
          near: 0.1,
          far: 160,
        }}
      >
        <color attach="background" args={['#E3DFD4']} />
        <ArchitecturalModelScene
          onSelectZone={handleSelectZone}
          compact={isMinimap}
          resetSignal={resetSignal}
        />
      </Canvas>

      {/* Top HUD: Model Label + Orbit/Reset + OHS Safety Trigger */}
      <div className="absolute top-2 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none font-archival text-[9px] uppercase tracking-[0.14em] text-[#0A0A09]/80">
        <span>
          {isMinimap ? 'Drag to Orbit · 3D Map' : '3D Architectural Model · Drag to Orbit · Scroll to Zoom'}
        </span>
        <div className="flex items-center gap-1.5 pointer-events-auto">
          {onOpenSafety && (
            <button
              type="button"
              onClick={onOpenSafety}
              title="Open OHS Fire Safety & Exit Briefing"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#15803d] bg-[#15803d] text-[#ffffff] hover:bg-[#166534] cursor-pointer"
            >
              <ShieldAlert className="w-2.5 h-2.5" />
              <span>Safety</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            title="Reset 3D view angle"
            className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#0A0A09] bg-[#EDEAE1]/95 hover:bg-[#0A0A09] hover:text-[#EDEAE1] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            {!isMinimap && <span>Reset</span>}
          </button>
        </div>
      </div>

      {/* Bottom color-coded quick-teleport strip */}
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
              className={`flex-1 py-1.5 font-archival uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-1 ${
                isActive
                  ? 'bg-[#0A0A09] text-[#EDEAE1] font-bold'
                  : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
              }`}
            >
              <span
                className="inline-block w-2 h-2 shrink-0 border border-current/25"
                style={{ backgroundColor: ZONE_COLORS[zone.id] }}
              />
              <span>{zone.code}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
