import { MapEntrance, MapExhibits } from './MapDetails';
import { Suspense, useLayoutEffect, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Grid, OrbitControls } from '@react-three/drei';
import { RotateCcw, ShieldAlert } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  MUSEUM_DIMENSIONS,
  MUSEUM_ZONES,
  RETURN_PATH_POINTS,
  type ZoneManifest,
} from '../data/museumManifest';
import { curvedTrim, projectors, screenPoint } from '../three/panorama';
import { distanceFor, route, routeLength } from '../three/tour';
import type { Visitor } from '../three/Visitor';
import { FIRE_EXITS, FIRE_EXTINGUISHERS } from '../data/safetyBriefing';
import { ZONE_COLORS } from '../data/interactiveArtifacts';
import { useMuseumStore, type ZoneId } from '../store/useMuseumStore';

const W = MUSEUM_DIMENSIONS.widthMeters; // 24.0
const D = MUSEUM_DIMENSIONS.depthMeters; // 16.2
const CX = W / 2;
const CZ = D / 2;

// Front elevation from the entrance side, with the theatre on the left.
const HOME: [number, number, number] = [0, 19, 32];
const FOV = 34;

interface IsometricFloorPlan3DProps {
  visitor?: Visitor;
  variant?: 'embedded' | 'minimap';
  onTeleportZone?: (zone: ZoneManifest) => void;
  onOpenSafety?: () => void;
  className?: string;
}

/** Architectural RCC cutaway wall with crisp dark section-cut cap */
function SectionWall({
  position,
  size,
  color = '#eae5da',
  capColor = '#45362c',
}: {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
  capColor?: string;
}) {
  const [sw, sh, sd] = size;
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[sw, sh, sd]} />
        <meshStandardMaterial color={color} roughness={0.86} />
      </mesh>
      <mesh position={[0, sh / 2 + 0.03, 0]}>
        <boxGeometry args={[sw + 0.015, 0.06, sd + 0.015]} />
        <meshStandardMaterial color={capColor} roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Illuminated green ISO Fire Exit beacon */
function ExitBeacon({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[1.45, 2.0, 0.34]} />
        <meshStandardMaterial color="#16281d" roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.22, 0.02]}>
        <boxGeometry args={[1.15, 0.32, 0.24]} />
        <meshStandardMaterial
          color="#16a34a"
          emissive="#22c55e"
          emissiveIntensity={1.65}
          roughness={0.28}
        />
      </mesh>
    </group>
  );
}

// Screen-space map pins stay legible when the plan is rotated.
function ZonePin({
  zone,
  selected,
  onSelect,
}: {
  zone: ZoneManifest;
  selected: boolean;
  onSelect: (z: ZoneManifest) => void;
}) {
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    g.arc(64, 64, 56, 0, Math.PI * 2);
    g.fillStyle = selected ? '#8b221b' : '#25211e';
    g.fill();
    g.strokeStyle = '#fff7dc';
    g.lineWidth = 6;
    g.stroke();
    g.fillStyle = '#fff7dc';
    g.textAlign = 'center';
    g.font = 'bold 68px Arial';
    g.fillText(String(zone.id), 64, 88);
    return new THREE.CanvasTexture(c);
  }, [zone, selected]);
  useEffect(() => () => texture.dispose(), [texture]);
  // Keep labels clear of the tiger, timeline mural and neighbouring pins.
  const { x, z } = zone.cameraTarget;
  const pinX = x + (zone.id === 1 ? 2.55 : zone.id === 6 ? -1.15 : 0);
  const pinY = zone.id === 4 || zone.id === 5 ? 3.04 : 2.26;
  const { width, height } = useThree((state) => state.size);
  const scale = Math.min(
    0.081,
    Math.max(0.043, (Math.min(42, width * 0.06) * 2 * Math.tan((FOV * Math.PI) / 360)) / height),
  );
  return (
    <sprite
      position={[pinX - CX, pinY, z - CZ]}
      scale={[scale, scale, 1]}
      renderOrder={20}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 5) onSelect(zone);
      }}
    >
      <spriteMaterial
        map={texture}
        sizeAttenuation={false}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
}

