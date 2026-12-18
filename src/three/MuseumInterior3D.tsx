import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MUSEUM_DIMENSIONS, MUSEUM_ZONES } from '../data/museumManifest';
import {
  ESCAPE_PATH_SEGMENTS,
  FIRE_EXITS,
  FIRE_EXTINGUISHERS,
} from '../data/safetyBriefing';
import {
  INTERACTIVE_ARTIFACTS,
  ZONE_COLORS,
  type InteractiveArtifact,
} from '../data/interactiveArtifacts';
import type { ZoneId } from '../store/useMuseumStore';
import {
  createAzadHindFlagTexture,
  createBookSpreadTexture,
  createCurved1944WallTexture,
  createPlasterWallTexture,
  createPortraitTexture,
  createTheatreScreenTexture,
  createTimelinePanelTexture,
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
  const offsets = useMemo(() => {
    if (spotCount <= 1) return [0];
    return Array.from({ length: spotCount }, (_, i) =>
      -length * 0.4 + (i / (spotCount - 1)) * length * 0.8
    );
  }, [length, spotCount]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh>
        <boxGeometry args={[length, 0.06, 0.08]} />
        <meshStandardMaterial color="#1f1e1c" roughness={0.6} metalness={0.5} />
      </mesh>
      {offsets.map((ox, i) => (
        <group key={i} position={[ox, -0.09, 0]}>
          <mesh>
            <cylinderGeometry args={[0.04, 0.05, 0.14, 12]} />
            <meshStandardMaterial color="#242320" roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position={[0, -0.075, 0]}>
            <circleGeometry args={[0.036, 12]} />
            <meshBasicMaterial color="#fff3dc" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GlassVitrine({
  position,
  size = [1.5, 0.95, 0.8],
  artifactColor = '#8d6c45',
  vertical = false,
}: {
  position: [number, number, number];
  size?: [number, number, number];
  artifactColor?: string;
  vertical?: boolean;
}) {
  const [vw, vh, vd] = size;
  const plinthH = vertical ? 0.55 : 0.78;
  const glassH = vh;

  return (
    <group position={position}>
      {/* Timber/stone plinth base */}
      <mesh position={[0, plinthH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[vw, plinthH, vd]} />
        <meshStandardMaterial color="#2f2c27" roughness={0.78} />
      </mesh>
      {/* Artifact plinth pad */}
      <mesh position={[0, plinthH + 0.02, 0]}>
        <boxGeometry args={[vw - 0.14, 0.04, vd - 0.14]} />
        <meshStandardMaterial color="#ded8c9" roughness={0.9} />
      </mesh>
      {/* Archival relic stand-in */}
      <mesh position={[0, plinthH + (vertical ? 0.35 : 0.18), 0]} castShadow>
        {vertical ? (
          <cylinderGeometry args={[0.14, 0.2, 0.52, 16]} />
        ) : (
          <boxGeometry args={[vw * 0.42, 0.18, vd * 0.42]} />
        )}
        <meshStandardMaterial color={artifactColor} metalness={0.45} roughness={0.42} />
      </mesh>
      {/* Glass hood */}
      <mesh position={[0, plinthH + glassH / 2, 0]}>
        <boxGeometry args={[vw - 0.04, glassH, vd - 0.04]} />
        <meshPhysicalMaterial
          color="#edf1f2"
          transparent
          opacity={0.22}
          roughness={0.12}
          metalness={0.1}
        />
      </mesh>
      {/* Crisp corner trim */}
      <mesh position={[0, plinthH + glassH, 0]}>
        <boxGeometry args={[vw, 0.025, vd]} />
        <meshStandardMaterial color="#1f1e1c" roughness={0.5} metalness={0.4} />
      </mesh>
    </group>
  );
}

/** Illuminated pulsing hotspot dot + halo ring hovering beside every clickable artifact */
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
      const mult = hoveredRef.current ? 1.32 : 1.0;
      ringRef.current.scale.set(pulse * mult, pulse * mult, 1);
    }
    if (coreRef.current) {
      const mult = hoveredRef.current ? 1.35 : 1.0;
      coreRef.current.scale.set(mult, mult, mult);
    }
  });

  const accent = artifact.isOverhead ? '#f59e0b' : ZONE_COLORS[artifact.zoneId];

  return (
    <group position={artifact.position}>
      {/* Larger invisible hit sphere so clicking/tapping is effortless */}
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
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Glowing pulsing outer halo ring */}
      <mesh ref={ringRef}>
        <ringGeometry args={[0.11, 0.155, 24]} />
        <meshBasicMaterial
          color="#fff4d6"
          transparent
          opacity={0.92}
          side={THREE.DoubleSide}
          depthTest={false}
        />
      </mesh>
      {/* Solid illuminated core dot */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.068, 14, 14]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={accent}
          emissiveIntensity={2.2}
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
  const floorTex = useMemo(() => createWarmWoodStoneFloorTexture(), []);
  const wallTex = useMemo(() => createPlasterWallTexture(), []);

  // Live animated canvas projection texture for the Z3 Curved Short-Throw Video Wall
  const curvedProjection = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 384;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.x = -1;
    tex.offset.x = 1;
    return { canvas, ctx, tex };
  }, []);
  const curved1944Tex = curvedProjection.tex;

  // Fallback static texture disposed cleanly if needed
  const curvedStaticRef = useMemo(() => createCurved1944WallTexture(), []);
  const flagTex = useMemo(() => createAzadHindFlagTexture(), []);
  const bookTex = useMemo(() => createBookSpreadTexture(), []);
  const theatreTex = useMemo(() => createTheatreScreenTexture(), []);

  // Glowing green ISO floor emergency escape route tubes + directional arrow cones
  const { escapeTubeGeos, escapeArrows } = useMemo(() => {
    const geos: THREE.TubeGeometry[] = [];
    const arrows: { pos: [number, number, number]; quat: THREE.Quaternion }[] = [];
    const up = new THREE.Vector3(0, 1, 0);

    ESCAPE_PATH_SEGMENTS.forEach((pts) => {
      const curve = new THREE.CatmullRomCurve3(
        pts.map(([x, z]) => new THREE.Vector3(x, 0.032, z)),
        false,
        'catmullrom',
        0.16
      );
      geos.push(new THREE.TubeGeometry(curve, 52, 0.042, 6, false));

      [0.18, 0.42, 0.68, 0.9].forEach((u) => {
        const p = curve.getPointAt(u);
        const t = curve.getTangentAt(u).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(up, t);
        arrows.push({ pos: [p.x, 0.055, p.z], quat });
      });
    });

    return { escapeTubeGeos: geos, escapeArrows: arrows };
  }, []);

  // Crisp illuminated ISO FIRE EXIT sign texture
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
    ctx.font = '700 68px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FIRE EXIT →', 256, 84);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  const portraits = useMemo(
    () => [
      createPortraitTexture('Netaji Subhas Bose', 'Supreme Commander', '1943', 0),
      createPortraitTexture('Col. Shaukat Malik', 'Bahadur Group', '1944', 1),
      createPortraitTexture('M. Koireng Singh', 'Moirang HQ Leader', '1944', 2),
      createPortraitTexture('M. Randhoni Devi', 'Rani of Jhansi Regt', '1944', 3),
      createPortraitTexture('O. Keina Devi', 'Rani of Jhansi Regt', '1944', 4),
    ],
    []
  );

  const timelines = useMemo(
    () => [
      createTimelinePanelTexture(
        '18 MAR 1944',
        'Operation U-Go Crosses Border',
        'Azad Hind Fauj units advance into the Manipur hills along the Tiddim sector.'
      ),
      createTimelinePanelTexture(
        '14 APR 1944',
        'Tricolour Hoisted at Moirang',
        'Col. Shaukat Ali Malik raises the leaping-tiger flag at Moirang Kangla.'
      ),
      createTimelinePanelTexture(
        'MAY 1944',
        'Free Civil Administration',
        'Moirang families sustain supply lines, medical care, and courier routes.'
      ),
      createTimelinePanelTexture(
        'JUL 1944',
        'Monsoon Siege & Memory',
        'Relics, stamps, and field diaries concealed locally until independence.'
      ),
    ],
    []
  );

  useEffect(() => {
    return () => {
      floorTex.dispose();
      wallTex.dispose();
      curved1944Tex.dispose();
      flagTex.dispose();
      bookTex.dispose();
      theatreTex.dispose();
      portraits.forEach((p) => p.dispose());
      timelines.forEach((t) => t.dispose());
      escapeTubeGeos.forEach((g) => g.dispose());
      fireExitTex.dispose();
      curvedStaticRef.dispose();
    };
  }, [floorTex, wallTex, curved1944Tex, curvedStaticRef, flagTex, bookTex, theatreTex, portraits, timelines, escapeTubeGeos, fireExitTex]);

  // Subtle slow rotation for Z6 relic + live animated video-wall canvas for Z3
  const relicRef = useRef<THREE.Mesh>(null);
  const overheadBannerRef = useRef<THREE.Group>(null);
  const lastFrameDrawRef = useRef(0);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (relicRef.current) {
      relicRef.current.rotation.y = t * 0.45;
      relicRef.current.position.y = 1.48 + Math.sin(t * 1.4) * 0.04;
    }
    if (overheadBannerRef.current) {
      overheadBannerRef.current.rotation.z = Math.sin(t * 0.55) * 0.015;
    }

    // Update animated Z3 curved video projection at ~18 FPS for smooth documentary feel
    if (t - lastFrameDrawRef.current > 0.055) {
      lastFrameDrawRef.current = t;
      const { ctx, canvas, tex } = curvedProjection;
      ctx.fillStyle = '#141311';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Drifting warm projector light pools (dual short-throw edge-blended glow)
      const g1 = ctx.createRadialGradient(280 + Math.sin(t * 0.35) * 40, 190, 20, 280, 190, 360);
      g1.addColorStop(0, 'rgba(237,234,225,0.2)');
      g1.addColorStop(1, 'rgba(20,19,17,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const g2 = ctx.createRadialGradient(744 + Math.cos(t * 0.35) * 40, 190, 20, 744, 190, 360);
      g2.addColorStop(0, 'rgba(210,168,112,0.2)');
      g2.addColorStop(1, 'rgba(20,19,17,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Animated contour terrain & tactical sweep wave
      ctx.strokeStyle = 'rgba(237,234,225,0.22)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        for (let x = 0; x <= canvas.width; x += 28) {
          const y = 78 + i * 44 + Math.sin(x * 0.008 + t * 0.9 + i * 0.7) * 18;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Subtle film scanline sweep
      const sweepX = ((t * 120) % (canvas.width + 160)) - 80;
      const sg = ctx.createLinearGradient(sweepX - 50, 0, sweepX + 50, 0);
      sg.addColorStop(0, 'rgba(255,244,214,0)');
      sg.addColorStop(0.5, 'rgba(255,244,214,0.14)');
      sg.addColorStop(1, 'rgba(255,244,214,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(sweepX - 50, 0, 100, canvas.height);

      // Framing rule lines
      ctx.strokeStyle = 'rgba(237,234,225,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(40, 42);
      ctx.lineTo(984, 42);
      ctx.moveTo(40, 342);
      ctx.lineTo(984, 342);
      ctx.stroke();

      // Monumental 1944 title + animated campaign indicator
      ctx.fillStyle = '#EDEAE1';
      ctx.textAlign = 'center';
      ctx.font = '400 132px Georgia, serif';
      ctx.fillText('1944', 512, 224);

      ctx.font = '400 16px "Courier New", monospace';
      ctx.fillStyle = 'rgba(237,234,225,0.86)';
      ctx.fillText('LIVE PROJECTION · MOIRANG — FIRST FREE SOIL OF INDIA', 512, 272);

      // Animated progress timeline bar along bottom
      const prog = (t * 0.08) % 1;
      ctx.fillStyle = 'rgba(237,234,225,0.22)';
      ctx.fillRect(140, 312, 744, 4);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(140, 312, 744 * prog, 4);

      tex.needsUpdate = true;
    }
  });

  // Z7 Auditorium: 36 seats (6 rows × 6 seats facing -X toward screen at x=0.25)
  const seatPositions = useMemo(() => {
    const rowsX = [2.6, 3.4, 4.2, 5.0, 5.8, 6.6];
    const colsZ = [10.95, 11.55, 12.15, 13.65, 14.25, 14.85];
    const list: [number, number, number][] = [];
    rowsX.forEach((x, rIdx) => {
      const riserY = rIdx * 0.04; // gentle sightline rise
      colsZ.forEach((z) => {
        list.push([x, riserY, z]);
      });
    });
    return list;
  }, []);

  return (
    <group>
      {/* Warm architectural lighting & subtle museum track ambience */}
      <ambientLight intensity={0.48} color="#f5efe2" />
      <hemisphereLight args={['#f6f0e3', '#5c5244', 0.45]} />
      <directionalLight
        position={[18, 12, 14]}
        intensity={0.7}
        color="#fff4e0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Key gallery accent point lights */}
      <pointLight position={[15.6, 3.4, 14.2]} intensity={8} distance={9} color="#ffe8c2" />
      <pointLight position={[21.0, 3.4, 9.6]} intensity={9} distance={10} color="#ffe8c2" />
      <pointLight position={[13.6, 3.3, 8.5]} intensity={10} distance={8} color="#f2e6cf" />
      <pointLight position={[12.5, 3.4, 2.8]} intensity={9} distance={11} color="#ffe8c2" />
      <pointLight position={[3.4, 3.4, 4.8]} intensity={10} distance={11} color="#ffe8c2" />
      {/* Cool glowing blue accent for Z6 Blue Glass Special Display */}
      <pointLight position={[7.4, 2.1, 8.2]} intensity={11} distance={7} color="#4f96ff" />
      {/* Dim warm glow inside Z7 Freedom Theatre */}
      <pointLight position={[3.5, 3.2, 12.9]} intensity={4.5} distance={9} color="#d9d0be" />

      {/* =================================================================
          SHELL: FLOOR, CEILING, PERIMETER WALLS (24.0m × 16.2m × 4.2m)
         ================================================================= */}
      {/* Ground Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[W / 2, 0, D / 2]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={floorTex} roughness={0.68} metalness={0.05} />
      </mesh>

      {/* Ceiling Slab (matte acoustic off-white) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[W / 2, H, D / 2]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#d2cbc0" roughness={0.95} />
      </mesh>

      {/* Subtle architectural ceiling track-light rails */}
      <TrackLightBar position={[17.8, H - 0.08, 14.1]} length={6.4} spotCount={4} />
      <TrackLightBar position={[21.0, H - 0.08, 9.6]} length={6.2} rotationY={Math.PI / 2} spotCount={4} />
      <TrackLightBar position={[12.6, H - 0.08, 2.4]} length={8.6} spotCount={5} />
      <TrackLightBar position={[3.6, H - 0.08, 4.8]} length={6.8} rotationY={Math.PI / 2} spotCount={4} />
      <TrackLightBar position={[7.4, H - 0.08, 8.2]} length={2.6} spotCount={2} />

      {/* North Wall (z=0) */}
      <mesh position={[W / 2, H / 2, 0]} receiveShadow>
        <boxGeometry args={[W, H, 0.25]} />
        <meshStandardMaterial map={wallTex} roughness={0.92} />
      </mesh>
      {/* South Wall (z=16.2) with subtle main entrance recess at x≈15 */}
      <mesh position={[W / 2, H / 2, D]} receiveShadow>
        <boxGeometry args={[W, H, 0.25]} />
        <meshStandardMaterial map={wallTex} roughness={0.92} />
      </mesh>
      {/* East Wall (x=24) */}
      <mesh position={[W, H / 2, D / 2]} receiveShadow>
        <boxGeometry args={[0.25, H, D]} />
        <meshStandardMaterial map={wallTex} roughness={0.92} />
      </mesh>
      {/* West Wall (x=0) */}
      <mesh position={[0, H / 2, D / 2]} receiveShadow>
        <boxGeometry args={[0.25, H, D]} />
        <meshStandardMaterial map={wallTex} roughness={0.92} />
      </mesh>

      {/* Dark timber baseboard along perimeter */}
      <mesh position={[W / 2, 0.08, 0.14]}>
        <boxGeometry args={[W, 0.16, 0.04]} />
        <meshStandardMaterial color="#1f1e1c" roughness={0.8} />
      </mesh>
      <mesh position={[W / 2, 0.08, D - 0.14]}>
        <boxGeometry args={[W, 0.16, 0.04]} />
        <meshStandardMaterial color="#1f1e1c" roughness={0.8} />
      </mesh>

      {/* =================================================================
          Z1: LOBBY, MAIN ENTRANCE (x≈15, z=16.2), RECEPTION, FLAG & BOOK
         ================================================================= */}
      <group>
        {/* Main Entrance double-leaf dark timber door frame */}
        <mesh position={[15.0, 1.35, 16.05]}>
          <boxGeometry args={[2.2, 2.7, 0.08]} />
          <meshStandardMaterial color="#231f1b" roughness={0.6} />
        </mesh>
        <mesh position={[15.0, 1.25, 16.0]}>
          <boxGeometry args={[1.9, 2.45, 0.04]} />
          <meshStandardMaterial color="#4a3a2a" roughness={0.7} />
        </mesh>

        {/* Reception Desk */}
        <group position={[19.2, 0, 15.1]}>
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 1.04, 0.85]} />
            <meshStandardMaterial color="#3c3125" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.06, 0]}>
            <boxGeometry args={[3.28, 0.05, 0.92]} />
            <meshStandardMaterial color="#ded8c9" roughness={0.45} />
          </mesh>
        </group>

        {/* Interactive Book Lectern (sloped oak stand + open folio spread) */}
        <group position={[15.3, 0, 13.1]}>
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.96, 0.62]} />
            <meshStandardMaterial color="#292520" roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.0, 0.04]} rotation={[-0.32, 0, 0]} castShadow>
            <boxGeometry args={[1.08, 0.06, 0.72]} />
            <meshStandardMaterial color="#3b2f24" roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.045, 0.04]} rotation={[-Math.PI / 2 - 0.32, 0, 0]}>
            <planeGeometry args={[0.92, 0.56]} />
            <meshBasicMaterial map={bookTex} />
          </mesh>
        </group>

        {/* Springing Tiger & Azad Hind Flag Display */}
        <group position={[22.3, 0, 14.3]}>
          {/* Backdrop monolith */}
          <mesh position={[0.45, 1.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.18, 3.0, 2.2]} />
            <meshStandardMaterial color="#1f1e1c" roughness={0.8} />
          </mesh>
          {/* Flagpole + Azad Hind tricolour */}
          <mesh position={[-0.1, 1.65, -0.4]}>
            <cylinderGeometry args={[0.025, 0.032, 3.3, 12]} />
            <meshStandardMaterial color="#9e824c" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0.18, 2.25, 0.25]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.65, 1.1]} />
            <meshStandardMaterial map={flagTex} roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          {/* Brass Springing Tiger medallion plinth */}
          <mesh position={[-0.35, 0.52, 0.45]} castShadow>
            <boxGeometry args={[0.56, 1.04, 0.56]} />
            <meshStandardMaterial color="#2c2823" roughness={0.7} />
          </mesh>
          <mesh position={[-0.35, 1.18, 0.45]} rotation={[0, -Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.06, 24]} />
            <meshStandardMaterial color="#b38c43" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* =================================================================
          Z2: FAR RIGHT WING — PORTRAIT GALLERY (x≈18–24, z≈5.5–13.5)
         ================================================================= */}
      <group>
        {/* Partition wall between Z2 and Z3/lobby corridor with openings */}
        <mesh position={[18.2, H / 2, 11.4]} castShadow receiveShadow>
          <boxGeometry args={[0.2, H, 2.6]} />
          <meshStandardMaterial map={wallTex} roughness={0.9} />
        </mesh>

        {/* Framed archival portraits along East wall (x=23.82) */}
        {portraits.map((tex, idx) => (
          <group key={idx} position={[23.82, 1.82, 6.6 + idx * 1.48]}>
            <mesh rotation={[0, -Math.PI / 2, 0]} castShadow>
              <boxGeometry args={[1.08, 1.42, 0.05]} />
              <meshStandardMaterial color="#1a1917" roughness={0.6} />
            </mesh>
            <mesh position={[-0.03, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.96, 1.28]} />
              <meshStandardMaterial map={tex} roughness={0.82} />
            </mesh>
          </group>
        ))}

        {/* Two gallery plates on the Z2 partition wall facing East */}
        {portraits.slice(0, 2).map((tex, idx) => (
          <group key={`p-${idx}`} position={[18.33, 1.82, 10.7 + idx * 1.45]}>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <boxGeometry args={[1.02, 1.36, 0.04]} />
              <meshStandardMaterial color="#1a1917" roughness={0.6} />
            </mesh>
            <mesh position={[0.028, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[0.9, 1.22]} />
              <meshStandardMaterial map={tex} roughness={0.82} />
            </mesh>
          </group>
        ))}
      </group>

      {/* =================================================================
          Z3: GENTLER 200° CURVED SHORT-THROW LIVE PROJECTION WALL & BENCH
         ================================================================= */}
      <group position={[13.5, 0, 8.5]}>
        {/* Outer matte dark architectural shell (200° gentler curve facing East for short-throw projection) */}
        <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
          <cylinderGeometry
            args={[3.04, 3.04, 3.7, 56, 1, true, (3 * Math.PI) / 2 - (100 * Math.PI) / 180, (200 * Math.PI) / 180]}
          />
          <meshStandardMaterial color="#2b2824" roughness={0.92} side={THREE.FrontSide} />
        </mesh>
        {/* Inner LIVE animated projected video wall */}
        <mesh position={[0, 1.85, 0]}>
          <cylinderGeometry
            args={[2.95, 2.95, 3.4, 56, 1, true, (3 * Math.PI) / 2 - (100 * Math.PI) / 180, (200 * Math.PI) / 180]}
          />
          <meshStandardMaterial
            map={curved1944Tex}
            emissive="#EDEAE1"
            emissiveMap={curved1944Tex}
            emissiveIntensity={0.62}
            roughness={0.85}
            side={THREE.BackSide}
          />
        </mesh>
        {/* Twin Ceiling-Mounted Short-Throw Projectors + soft translucent light cones */}
        {[-0.95, 0.95].map((pz, idx) => (
          <group key={idx} position={[0.5, 3.72, pz]}>
            <mesh>
              <boxGeometry args={[0.38, 0.16, 0.28]} />
              <meshStandardMaterial color="#181715" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[-1.05, -0.75, 0]} rotation={[0, 0, 0.72]}>
              <coneGeometry args={[1.15, 2.55, 24, 1, true]} />
              <meshBasicMaterial
                color="#fff3d6"
                transparent
                opacity={0.05}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}
        {/* Subtle dark circular carpet disc inside the curved projection bay */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
          <circleGeometry args={[2.96, 48]} />
          <meshStandardMaterial color="#2c2924" roughness={0.95} />
        </mesh>
        {/* Timber viewing bench positioned comfortably inside South-center */}
        <group position={[0.05, 0, 1.15]}>
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.9, 0.09, 0.56]} />
            <meshStandardMaterial color="#6e5339" roughness={0.68} />
          </mesh>
          <mesh position={[-0.75, 0.21, 0]}>
            <boxGeometry args={[0.12, 0.42, 0.48]} />
            <meshStandardMaterial color="#1f1e1c" roughness={0.6} />
          </mesh>
          <mesh position={[0.75, 0.21, 0]}>
            <boxGeometry args={[0.12, 0.42, 0.48]} />
            <meshStandardMaterial color="#1f1e1c" roughness={0.6} />
          </mesh>
        </group>
      </group>

      {/* =================================================================
          Z4: TOP-CENTER CORRIDOR — TIMELINE DISPLAY CASES (x≈7.2–18, z≈0–5.5)
         ================================================================= */}
      <group>
        {timelines.map((tex, idx) => {
          const x = 8.9 + idx * 2.55;
          return (
            <group key={idx} position={[x, 0, 1.0]}>
              {/* Angled archival wall-mount timeline panel */}
              <mesh position={[0, 1.9, -0.78]} castShadow>
                <boxGeometry args={[2.05, 1.28, 0.06]} />
                <meshStandardMaterial color="#1a1917" roughness={0.6} />
              </mesh>
              <mesh position={[0, 1.9, -0.74]}>
                <planeGeometry args={[1.92, 1.18]} />
                <meshStandardMaterial map={tex} roughness={0.85} />
              </mesh>
              {/* Companion low glass display case */}
              <GlassVitrine position={[0, 0, 0.15]} size={[1.7, 0.52, 0.72]} artifactColor="#7d6442" />
            </group>
          );
        })}
      </group>

      {/* =================================================================
          Z5: TOP-LEFT & LEFT WING — VITRINES + CEILING-HUNG OVERHEAD EXHIBITS
         ================================================================= */}
      <group>
        {/* Horizontal table vitrines */}
        <GlassVitrine position={[2.2, 0, 1.3]} size={[2.2, 0.5, 0.9]} artifactColor="#9c7a49" />
        <GlassVitrine position={[5.2, 0, 1.3]} size={[1.8, 0.5, 0.9]} artifactColor="#5e6858" />
        {/* Vertical tall vitrines along West wall */}
        <GlassVitrine position={[0.95, 0, 3.8]} size={[0.85, 1.45, 1.1]} artifactColor="#856948" vertical />
        <GlassVitrine position={[0.95, 0, 6.2]} size={[0.85, 1.45, 1.1]} artifactColor="#4e5948" vertical />
        <GlassVitrine position={[0.95, 0, 8.4]} size={[0.85, 1.45, 1.1]} artifactColor="#967445" vertical />

        {/* CEILING-HUNG OVERHEAD EXHIBITS (clearly above eye level, y=2.85–3.45m) */}
        <group ref={overheadBannerRef} position={[3.2, 3.25, 5.4]}>
          {/* Steel suspension cables up to ceiling datum (y=4.2) */}
          <mesh position={[-1.0, 0.65, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.7, 8]} />
            <meshStandardMaterial color="#1a1917" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[1.0, 0.65, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.7, 8]} />
            <meshStandardMaterial color="#1a1917" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* Suspended horizontal timber bar + Azad Hind campaign banner */}
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[2.2, 0.06, 0.06]} />
            <meshStandardMaterial color="#1f1e1c" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.32, 0]} castShadow>
            <planeGeometry args={[2.0, 1.18]} />
            <meshStandardMaterial map={flagTex} roughness={0.82} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* Second ceiling-hung archival tactical map lightbox */}
        <group position={[3.9, 3.15, 7.6]} rotation={[0.25, Math.PI / 5, 0]}>
          <mesh position={[-0.75, 0.55, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 1.1, 8]} />
            <meshStandardMaterial color="#1a1917" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0.75, 0.55, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 1.1, 8]} />
            <meshStandardMaterial color="#1a1917" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[1.75, 0.08, 1.15]} />
            <meshStandardMaterial color="#1d1c1a" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.045, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.6, 1.0]} />
            <meshStandardMaterial
              map={timelines[1]}
              emissive="#EDEAE1"
              emissiveMap={timelines[1]}
              emissiveIntensity={0.28}
            />
          </mesh>
        </group>

        {/* Third overhead suspended bronze wing / frame accent */}
        <group position={[2.8, 3.35, 3.2]} rotation={[0.12, -0.3, 0]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.9, 8]} />
            <meshStandardMaterial color="#1a1917" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh>
            <boxGeometry args={[1.5, 0.05, 0.95]} />
            <meshStandardMaterial color="#23211e" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.38, 0.82]} />
            <meshStandardMaterial
              map={timelines[0]}
              emissive="#EDEAE1"
              emissiveMap={timelines[0]}
              emissiveIntensity={0.24}
            />
          </mesh>
        </group>
      </group>

      {/* =================================================================
          Z6: CENTER-LEFT — GLOWING TRANSLUCENT BLUE GLASS SPECIAL DISPLAY
         ================================================================= */}
      <group position={[7.4, 0, 8.2]}>
        {/* Dark architectural floor zone pad */}
        <mesh position={[0, 0.015, 0]} receiveShadow>
          <boxGeometry args={[3.4, 0.03, 3.4]} />
          <meshStandardMaterial color="#141922" roughness={0.75} />
        </mesh>
        {/* Central dark stone pedestal */}
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.88, 1.12, 0.88]} />
          <meshStandardMaterial color="#161b24" roughness={0.55} metalness={0.2} />
        </mesh>
        {/* Glowing blue halo ring atop pedestal */}
        <mesh position={[0, 1.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.24, 0.42, 32]} />
          <meshBasicMaterial color="#5aa6ff" />
        </mesh>
        {/* Floating brass ceremonial relic */}
        <mesh ref={relicRef} position={[0, 1.48, 0]} castShadow>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color="#d2ad62"
            emissive="#2558a8"
            emissiveIntensity={0.35}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        {/* Glowing translucent Blue Glass enclosure vitrine */}
        <mesh position={[0, 1.62, 0]}>
          <boxGeometry args={[1.65, 2.05, 1.65]} />
          <meshPhysicalMaterial
            color="#2f7de1"
            emissive="#1e5cb8"
            emissiveIntensity={0.42}
            transparent
            opacity={0.32}
            roughness={0.08}
            metalness={0.15}
            depthWrite={false}
          />
        </mesh>
        {/* Crisp top cap frame */}
        <mesh position={[0, 2.66, 0]}>
          <boxGeometry args={[1.72, 0.06, 1.72]} />
          <meshStandardMaterial color="#0f1726" roughness={0.4} metalness={0.6} />
        </mesh>
        {/* Crisp bottom collar frame */}
        <mesh position={[0, 0.59, 0]}>
          <boxGeometry args={[1.72, 0.04, 1.72]} />
          <meshStandardMaterial color="#3c7bd9" emissive="#2563c2" emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* =================================================================
          Z7: BOTTOM-LEFT — 36-SEAT FREEDOM THEATRE & FAR-LEFT EXIT
         ================================================================= */}
      <group>
        {/* Acoustic dark theatre partition separating Z7 from center lobby */}
        <mesh position={[7.45, H / 2, 14.3]} receiveShadow>
          <boxGeometry args={[0.18, H, 3.6]} />
          <meshStandardMaterial color="#1f1e1c" roughness={0.9} />
        </mesh>
        {/* Dark matte auditorium carpet floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.7, 0.015, 13.2]} receiveShadow>
          <planeGeometry args={[7.3, 5.8]} />
          <meshStandardMaterial color="#171614" roughness={0.95} />
        </mesh>

        {/* Dark projection screen on far left West wall (x=0.24) */}
        <mesh position={[0.24, 1.92, 12.9]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.4, 2.35]} />
          <meshStandardMaterial
            map={theatreTex}
            emissive="#EDEAE1"
            emissiveMap={theatreTex}
            emissiveIntensity={0.22}
            roughness={0.9}
          />
        </mesh>
        {/* Screen acoustic surround border */}
        <mesh position={[0.2, 1.92, 12.9]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[4.6, 2.52, 0.05]} />
          <meshStandardMaterial color="#0A0A09" roughness={0.8} />
        </mesh>

        {/* 36 Auditorium Seats (6 rows × 6 seats facing -X toward screen) */}
        {seatPositions.map(([sx, sy, sz], i) => (
          <group key={i} position={[sx, sy, sz]}>
            {/* Seat base cushion */}
            <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.42, 0.08, 0.44]} />
              <meshStandardMaterial color="#3c3329" roughness={0.8} />
            </mesh>
            {/* Seat backrest facing screen (-X) */}
            <mesh position={[0.18, 0.72, 0]} castShadow>
              <boxGeometry args={[0.07, 0.56, 0.44]} />
              <meshStandardMaterial color="#2b241d" roughness={0.82} />
            </mesh>
            {/* Minimal leg frame */}
            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[0.3, 0.4, 0.06]} />
              <meshStandardMaterial color="#141413" metalness={0.5} roughness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Far-Left Exit Door (x=0.14, z=15.55) */}
        <group position={[0.14, 0, 15.55]}>
          <mesh position={[0, 1.15, 0]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[1.05, 2.3, 0.06]} />
            <meshStandardMaterial color="#242320" roughness={0.6} />
          </mesh>
          {/* Minimal archival exit light plate above door */}
          <mesh position={[0.04, 2.52, 0]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[0.62, 0.18, 0.04]} />
            <meshStandardMaterial color="#edeae1" emissive="#edeae1" emissiveIntensity={0.65} />
          </mesh>
        </group>
      </group>

      {/* =================================================================
          OHS / HEALTH & SAFETY: ILLUMINATED FIRE EXITS, FLOOR STRIPS & EXTINGUISHERS
         ================================================================= */}
      <group>
        {/* Glowing green ISO FIRE EXIT signs above Z1 Entrance & Z7 Far-Left Exit */}
        {FIRE_EXITS.map((exit) => (
          <group key={exit.id} position={[exit.x, 2.95, exit.z]} rotation={[0, exit.rotationY, 0]}>
            <mesh>
              <boxGeometry args={[1.05, 0.34, 0.08]} />
              <meshStandardMaterial color="#0f2918" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <planeGeometry args={[0.98, 0.29]} />
              <meshStandardMaterial
                map={fireExitTex}
                emissive="#22c55e"
                emissiveMap={fireExitTex}
                emissiveIntensity={1.25}
              />
            </mesh>
            <pointLight position={[0, -0.2, 0.4]} intensity={2.2} distance={4.5} color="#4ade80" />
          </group>
        ))}

        {/* Illuminated green emergency escape floor strips + directional arrows */}
        {escapeTubeGeos.map((geo, i) => (
          <mesh key={i} geometry={geo}>
            <meshStandardMaterial
              color="#22c55e"
              emissive="#16a34a"
              emissiveIntensity={0.95}
              transparent
              opacity={0.85}
            />
          </mesh>
        ))}
        {escapeArrows.map((arrow, i) => (
          <mesh key={`esc-arr-${i}`} position={arrow.pos} quaternion={arrow.quat}>
            <coneGeometry args={[0.14, 0.36, 8]} />
            <meshStandardMaterial
              color="#4ade80"
              emissive="#22c55e"
              emissiveIntensity={1.45}
            />
          </mesh>
        ))}

        {/* Wall-mounted red Fire Extinguishers */}
        {FIRE_EXTINGUISHERS.map((ext) => (
          <group key={ext.id} position={[ext.x, 0.65, ext.z]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.095, 0.095, 0.56, 14]} />
              <meshStandardMaterial color="#b91c1c" roughness={0.38} metalness={0.3} />
            </mesh>
            <mesh position={[0, 0.32, 0]}>
              <cylinderGeometry args={[0.045, 0.055, 0.1, 10]} />
              <meshStandardMaterial color="#1a1917" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.72, 0]}>
              <boxGeometry args={[0.24, 0.18, 0.03]} />
              <meshStandardMaterial color="#dc2626" emissive="#991b1b" emissiveIntensity={0.35} />
            </mesh>
          </group>
        ))}
      </group>

      {/* =================================================================
          CLICKABLE ILLUMINATED ARTIFACT HOTSPOTS (Every poster, relic, screen & overhead!)
         ================================================================= */}
      {onSelectArtifact &&
        INTERACTIVE_ARTIFACTS.map((art) => (
          <InteractiveHotspot
            key={art.id}
            artifact={art}
            onSelect={onSelectArtifact}
          />
        ))}

      {/* =================================================================
          360° ZONE CHECKPOINT FLOOR DISCS (Click any disc to jump & rotate 360°)
         ================================================================= */}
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
            <ringGeometry args={[0.28, 0.42, 28]} />
            <meshBasicMaterial
              color={ZONE_COLORS[zone.id]}
              transparent
              opacity={0.72}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
    </group>
  );
}
