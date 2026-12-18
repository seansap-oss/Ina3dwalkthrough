import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { GUIDED_RAIL_POINTS, MUSEUM_DIMENSIONS, MUSEUM_ZONES } from '../data/museumManifest';
import { FIRE_EXITS, FIRE_EXTINGUISHERS } from '../data/safetyBriefing';
import {
  INTERACTIVE_ARTIFACTS,
  ZONE_COLORS,
  type InteractiveArtifact,
} from '../data/interactiveArtifacts';
import type { ZoneId } from '../store/useMuseumStore';
import {
  createAzadHindFlagTexture,
  createBookSpreadTexture,
  createPlasterWallTexture,
  createTheatreScreenTexture,
  createWarmWoodStoneFloorTexture,
} from './proceduralTextures';

const W = MUSEUM_DIMENSIONS.widthMeters; // 24.0
const D = MUSEUM_DIMENSIONS.depthMeters; // 16.2
const H = MUSEUM_DIMENSIONS.ceilingHeightMeters; // 4.2

function TrackLightBar({
  position,
  length,
  rotationY = 0,
  spotCount = 3,
}: {
  position: [number, number, number];
  length: number;
  rotationY?: number;
  spotCount?: number;
}) {
  const offsets = useMemo(
    () =>
      Array.from({ length: spotCount }, (_, i) =>
        spotCount <= 1 ? 0 : -length * 0.4 + (i / (spotCount - 1)) * length * 0.8
      ),
    [length, spotCount]
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh>
        <boxGeometry args={[length, 0.06, 0.08]} />
        <meshStandardMaterial color="#1e1d1b" roughness={0.55} metalness={0.55} />
      </mesh>
      {offsets.map((ox, i) => (
        <group key={i} position={[ox, -0.09, 0]}>
          <mesh>
            <cylinderGeometry args={[0.042, 0.052, 0.14, 12]} />
            <meshStandardMaterial color="#242320" roughness={0.48} metalness={0.62} />
          </mesh>
          <mesh position={[0, -0.076, 0]}>
            <circleGeometry args={[0.036, 12]} />
            <meshBasicMaterial color="#fff3dc" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Stylized sculpted crouching Springing Tiger brass statue for Zone 1 */
function SpringingTigerStatue({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Cream museum pedestal */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 1.04, 0.82]} />
        <meshStandardMaterial color="#e0d8c8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.06, 0]}>
        <boxGeometry args={[2.18, 0.05, 0.88]} />
        <meshStandardMaterial color="#2a2621" roughness={0.45} />
      </mesh>
      {/* Sculpted crouching tiger silhouette in aged bronze */}
      <group position={[0, 1.28, 0]} rotation={[0, 0.08, 0]}>
        {/* Torso */}
        <mesh rotation={[0, 0, -0.18]} castShadow>
          <capsuleGeometry args={[0.17, 0.72, 8, 16]} />
          <meshStandardMaterial color="#b98a3b" metalness={0.72} roughness={0.32} />
        </mesh>
        {/* Head */}
        <mesh position={[-0.48, 0.16, 0]} castShadow>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#c49544" metalness={0.72} roughness={0.3} />
        </mesh>
        {/* Haunches / Rear legs */}
        <mesh position={[0.42, -0.12, 0.12]} rotation={[0, 0, 0.5]} castShadow>
          <capsuleGeometry args={[0.075, 0.28, 6, 10]} />
          <meshStandardMaterial color="#a87c32" metalness={0.7} roughness={0.34} />
        </mesh>
        <mesh position={[0.42, -0.12, -0.12]} rotation={[0, 0, 0.5]} castShadow>
          <capsuleGeometry args={[0.075, 0.28, 6, 10]} />
          <meshStandardMaterial color="#a87c32" metalness={0.7} roughness={0.34} />
        </mesh>
        {/* Front leaping legs */}
        <mesh position={[-0.36, -0.1, 0.12]} rotation={[0, 0, -0.6]} castShadow>
          <capsuleGeometry args={[0.068, 0.26, 6, 10]} />
          <meshStandardMaterial color="#a87c32" metalness={0.7} roughness={0.34} />
        </mesh>
        <mesh position={[-0.36, -0.1, -0.12]} rotation={[0, 0, -0.6]} castShadow>
          <capsuleGeometry args={[0.068, 0.26, 6, 10]} />
          <meshStandardMaterial color="#a87c32" metalness={0.7} roughness={0.34} />
        </mesh>
        {/* Sweeping tail */}
        <mesh position={[0.68, 0.1, 0]} rotation={[0, 0, -0.9]}>
          <cylinderGeometry args={[0.02, 0.038, 0.55, 8]} />
          <meshStandardMaterial color="#a87c32" metalness={0.72} roughness={0.32} />
        </mesh>
      </group>
    </group>
  );
}

/** Pulsing illuminated circular hotspot reticle dot */
function InteractiveHotspot({
  artifact,
  onSelect,
}: {
  artifact: InteractiveArtifact;
  onSelect: (a: InteractiveArtifact) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const hoveredRef = useRef(false);

  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      ringRef.current.lookAt(camera.position);
      const pulse = 1 + 0.34 * Math.sin(t * 3.4);
      const mult = hoveredRef.current ? 1.35 : 1.0;
      ringRef.current.scale.set(pulse * mult, pulse * mult, 1);
    }
    if (coreRef.current) {
      const mult = hoveredRef.current ? 1.38 : 1.0;
      coreRef.current.scale.set(mult, mult, mult);
    }
  });

  const accent = artifact.isOverhead ? '#f59e0b' : ZONE_COLORS[artifact.zoneId];

  return (
    <group position={artifact.position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(artifact);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hoveredRef.current = true;
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          hoveredRef.current = false;
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.3, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={ringRef}>
        <ringGeometry args={[0.11, 0.16, 24]} />
        <meshBasicMaterial
          color="#fff4d6"
          transparent
          opacity={0.94}
          side={THREE.DoubleSide}
          depthTest={false}
        />
      </mesh>
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.072, 14, 14]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={accent}
          emissiveIntensity={2.3}
          depthTest={false}
        />
      </mesh>
    </group>
  );
}

export function MuseumInterior3D({
  onSelectArtifact,
  onSelectCheckpoint,
}: {
  onSelectArtifact?: (artifact: InteractiveArtifact) => void;
  onSelectCheckpoint?: (zoneId: ZoneId) => void;
}) {
  // Load our 4 bespoke Nano Banana generated archival murals
  const [tigerMuralTex, dioramaTex, flagHoistingTex, portraitTex] = useLoader(
    THREE.TextureLoader,
    [
      '/textures/tiger-mural.jpg',
      '/textures/diorama-battlefield.jpg',
      '/textures/moirang-flag-hoisting.jpg',
      '/textures/hero-portrait-sepia.jpg',
    ]
  );

  useMemo(() => {
    [tigerMuralTex, dioramaTex, flagHoistingTex, portraitTex].forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
    });
  }, [dioramaTex, flagHoistingTex, portraitTex, tigerMuralTex]);

  const floorTex = useMemo(() => createWarmWoodStoneFloorTexture(), []);
  const wallTex = useMemo(() => createPlasterWallTexture(), []);
  const flagTex = useMemo(() => createAzadHindFlagTexture(), []);
  const bookTex = useMemo(() => createBookSpreadTexture(), []);
  const theatreTex = useMemo(() => createTheatreScreenTexture(), []);

  // Live animated Z3 Curved "1944" Projection Texture (oriented NW)
  const curvedProjection = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 384;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { canvas, ctx, tex };
  }, []);

  // ISO FIRE EXIT sign texture
  const fireExitTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#dcfce7';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 144);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 66px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FIRE EXIT →', 256, 84);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  // Exact floor circulation green/white guide tube + directional arrows (Entrance D → Z1 → Z2 → Z4 → Z5 → Z6 → Z7 → EXIT)
  const { pathTubeGeo, pathArrows } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      GUIDED_RAIL_POINTS.map(([x, , z]) => new THREE.Vector3(x, 0.032, z)),
      false,
      'centripetal',
      0.35
    );
    const tube = new THREE.TubeGeometry(curve, 128, 0.038, 6, false);
    const up = new THREE.Vector3(0, 1, 0);
    const arrows: { pos: [number, number, number]; quat: THREE.Quaternion }[] = [];
    [0.08, 0.19, 0.30, 0.42, 0.54, 0.65, 0.77, 0.89, 0.96].forEach((u) => {
      const p = curve.getPointAt(u);
      const t = curve.getTangentAt(u).normalize();
      arrows.push({
        pos: [p.x, 0.055, p.z],
        quat: new THREE.Quaternion().setFromUnitVectors(up, t),
      });
    });
    return { pathTubeGeo: tube, pathArrows: arrows };
  }, []);

  useEffect(() => {
    return () => {
      floorTex.dispose();
      wallTex.dispose();
      flagTex.dispose();
      bookTex.dispose();
      theatreTex.dispose();
      curvedProjection.tex.dispose();
      fireExitTex.dispose();
      pathTubeGeo.dispose();
    };
  }, [bookTex, curvedProjection.tex, fireExitTex, flagTex, floorTex, pathTubeGeo, theatreTex, wallTex]);

  // Subtle animations
  const relicRef = useRef<THREE.Mesh>(null);
  const overheadRef = useRef<THREE.Group>(null);
  const lastDrawRef = useRef(0);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (relicRef.current) {
      relicRef.current.rotation.y = t * 0.45;
      relicRef.current.position.y = 1.48 + Math.sin(t * 1.4) * 0.04;
    }
    if (overheadRef.current) {
      overheadRef.current.rotation.z = Math.sin(t * 0.55) * 0.015;
    }
    if (t - lastDrawRef.current > 0.06) {
      lastDrawRef.current = t;
      const { ctx, canvas, tex } = curvedProjection;
      ctx.fillStyle = '#3f4428';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const g = ctx.createRadialGradient(512 + Math.sin(t * 0.4) * 90, 185, 30, 512, 190, 520);
      g.addColorStop(0, 'rgba(237,234,225,0.34)');
      g.addColorStop(1, 'rgba(42,46,28,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(237,234,225,0.22)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        for (let x = 0; x <= canvas.width; x += 32) {
          const y = 70 + i * 48 + Math.sin(x * 0.008 + t * 0.8 + i) * 16;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.fillStyle = '#EDEAE1';
      ctx.textAlign = 'center';
      ctx.font = '400 144px Georgia, serif';
      ctx.fillText('1944', 512, 224);
      ctx.font = '400 18px "Courier New", monospace';
      ctx.fillStyle = 'rgba(237,234,225,0.88)';
      ctx.fillText('CURVED IMMERSIVE HISTORY WALL · MOIRANG', 512, 282);
      tex.needsUpdate = true;
    }
  });

  // Z7: 36 seats (6 rows × 6 seats facing West screen)
  const seatPositions = useMemo(() => {
    const rowsX = [2.2, 2.95, 3.7, 4.45, 5.2, 5.95];
    const colsZ = [11.1, 11.75, 12.4, 13.5, 14.15, 14.8];
    const list: [number, number, number][] = [];
    rowsX.forEach((x, rIdx) => colsZ.forEach((z) => list.push([x, rIdx * 0.04, z])));
    return list;
  }, []);

  return (
    <group>
      {/* Rich warm gallery lighting + balanced fill */}
      <ambientLight intensity={0.44} color="#f5efe2" />
      <hemisphereLight args={['#fbf7ee', '#5b5142', 0.48]} />
      <directionalLight position={[18, 12, 14]} intensity={0.85} color="#fff4df" castShadow />

      <pointLight position={[16.5, 3.4, 13.0]} intensity={9} distance={10} color="#ffe8c2" />
      <pointLight position={[21.4, 3.4, 9.2]} intensity={9} distance={10} color="#ffe8c2" />
      <pointLight position={[14.1, 3.4, 2.8]} intensity={10} distance={11} color="#ffe6bd" />
      <pointLight position={[3.6, 3.4, 4.2]} intensity={10} distance={11} color="#ffe8c2" />
      <pointLight position={[5.6, 2.4, 6.8]} intensity={14} distance={9} color="#38bdf8" />
      <pointLight position={[3.5, 3.2, 13.0]} intensity={5} distance={9} color="#d6cebe" />

      {/* Ground Floor & Ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[W / 2, 0, D / 2]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={floorTex} roughness={0.62} metalness={0.05} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[W / 2, H, D / 2]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#d2cbc0" roughness={0.95} />
      </mesh>

      {/* Ceiling Track Lights */}
      <TrackLightBar position={[16.8, H - 0.08, 13.5]} length={6.2} spotCount={4} />
      <TrackLightBar position={[21.4, H - 0.08, 9.2]} length={6.2} rotationY={Math.PI / 2} spotCount={4} />
      <TrackLightBar position={[14.1, H - 0.08, 2.4]} length={7.4} spotCount={4} />
      <TrackLightBar position={[3.6, H - 0.08, 3.8]} length={5.8} spotCount={4} />

      {/* Exact Perimeter Walls including NE Courtyard Notch (E–F, z=0–5.0) */}
      <mesh position={[10.2, H / 2, 0]} receiveShadow>
        <boxGeometry args={[20.4, H, 0.26]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>
      <mesh position={[20.4, H / 2, 2.5]} receiveShadow>
        <boxGeometry args={[0.26, H, 5.0]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>
      <mesh position={[22.2, H / 2, 5.0]} receiveShadow>
        <boxGeometry args={[3.6, H, 0.26]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>
      <mesh position={[W, H / 2, 10.6]} receiveShadow>
        <boxGeometry args={[0.26, H, 11.2]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>
      <mesh position={[W / 2, H / 2, D]} receiveShadow>
        <boxGeometry args={[W, H, 0.26]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>
      <mesh position={[0, H / 2, D / 2]} receiveShadow>
        <boxGeometry args={[0.26, H, D]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>

      {/* =================================================================
          Z1: LOBBY & ORIENTATION (Main Entrance D, Book, Flag, Sculpted Tiger, Reception, Kiosk)
         ================================================================= */}
      <group>
        {/* Main Entrance D doors */}
        <mesh position={[16.8, 1.35, 16.04]}>
          <boxGeometry args={[2.3, 2.7, 0.08]} />
          <meshStandardMaterial color="#231f1b" roughness={0.6} />
        </mesh>
        {/* Green potted plant on left of entrance */}
        <group position={[14.2, 0, 15.2]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.22, 0.56, 14]} />
            <meshStandardMaterial color="#7d4a2f" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.78, 0]} castShadow>
            <dodecahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#4a7c38" roughness={0.85} />
          </mesh>
        </group>
        {/* Crimson Interactive Book Wall & Podium */}
        <group position={[14.3, 0, 11.9]}>
          <mesh position={[0, 1.15, -0.35]} castShadow>
            <boxGeometry args={[2.2, 2.3, 0.18]} />
            <meshStandardMaterial color="#7A1D1D" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.5, 0.18]} castShadow>
            <boxGeometry args={[1.0, 1.0, 0.68]} />
            <meshStandardMaterial color="#2a241f" roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.04, 0.2]} rotation={[-Math.PI / 2 - 0.3, 0, 0]}>
            <planeGeometry args={[0.92, 0.56]} />
            <meshBasicMaterial map={bookTex} />
          </mesh>
          {/* Azad Hind Tricolour Flag above Interactive Book */}
          <mesh position={[0, 2.05, 0.12]}>
            <cylinderGeometry args={[0.022, 0.028, 2.0, 10]} />
            <meshStandardMaterial color="#9e824c" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0.68, 2.55, 0.12]}>
            <planeGeometry args={[1.38, 0.92]} />
            <meshStandardMaterial map={flagTex} side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
        </group>
        {/* Sculpted Crouching Springing Tiger Pedestal */}
        <SpringingTigerStatue position={[16.9, 0, 11.9]} />
        {/* Reception Desk */}
        <group position={[20.8, 0, 15.0]}>
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 1.04, 0.85]} />
            <meshStandardMaterial color="#4a3a2a" roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.06, 0]}>
            <boxGeometry args={[3.22, 0.06, 0.94]} />
            <meshStandardMaterial color="#e8e1d2" roughness={0.42} />
          </mesh>
        </group>
        {/* Digital Touch Kiosk */}
        <group position={[23.0, 0, 14.3]}>
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[0.56, 1.44, 0.56]} />
            <meshStandardMaterial color="#1f2937" roughness={0.45} />
          </mesh>
          <mesh position={[-0.29, 1.15, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.42, 0.55]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={0.45} />
          </mesh>
        </group>
      </group>

      {/* =================================================================
          Z2: HEROES & PERSONALITIES + GOLDEN LEAPING TIGER MURAL
         ================================================================= */}
      <group>
        {/* Framed sepia gallery prints along East wall F */}
        {[7.6, 9.6, 11.6].map((z, idx) => (
          <group key={idx} position={[23.82, 1.88, z]}>
            <mesh rotation={[0, -Math.PI / 2, 0]} castShadow>
              <boxGeometry args={[1.18, 1.56, 0.06]} />
              <meshStandardMaterial color="#1c1b19" roughness={0.6} />
            </mesh>
            <mesh position={[-0.036, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[1.06, 1.42]} />
              <meshStandardMaterial map={portraitTex} roughness={0.78} />
            </mesh>
          </group>
        ))}
        {/* Nano Banana Golden Leaping Tiger Relief Mural at Z2→Z4 transition! */}
        <group position={[18.8, 2.0, 0.28]}>
          <mesh castShadow>
            <boxGeometry args={[2.8, 1.68, 0.08]} />
            <meshStandardMaterial color="#2a2217" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[2.62, 1.52]} />
            <meshStandardMaterial map={tigerMuralTex} roughness={0.65} />
          </mesh>
        </group>
      </group>

      {/* =================================================================
          Z3: NW-FACING CURVED "1944" WALL + SOUTH SEATED DIORAMA ALCOVE
         ================================================================= */}
      <group>
        {/* Curved olive-gray wall facing NW toward Z4 corridor */}
        <mesh position={[13.8, 1.85, 8.3]}>
          <cylinderGeometry
            args={[3.15, 3.15, 3.4, 52, 1, true, Math.PI * 0.62, Math.PI * 0.86]}
          />
          <meshStandardMaterial
            map={curvedProjection.tex}
            emissive="#edeae1"
            emissiveMap={curvedProjection.tex}
            emissiveIntensity={0.48}
            roughness={0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Twin overhead short-throw projectors aiming at the curved wall */}
        {[-0.9, 0.9].map((dx, i) => (
          <mesh key={i} position={[12.5 + dx, 3.68, 4.9]}>
            <boxGeometry args={[0.36, 0.14, 0.28]} />
            <meshStandardMaterial color="#181715" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        {/* South AV Diorama Booth with Nano Banana 1944 Manipur Hills Oil Mural */}
        <group position={[11.6, 0, 9.8]}>
          <mesh position={[0, 1.6, -1.15]} castShadow>
            <boxGeometry args={[2.9, 3.2, 0.14]} />
            <meshStandardMaterial color="#2a313b" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.75, -1.04]}>
            <planeGeometry args={[2.55, 1.48]} />
            <meshStandardMaterial
              map={dioramaTex}
              emissive="#d9b382"
              emissiveMap={dioramaTex}
              emissiveIntensity={0.28}
              roughness={0.78}
            />
          </mesh>
          {/* Timber viewing bench inside diorama alcove */}
          <mesh position={[0, 0.42, 0.25]} castShadow>
            <boxGeometry args={[1.4, 0.1, 0.55]} />
            <meshStandardMaterial color="#6e5339" roughness={0.65} />
          </mesh>
        </group>
      </group>

      {/* =================================================================
          Z4: MAROON FLAG HOISTING FEATURE WALL (C–D) + TIMELINE VITRINE
         ================================================================= */}
      <group>
        <mesh position={[14.1, 2.0, 0.26]} castShadow>
          <boxGeometry args={[5.4, 3.6, 0.16]} />
          <meshStandardMaterial color="#6f2733" roughness={0.88} />
        </mesh>
        {/* Nano Banana April 1944 Flag Hoisting Mural */}
        <mesh position={[14.1, 2.02, 0.36]}>
          <planeGeometry args={[3.9, 2.15]} />
          <meshStandardMaterial map={flagHoistingTex} roughness={0.78} />
        </mesh>
        {/* Wide horizontal timeline glass display case */}
        <mesh position={[14.1, 0.48, 1.65]} castShadow>
          <boxGeometry args={[3.8, 0.96, 0.88]} />
          <meshStandardMaterial color="#dfd7c7" roughness={0.58} />
        </mesh>
        <mesh position={[14.1, 1.18, 1.65]}>
          <boxGeometry args={[3.72, 0.45, 0.8]} />
          <meshPhysicalMaterial color="#eef5f7" transparent opacity={0.26} roughness={0.1} />
        </mesh>
      </group>

      {/* =================================================================
          Z5: NORTH MULTI-CASE SHOWCASE, 3 WEST CASES & OVERHEAD BANNERS
         ================================================================= */}
      <group>
        <mesh position={[3.6, 0.58, 1.65]} castShadow>
          <boxGeometry args={[5.8, 1.16, 0.92]} />
          <meshStandardMaterial color="#dfd7c7" roughness={0.62} />
        </mesh>
        <mesh position={[3.6, 1.38, 1.65]}>
          <boxGeometry args={[5.72, 0.48, 0.84]} />
          <meshPhysicalMaterial color="#eef5f7" transparent opacity={0.24} roughness={0.1} />
        </mesh>
        {[3.8, 6.2, 8.4].map((z, i) => (
          <group key={i} position={[0.92, 0, z]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <boxGeometry args={[0.85, 0.84, 1.25]} />
              <meshStandardMaterial color="#d4ccb8" roughness={0.6} />
            </mesh>
            <mesh position={[0, 1.48, 0]}>
              <boxGeometry args={[0.78, 1.28, 1.18]} />
              <meshPhysicalMaterial color="#eef5f7" transparent opacity={0.24} roughness={0.1} />
            </mesh>
          </group>
        ))}
        {/* Ceiling-hung suspended Azad Hind banner */}
        <group ref={overheadRef} position={[2.8, 3.25, 5.4]}>
          <mesh position={[-0.95, 0.6, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.85, 8]} />
            <meshStandardMaterial color="#1a1917" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0.95, 0.6, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.85, 8]} />
            <meshStandardMaterial color="#1a1917" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.32, 0]}>
            <planeGeometry args={[1.95, 1.15]} />
            <meshStandardMaterial map={flagTex} side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* =================================================================
          Z6: ELONGATED N–S TRANSLUCENT TEAL BLUE GLASS SPECIAL DISPLAY
         ================================================================= */}
      <group position={[5.6, 0, 6.8]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[1.15, 1.0, 3.6]} />
          <meshStandardMaterial color="#132533" roughness={0.5} />
        </mesh>
        <mesh ref={relicRef} position={[0, 1.48, 0]} castShadow>
          <octahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial
            color="#e2be6e"
            emissive="#0ea5e9"
            emissiveIntensity={0.58}
            metalness={0.88}
            roughness={0.16}
          />
        </mesh>
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[2.05, 2.2, 4.5]} />
          <meshPhysicalMaterial
            color="#1F8A9C"
            emissive="#0ea5e9"
            emissiveIntensity={0.38}
            transparent
            opacity={0.34}
            roughness={0.08}
            metalness={0.14}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* =================================================================
          Z7: FREEDOM THEATRE (36 SEATS FACING WEST) & EXIT (from AV)
         ================================================================= */}
      <group>
        <mesh position={[7.2, H / 2, 13.4]} receiveShadow>
          <boxGeometry args={[0.18, H, 5.6]} />
          <meshStandardMaterial color="#252c36" roughness={0.9} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.6, 0.015, 13.2]} receiveShadow>
          <planeGeometry args={[7.1, 5.8]} />
          <meshStandardMaterial color="#1b2029" roughness={0.95} />
        </mesh>
        <mesh position={[0.24, 1.92, 13.0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.6, 2.4]} />
          <meshStandardMaterial
            map={theatreTex}
            emissive="#EDEAE1"
            emissiveMap={theatreTex}
            emissiveIntensity={0.25}
          />
        </mesh>
        {seatPositions.map(([sx, sy, sz], i) => (
          <group key={i} position={[sx, sy, sz]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <boxGeometry args={[0.42, 0.08, 0.44]} />
              <meshStandardMaterial color="#4e5868" roughness={0.78} />
            </mesh>
            <mesh position={[0.18, 0.72, 0]} castShadow>
              <boxGeometry args={[0.07, 0.54, 0.44]} />
              <meshStandardMaterial color="#343b47" roughness={0.82} />
            </mesh>
          </group>
        ))}
      </group>

      {/* EXACT Floor Guidance Line & Arrows (Entrance D → Z1 → Z2 → Z4 → Z5 → Z6 → Z7 → EXIT) */}
      <mesh geometry={pathTubeGeo}>
        <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.95} transparent opacity={0.84} />
      </mesh>
      {pathArrows.map((arrow, i) => (
        <mesh key={i} position={arrow.pos} quaternion={arrow.quat}>
          <coneGeometry args={[0.14, 0.36, 8]} />
          <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={1.45} />
        </mesh>
      ))}

      {/* OHS Illuminated Exits & Fire Extinguishers */}
      {FIRE_EXITS.map((exit) => (
        <group key={exit.id} position={[exit.x, 2.95, exit.z]} rotation={[0, exit.rotationY, 0]}>
          <mesh>
            <boxGeometry args={[1.05, 0.34, 0.08]} />
            <meshStandardMaterial color="#0f2918" />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[0.98, 0.29]} />
            <meshStandardMaterial map={fireExitTex} emissive="#22c55e" emissiveMap={fireExitTex} emissiveIntensity={1.25} />
          </mesh>
        </group>
      ))}
      {FIRE_EXTINGUISHERS.map((ext) => (
        <group key={ext.id} position={[ext.x, 0.65, ext.z]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.095, 0.095, 0.56, 14]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.38} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[0.24, 0.18, 0.03]} />
            <meshStandardMaterial color="#dc2626" emissive="#991b1b" emissiveIntensity={0.35} />
          </mesh>
        </group>
      ))}

      {/* Clickable Illuminated Artifact Hotspots */}
      {onSelectArtifact &&
        INTERACTIVE_ARTIFACTS.map((art) => (
          <InteractiveHotspot key={art.id} artifact={art} onSelect={onSelectArtifact} />
        ))}

      {/* 360° Zone Checkpoint Floor Discs */}
      {onSelectCheckpoint &&
        MUSEUM_ZONES.map((zone) => (
          <mesh
            key={`cp-${zone.id}`}
            position={[zone.cameraPosition.x, 0.025, zone.cameraPosition.z]}
            rotation={[-Math.PI / 2, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectCheckpoint(zone.id);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            <ringGeometry args={[0.28, 0.44, 28]} />
            <meshBasicMaterial color={ZONE_COLORS[zone.id]} transparent opacity={0.78} side={THREE.DoubleSide} />
          </mesh>
        ))}
    </group>
  );
}