function ArchitecturalModelScene({
  onSelectZone,
  resetSignal,
  visitor,
}: {
  onSelectZone: (zone: ZoneManifest) => void;
  resetSignal: number;
  visitor?: Visitor;
}) {
  const activeZone = useMuseumStore((s) => s.activeZone);
  const walkthroughProgress = useMuseumStore((s) => s.walkthroughProgress);
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null);
  const tile = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fdfcf9';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#c8c4bd';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }, []);
  useEffect(() => () => tile.dispose(), [tile]);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, size } = useThree();
  const home = useRef<{ reset: number; distance: number } | null>(null);

  useLayoutEffect(() => {
    const controls = controlsRef.current;
    if (!controls || !size.width || !size.height) return;
    const aspect = size.width / size.height;
    const tilt = THREE.MathUtils.degToRad(31);
    // Fit the near edge of the plinth with a margin for the open doors.
    const distance = Math.max(
      29,
      7.5 + (W + 1) / 2 / (Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * aspect * 0.86),
    );
    // Selecting a zone may resize the side panel. Preserve the visitor's orbit and zoom.
    if (home.current?.reset === resetSignal) {
      camera.position
        .sub(controls.target)
        .multiplyScalar(distance / home.current.distance)
        .add(controls.target);
    } else {
      controls.target.set(0, 0.12, 0);
      camera.position.set(0, 0.12 + distance * Math.sin(tilt), distance * Math.cos(tilt));
    }
    home.current = { reset: resetSignal, distance };
    controls.update();
  }, [camera, resetSignal, size.width, size.height]);

  // Exact main circulation curve & directional white arrows (Entrance D → Z1 → Z2 → Z3 → Z4 → Z5 → Z6 → Z7 → EXIT)
  const { mainCurve, mainTubeGeo, mainArrows } = useMemo(() => {
    const curve = route.clone();
    curve.points.forEach((p) => p.set(p.x - CX, 0.28, p.z - CZ));
    const tube = new THREE.TubeGeometry(curve, 128, 0.068, 8, false);
    const up = new THREE.Vector3(0, 1, 0);
    const arrows: { pos: [number, number, number]; quat: THREE.Quaternion }[] = [];

    [0.06, 0.16, 0.26, 0.37, 0.48, 0.59, 0.7, 0.81, 0.91, 0.97].forEach((u) => {
      const p = curve.getPointAt(u);
      const t = curve.getTangentAt(u).normalize();
      arrows.push({
        pos: [p.x, p.y + 0.04, p.z],
        quat: new THREE.Quaternion().setFromUnitVectors(up, t),
      });
    });

    return { mainCurve: curve, mainTubeGeo: tube, mainArrows: arrows };
  }, []);

  // Secondary return branch (Z7/Z6 → Z4/Z3 → Main Exit D)
  const { returnTubeGeo, returnArrows } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      RETURN_PATH_POINTS.map(([x, z]) => new THREE.Vector3(x - CX, 0.29, z - CZ)),
      false,
      'catmullrom',
      0.28,
    );
    const tube = new THREE.TubeGeometry(curve, 64, 0.048, 6, false);
    const up = new THREE.Vector3(0, 1, 0);
    const arrows: { pos: [number, number, number]; quat: THREE.Quaternion }[] = [];
    [0.25, 0.55, 0.85].forEach((u) => {
      const p = curve.getPointAt(u);
      const t = curve.getTangentAt(u).normalize();
      arrows.push({
        pos: [p.x, p.y + 0.02, p.z],
        quat: new THREE.Quaternion().setFromUnitVectors(up, t),
      });
    });
    return { returnTubeGeo: tube, returnArrows: arrows };
  }, []);

  const curvedZ3Geo = useMemo(() => curvedTrim(4.12, 4.33, 2.2), []);
  const litArc = useMemo(() => curvedTrim(4.09, 4.34, 0.05), []);
  // Project a single tile grid in plan coordinates so adjacent zones line up.
  const floors = useMemo(
    () =>
      [
        [W, D, W / 2, D / 2],
        ...MUSEUM_ZONES.map(({ bounds: b }) => [
          b.width - 0.16,
          b.depth - 0.16,
          b.x + b.width / 2,
          b.z + b.depth / 2,
        ]),
      ].map(([w, d, x, z]) => {
        const geometry = new THREE.BoxGeometry(w, 1, d);
        const { uv, position } = geometry.attributes;
        for (let i = 0; i < position.count; i++)
          uv.setXY(i, (x + position.getX(i)) / 1.2, (z + position.getZ(i)) / 1.2);
        return geometry;
      }),
    [],
  );
  useEffect(() => () => floors.forEach((geo) => geo.dispose()), [floors]);
  const heading = useRef<THREE.Group>(null);

  useEffect(() => {
    return () => {
      mainTubeGeo.dispose();
      returnTubeGeo.dispose();
      curvedZ3Geo.dispose();
    };
  }, [curvedZ3Geo, mainTubeGeo, returnTubeGeo]);

  // 36 exact auditorium seats in Z7 facing West screen
  const seatPositions = useMemo(() => {
    const rowsX = [2.2, 2.95, 3.7, 4.45, 5.2, 5.95];
    const colsZ = [11.1, 11.75, 12.4, 13.5, 14.15, 14.8];
    const list: [number, number, number][] = [];
    rowsX.forEach((x, rIdx) => colsZ.forEach((z) => list.push([x - CX, rIdx * 0.045, z - CZ])));
    return list;
  }, []);

  const markerRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const markerPos = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const tClock = clock.getElapsedTime();
    if (markerRef.current) {
      const t = Math.min(1, Math.max(0, walkthroughProgress));
      if (visitor) {
        markerPos.set(visitor.position.x - CX, 0, visitor.position.z - CZ);
        if (heading.current) heading.current.rotation.y = visitor.angle.y;
      } else mainCurve.getPointAt(distanceFor(t) / routeLength, markerPos);
      markerRef.current.position.set(markerPos.x, 0.34, markerPos.z);
    }
    if (ringRef.current) {
      const s = 1 + 0.3 * Math.sin(tClock * 3.1);
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group>
      {/* High-end architectural presentation studio lighting */}
      <ambientLight intensity={0.44} color="#f5f0e6" />
      <hemisphereLight args={['#fcf8f0', '#4c463c', 0.56]} />
      <directionalLight
        position={[20, 30, 22]}
        intensity={1.7}
        color="#fff4de"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-far={75}
      />
      <directionalLight position={[-18, 12, -14]} intensity={0.45} color="#cad8ec" />
      {/* Cool teal glow inside Z6 Blue Glass Special Display */}
      <pointLight
        position={[5.6 - CX, 2.1, 6.8 - CZ]}
        intensity={14}
        distance={9}
        color="#38bdf8"
      />

      <OrbitControls
        ref={controlsRef}
        key={resetSignal}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        enablePan={false}
        minDistance={12}
        maxDistance={350}
        minPolarAngle={0.18}
        maxPolarAngle={Math.PI / 2 - 0.14}
      />

      {/* Precision Metric Drafting Grid */}
      <Grid
        position={[0, -0.58, 0]}
        args={[64, 64]}
        cellSize={1}
        cellThickness={0.45}
        cellColor="#beb7a7"
        sectionSize={4}
        sectionThickness={0.95}
        sectionColor="#8e8676"
        fadeDistance={48}
        fadeStrength={1.2}
      />

      <ContactShadows
        frames={1}
        position={[0, -0.55, 0]}
        opacity={0.42}
        scale={44}
        blur={2.4}
        far={12}
      />

      {/* Main Presentation Plinth (matches exact building footprint + recessed NE courtyard!) */}
      <mesh position={[0, -0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[W + 1.0, 0.52, D + 1.0]} />
        <meshStandardMaterial color="#1d1c19" roughness={0.78} metalness={0.1} />
      </mesh>
      {/* Exhibition Interior Floor Slab */}
      <mesh geometry={floors[0]} scale-y={0.1} receiveShadow>
        <meshStandardMaterial color="#d8ceb9" roughness={0.72} map={tile} />
      </mesh>

      {/* NW Exterior Planter Strip (A–B, z=0–0.85) */}
      <mesh position={[-CX + 3.6, 0.18, -CZ + 0.42]} receiveShadow>
        <boxGeometry args={[7.2, 0.34, 0.84]} />
        <meshStandardMaterial color="#5c7d3c" roughness={0.9} />
      </mesh>
      {/* NE Recessed Exterior Courtyard Garden Notch (E–F, x=20.4–24.0, z=0–5.0) */}
      <mesh position={[CX - 1.8, 0.14, -CZ + 2.5]} receiveShadow>
        <boxGeometry args={[3.6, 0.24, 5.0]} />
        <meshStandardMaterial color="#678a43" roughness={0.92} />
      </mesh>

      {/* Exact Structural Cutaway Walls */}
      {/* North Wall (A→E, x=0–20.4) */}
      <SectionWall position={[-CX + 10.2, 1.35, -CZ + 0.16]} size={[20.4, 2.7, 0.32]} />
      {/* Courtyard West Return Wall (along E, z=0–5.0) */}
      <SectionWall position={[20.4 - CX, 1.35, -CZ + 2.5]} size={[0.3, 2.7, 5.0]} />
      {/* Courtyard South Wall (E→F, z=5.0) */}
      <SectionWall position={[CX - 1.8, 1.35, 5.0 - CZ]} size={[3.6, 2.7, 0.3]} />
      {/* East Wall (F, z=5.0–16.2) */}
      <SectionWall position={[CX - 0.16, 1.35, -CZ + 10.6]} size={[0.32, 2.7, 11.2]} />
      {/* South Wall split for Main Entrance D (x=16.8) */}
      <SectionWall
        position={[-CX + 7.8, 0.65, CZ - 0.16]}
        size={[15.6, 1.3, 0.3]}
        color="#e2dcd0"
      />
      <SectionWall position={[CX - 2.9, 0.65, CZ - 0.16]} size={[5.8, 1.3, 0.3]} color="#e2dcd0" />
      {/* West Wall split for EXIT (from AV) at z=15.0 */}
      <SectionWall position={[-CX + 0.16, 1.35, -CZ + 7.1]} size={[0.32, 2.7, 14.2]} />

      {/* Color-Coded Clickable 3D Zone Floor Slabs (Official REV A Theme Colors!) */}
      {MUSEUM_ZONES.map((zone) => {
        const isActive = activeZone === zone.id;
        const isHovered = hoveredZone === zone.id;
        const px = zone.bounds.x + zone.bounds.width / 2 - CX;
        const pz = zone.bounds.z + zone.bounds.depth / 2 - CZ;
        const elev = (isActive ? 0.16 : isHovered ? 0.11 : 0.06) + zone.id * 0.003;
        const hex = ZONE_COLORS[zone.id];

        return (
          <mesh
            key={zone.id}
            position={[px, elev / 2 + 0.05, pz]}
            geometry={floors[zone.id]}
            scale-y={elev}
            receiveShadow
            onClick={(e) => {
              e.stopPropagation();
              if (e.delta < 5) onSelectZone(zone);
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
            <meshStandardMaterial
              color={new THREE.Color(hex).lerp(new THREE.Color('#e5d9be'), isActive ? 0.07 : 0.24)}
              map={tile}
              emissive={hex}
              emissiveIntensity={isActive ? 0.32 : isHovered ? 0.2 : 0.06}
              roughness={0.58}
            />
          </mesh>
        );
      })}

      {/* Z1: Red Interactive Book wall, Flag, Sculpted Tiger pedestal, Reception & Kiosk */}
      <mesh position={[14.3 - CX, 0.72, 11.9 - CZ]} castShadow>
        <boxGeometry args={[2.1, 1.32, 0.55]} />
        <meshStandardMaterial color="#8B1A1A" roughness={0.62} />
      </mesh>
      <mesh position={[16.9 - CX, 0.56, 11.9 - CZ]} castShadow>
        <boxGeometry args={[2.2, 0.96, 0.72]} />
        <meshStandardMaterial color="#d2c8b6" roughness={0.55} />
      </mesh>

      <mesh position={[20.8 - CX, 0.54, 15.0 - CZ]} castShadow>
        <boxGeometry args={[3.1, 0.96, 0.82]} />
        <meshStandardMaterial color="#4a3a2a" roughness={0.62} />
      </mesh>
      <mesh position={[23.0 - CX, 0.82, 14.3 - CZ]} castShadow>
        <boxGeometry args={[0.62, 1.48, 0.62]} />
        <meshStandardMaterial color="#1f2937" roughness={0.4} />
      </mesh>

      {/* Z2: Maroon Portrait Wing wall panels + Golden Tiger Mural alcove */}
      <mesh position={[18.8 - CX, 1.25, 1.0 - CZ]} castShadow>
        <boxGeometry args={[2.6, 2.2, 0.16]} />
        <meshStandardMaterial color="#c4943e" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[CX - 0.36, 1.35, 8.6 - CZ]} castShadow>
        <boxGeometry args={[0.1, 1.35, 4.4]} />
        <meshStandardMaterial color="#2a2220" roughness={0.55} />
      </mesh>

      <group
        position={[-CX, 0.1, -CZ]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta < 5) onSelectZone(MUSEUM_ZONES[2]);
        }}
      >
        <mesh geometry={curvedZ3Geo} castShadow receiveShadow>
          <meshStandardMaterial color="#5a3827" />
        </mesh>
        <mesh geometry={litArc} position-y={2.2}>
          <meshBasicMaterial color="#e7b266" />
        </mesh>
        {projectors.map(({ side, lens }) => {
          const a = screenPoint(0, 0.5),
            b = screenPoint(side, 0.5);
          const vertices = [lens.x, 2.35, lens.z, a.x, 1.22, a.z, b.x, 1.22, b.z];
          return (
            <group key={side}>
              <mesh position={[lens.x, 2.35, lens.z]}>
                <boxGeometry args={[0.62, 0.31, 0.58]} />
                <meshStandardMaterial color="#191e29" />
              </mesh>
              <mesh>
                <bufferGeometry>
                  <bufferAttribute
                    attach="attributes-position"
                    args={[new Float32Array(vertices), 3]}
                  />
                </bufferGeometry>
                <meshBasicMaterial
                  transparent
                  opacity={0.7}
                  color="#fff3cf"
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          );
        })}
      </group>
      {/* South AV Diorama Booth */}
      <mesh position={[11.6 - CX, 0.82, 9.8 - CZ]} castShadow>
        <boxGeometry args={[2.7, 1.5, 2.4]} />
        <meshStandardMaterial color="#3c4654" roughness={0.72} />
      </mesh>

      {/* Z4: Maroon Flag Hoisting Feature Wall (C–D) + Horizontal Timeline Vitrine */}
      <mesh position={[14.1 - CX, 1.32, 0.42 - CZ]} castShadow>
        <boxGeometry args={[5.2, 2.4, 0.2]} />
        <meshStandardMaterial color="#7A2E3A" roughness={0.78} />
      </mesh>
      <mesh position={[14.1 - CX, 0.54, 1.65 - CZ]} castShadow>
        <boxGeometry args={[3.8, 0.86, 0.85]} />
        <meshStandardMaterial color="#e8e0cf" roughness={0.55} />
      </mesh>

      {/* Z5: Full-width North Multi-Case Showcase + 3 West Vertical Cases */}
      <mesh position={[3.6 - CX, 0.62, 1.65 - CZ]} castShadow>
        <boxGeometry args={[5.8, 1.05, 0.92]} />
        <meshStandardMaterial color="#dcd4c4" roughness={0.58} />
      </mesh>
      {[3.8, 6.2, 8.4].map((z, i) => (
        <mesh key={i} position={[0.92 - CX, 0.72, z - CZ]} castShadow>
          <boxGeometry args={[0.85, 1.32, 1.25]} />
          <meshStandardMaterial color="#d4ccb8" roughness={0.55} />
        </mesh>
      ))}

      {/* Z6: Elongated North–South Translucent Teal Blue Glass Enclosure */}
      <group position={[5.6 - CX, 0, 6.8 - CZ]}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[1.15, 0.82, 3.6]} />
          <meshStandardMaterial color="#132533" roughness={0.48} />
        </mesh>

        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[2.05, 2.05, 4.5]} />
          <meshPhysicalMaterial
            color="#1F8A9C"
            emissive="#0ea5e9"
            emissiveIntensity={0.48}
            transparent
            opacity={0.27}
            depthWrite={false}
            roughness={0.08}
            metalness={0.16}
          />
        </mesh>
      </group>

      {/* Z7: Dark Acoustic Partition, West Screen & 36 Seats */}
      <SectionWall
        position={[7.2 - CX, 1.05, 13.4 - CZ]}
        size={[0.22, 1.95, 5.6]}
        color="#2b313d"
      />
      <mesh position={[0.36 - CX, 1.2, 13.0 - CZ]} castShadow>
        <boxGeometry args={[0.16, 2.1, 4.6]} />
        <meshStandardMaterial color="#0b0c0f" roughness={0.72} />
      </mesh>
      {seatPositions.map(([sx, sy, sz], i) => (
        <group key={i} position={[sx, sy + 0.12, sz]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.36, 0.12, 0.4]} />
            <meshStandardMaterial color="#9b4943" roughness={0.75} />
          </mesh>
          <mesh position={[0.15, 0.36, 0]} castShadow>
            <boxGeometry args={[0.1, 0.52, 0.46]} />
            <meshStandardMaterial color="#703032" roughness={0.78} />
          </mesh>
        </group>
      ))}

      {/* EXACT Main One-Way Route (Bold Cream/Green Arrows: Entrance D → Z1 → Z2 → Z3 → Z4 → Z5 → Z6 → Z7 → EXIT) */}
      <mesh geometry={mainTubeGeo}>
        <meshStandardMaterial color="#118449" emissive="#0f9240" emissiveIntensity={0.55} />
      </mesh>
      {mainArrows.map((arrow, i) => (
        <mesh key={`ma-${i}`} position={arrow.pos} quaternion={arrow.quat}>
          <coneGeometry args={[0.22, 0.56, 8]} />
          <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={1.5} />
        </mesh>
      ))}

      {/* Secondary Return Branch (Z7/Z6 → Z4/Z3 → Main Exit D) */}
      <mesh geometry={returnTubeGeo}>
        <meshStandardMaterial color="#edeae1" emissive="#b5b0a2" emissiveIntensity={0.45} />
      </mesh>
      {returnArrows.map((arrow, i) => (
        <mesh key={`ra-${i}`} position={arrow.pos} quaternion={arrow.quat}>
          <coneGeometry args={[0.16, 0.42, 8]} />
          <meshStandardMaterial color="#edeae1" emissive="#d6d0c0" emissiveIntensity={0.65} />
        </mesh>
      ))}

      {/* OHS: Illuminated Green Exits (Main D & Far-Left AV Exit) + Red Fire Extinguishers */}
      <group position={[-CX, 0, -CZ]}>
        <group
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta < 5) onSelectZone(MUSEUM_ZONES[0]);
          }}
        >
          <MapEntrance />
        </group>
        <Suspense fallback={null}>
          <MapExhibits />
        </Suspense>
      </group>
      {FIRE_EXITS.filter((exit) => exit.id !== 'exit-main').map((exit) => (
        <ExitBeacon
          key={exit.id}
          position={[exit.x - CX, 0.1, exit.z - CZ]}
          rotationY={exit.rotationY}
        />
      ))}
      {FIRE_EXTINGUISHERS.map((ext) => (
        <mesh key={ext.id} position={[ext.x - CX, 0.55, ext.z - CZ]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 0.72, 12]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.4} metalness={0.3} />
        </mesh>
      ))}

      {MUSEUM_ZONES.map((z) => (
        <ZonePin key={z.id} zone={z} selected={z.id === activeZone} onSelect={onSelectZone} />
      ))}
      {/* Live Visitor Position Beacon */}
      <group
        visible={!!visitor || (walkthroughProgress > 0 && activeZone !== 1)}
        ref={markerRef}
        position={[16.8 - CX, 0.34, 15.2 - CZ]}
      >
        {visitor && (
          <group ref={heading}>
            <mesh position={[0, 1.58, -0.8]} rotation-x={-Math.PI / 2}>
              <coneGeometry args={[0.46, 1.12, 3]} />
              <meshBasicMaterial color="#922220" />
            </mesh>
          </group>
        )}
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
          <ringGeometry args={[0.42, 0.66, 24]} />
          <meshBasicMaterial color="#8B1A1A" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 1.5, 12]} />
          <meshStandardMaterial color="#8B1A1A" emissive="#8B1A1A" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 1.58, 0]}>
          <sphereGeometry args={[0.34, 16, 16]} />
          <meshStandardMaterial color="#edeae1" emissive="#8B1A1A" emissiveIntensity={0.4} />
        </mesh>
      </group>
    </group>
  );
}

export function IsometricFloorPlan3D({
  visitor,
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
        shadows={!isMinimap}
        dpr={[1, 1.5]}
        camera={{
          position: HOME,
          fov: FOV,
          near: 0.1,
          far: 400,
        }}
      >
        <color attach="background" args={['#E3DFD4']} />
        <ArchitecturalModelScene
          onSelectZone={handleSelectZone}
          visitor={visitor}
          resetSignal={resetSignal}
        />
      </Canvas>

      {/* Top HUD */}
      <div className="absolute top-2 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none font-archival text-[9px] uppercase tracking-[0.14em] text-[#0A0A09]/80">
        <span>
          {isMinimap
            ? 'Drag to orbit · Select a number'
            : '24 × 16.2 m · Drag to orbit · Tap a number'}
        </span>
        <div className="flex items-center gap-1.5 pointer-events-auto">
          {onOpenSafety && (
            <button
              type="button"
              onClick={onOpenSafety}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#15803d] bg-[#15803d] text-[#ffffff] hover:bg-[#166534] cursor-pointer"
            >
              <ShieldAlert className="w-2.5 h-2.5" />
              <span>Safety</span>
            </button>
          )}
          <button
            type="button"
            aria-label="Reset map"
            onClick={() => setResetSignal((n) => n + 1)}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#0A0A09] bg-[#EDEAE1]/95 hover:bg-[#0A0A09] hover:text-[#EDEAE1] cursor-pointer"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            {!isMinimap && <span>Reset</span>}
          </button>
        </div>
      </div>

      {/* Color-Coded Official Legend Quick-Teleport Strip */}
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
              aria-pressed={isActive}
              className={`flex-1 min-h-10 py-1.5 font-archival uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-1 ${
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
