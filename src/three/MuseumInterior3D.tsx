import { CasePlate } from './CasePlate';
import { Html } from '@react-three/drei';
import type { Screening } from '../components/RoomFilm';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { MUSEUM_DIMENSIONS } from '../data/museumManifest';
import { ProjectionGallery } from './ProjectionGallery';
import {
  GalleryReflections,
  Lobby,
  Panel,
  Banner,
  Battens,
  DisplayCase,
  Inscription,
  Tiger,
} from './Exhibits';
import { ESCAPE_PATH_SEGMENTS, FIRE_EXITS, FIRE_EXTINGUISHERS } from '../data/safetyBriefing';
import {
  timeline,
  cabinet,
  INTERACTIVE_ARTIFACTS,
  ZONE_COLORS,
  type InteractiveArtifact,
} from '../data/interactiveArtifacts';
import { useMuseumStore, type ZoneId } from '../store/useMuseumStore';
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
        spotCount <= 1 ? 0 : -length * 0.4 + (i / (spotCount - 1)) * length * 0.8,
      ),
    [length, spotCount],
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
          <mesh position={[0, -0.076, 0]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.036, 12]} />
            <meshBasicMaterial color="#fff3dc" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Marker({
  artifact,
  onSelect,
  screen = false,
}: {
  artifact: InteractiveArtifact;
  onSelect: (a: InteractiveArtifact) => void;
  screen?: boolean;
}) {
  const pos: [number, number, number] = !screen
    ? artifact.position
    : artifact.zoneId === 3
      ? [12.08, 1.92, 7.74]
      : [0.31, 1.9, 11.78];
  const language = useMuseumStore((s) => s.language);
  const override = useMuseumStore((s) => s.artifactOverrides[artifact.id]?.title?.[language]);
  const label = override?.trim() || artifact.title[language];
  const anchor = useMemo(() => new THREE.Vector3(), []);
  const button = useRef<HTMLButtonElement>(null);
  useFrame(({ camera }) => {
    if (!button.current) return;
    const south = camera.position.z > 8.45;
    // An off-screen button must not scroll the canvas when tabbing between items.
    anchor.fromArray(pos).project(camera);
    const offscreen = Math.abs(anchor.x) > 1 || Math.abs(anchor.y) > 1 || Math.abs(anchor.z) > 1;
    const hidden =
      offscreen ||
      (artifact.id === 'art-z3-diorama' ? !south : artifact.id === 'art-z3-curved-wall' && south);
    const visibility = hidden ? 'hidden' : 'visible';
    if (button.current.style.visibility !== visibility)
      button.current.style.visibility = visibility;
  });
  return (
    <Html position={pos} center zIndexRange={[16, 10]} style={{ pointerEvents: 'none' }}>
      <button
        ref={button}
        className={screen ? 'spot film-spot' : 'spot'}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(artifact);
        }}
        aria-label={screen ? 'Play film in Zone ' + artifact.zoneId : label}
        title={screen ? 'Play film' : label}
        style={{ '--accent': ZONE_COLORS[artifact.zoneId] } as React.CSSProperties}
      >
        {screen ? <span>▶</span> : <i />}
      </button>
    </Html>
  );
}

function FloorChevrons() {
  const markers = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.15, 0.01);
    shape.lineTo(0, 0.15);
    shape.lineTo(0.15, 0.01);
    shape.lineTo(0.15, -0.07);
    shape.lineTo(0, 0.063);
    shape.lineTo(-0.15, -0.07);
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape);
    const poses: THREE.Matrix4[] = [];
    for (const path of ESCAPE_PATH_SEGMENTS) {
      for (let i = 1; i < path.length; i++) {
        const [x, z] = path[i - 1],
          dx = path[i][0] - x,
          dz = path[i][1] - z;
        const count = Math.ceil(Math.hypot(dx, dz) / 1.5);
        for (let j = 0; j < count; j++) {
          const u = (j + 0.5) / count;
          poses.push(
            new THREE.Matrix4()
              .makeRotationY(Math.atan2(-dx, -dz))
              .multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2))
              .setPosition(x + u * dx, 0.025, z + u * dz),
          );
        }
      }
    }
    return { geo, poses };
  }, []);
  return (
    <instancedMesh
      args={[markers.geo, undefined, markers.poses.length]}
      ref={(mesh) => {
        if (mesh) markers.poses.forEach((pose, i) => mesh.setMatrixAt(i, pose));
      }}
    >
      <meshBasicMaterial color="#68e399" transparent opacity={0.68} />
    </instancedMesh>
  );
}

export function MuseumInterior3D({
  screening,
  onScreen,
  onSelectArtifact,
  activeZone,
  paused,
  showSpots,
}: {
  screening: Screening | null;
  onScreen: (a: InteractiveArtifact) => void;
  onSelectArtifact?: (artifact: InteractiveArtifact) => void;
  activeZone: ZoneId;
  paused: boolean;
  showSpots: boolean;
}) {
  // Load our 4 bespoke Nano Banana generated archival murals
  const [tigerMuralTex, dioramaTex, flagHoistingTex, portraitTex] = useLoader(THREE.TextureLoader, [
    '/textures/tiger-mural.jpg',
    '/textures/diorama-battlefield.jpg',
    '/textures/moirang-flag-hoisting.jpg',
    '/textures/hero-portrait-sepia.jpg',
  ]);

  useMemo(() => {
    [tigerMuralTex, dioramaTex, flagHoistingTex, portraitTex].forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
    });
  }, [dioramaTex, flagHoistingTex, portraitTex, tigerMuralTex]);

  const prints = useMemo(
    () => [
      portraitTex,
      ...[flagHoistingTex, dioramaTex].map((src, i) => {
        const copy = src.clone();
        copy.repeat.x = 0.42;
        copy.offset.x = i ? 0.29 : 0.19;
        return copy;
      }),
    ],
    [portraitTex, flagHoistingTex, dioramaTex],
  );
  useEffect(
    () => () => {
      prints[1].dispose();
      prints[2].dispose();
    },
    [prints],
  );
  const floorTex = useMemo(() => createWarmWoodStoneFloorTexture(), []);
  const wallTex = useMemo(() => createPlasterWallTexture(), []);
  const flagTex = useMemo(() => createAzadHindFlagTexture(), []);
  const bookTex = useMemo(() => createBookSpreadTexture(), []);
  const theatreTex = useMemo(() => createTheatreScreenTexture(), []);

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

  useEffect(() => {
    return () => {
      floorTex.dispose();
      wallTex.dispose();
      flagTex.dispose();
      bookTex.dispose();
      theatreTex.dispose();

      fireExitTex.dispose();
    };
  }, [bookTex, fireExitTex, flagTex, floorTex, theatreTex, wallTex]);

  // Subtle animations
  const relicRef = useRef<THREE.Group>(null);
  const overheadRef = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  useFrame((_, dt) => {
    if (paused) return;
    const t = (elapsed.current += dt);
    if (relicRef.current) relicRef.current.rotation.y = -Math.PI / 2 + Math.sin(t * 0.39) * 0.39;
    if (overheadRef.current) overheadRef.current.rotation.z = Math.sin(t * 0.55) * 0.015;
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
      <GalleryReflections />
      <FloorChevrons />
      <hemisphereLight args={['#ffead6', '#9b897f', 0.38]} />
      <directionalLight position={[3, 7, 2]} intensity={0.52} color="#fff1df" />
      <pointLight position={[16.25, 3.17, 13.12]} intensity={8} distance={5.5} color="#ffe1b5" />
      <pointLight position={[22.08, 3.2, 9.6]} intensity={9} distance={6.2} color="#ffe7cd" />
      <pointLight position={[14.25, 3.08, 1.4]} intensity={6} distance={4.25} color="#ffd69f" />
      <pointLight position={[13.8, 1.9, 6.75]} intensity={4} distance={4.6} color="#b9dafa" />
      <pointLight position={[3.6, 3.25, 2.4]} intensity={10} distance={6} color="#ffe2bb" />
      <pointLight position={[5.1, 2.35, 6.8]} intensity={4} distance={5.6} color="#50cfff" />
      <pointLight position={[1.1, 2.3, 13.0]} intensity={4} distance={7} color="#b4cffe" />
      {/* Ground Floor & Ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[W / 2, 0, D / 2]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={floorTex} roughness={0.46} metalness={0.13} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[W / 2, H, D / 2]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#343131" roughness={0.95} />
      </mesh>

      {/* Ceiling Track Lights */}
      <TrackLightBar position={[16.8, H - 0.08, 13.5]} length={6.2} spotCount={4} />
      <TrackLightBar
        position={[21.4, H - 0.08, 9.2]}
        length={6.2}
        rotationY={Math.PI / 2}
        spotCount={4}
      />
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
        {/* Crimson Interactive Book Wall & Podium */}
        <group position={[14.3, 0, 11.9]}>
          <mesh position={[0, 1.68, -0.35]} castShadow>
            <boxGeometry args={[2.2, 3.36, 0.18]} />
            <meshStandardMaterial color="#7A1D1D" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.5, 0.18]} castShadow>
            <boxGeometry args={[1.0, 1.0, 0.68]} />
            <meshStandardMaterial color="#2a241f" roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.105, 0.2]} rotation={[-Math.PI / 2 + 0.34, 0, 0]}>
            <planeGeometry args={[0.92, 0.56]} />
            <meshBasicMaterial map={bookTex} />
          </mesh>
          {/* Azad Hind Tricolour Flag above Interactive Book */}
          <mesh position={[-0.75, 1.57, 0.12]}>
            <cylinderGeometry args={[0.022, 0.028, 3.14, 16]} />
            <meshStandardMaterial color="#9e824c" metalness={0.75} roughness={0.25} />
          </mesh>
          <Banner map={flagTex} paused={paused} />
        </group>
        <Lobby />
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
        <group position={[23.82, 1.88, 9.6]} rotation-y={-Math.PI / 2}>
          <Battens position={[0, 0, 0]} width={6.86} height={3.76} />
          <Inscription
            position={[0, 1.28, 0.075]}
            title="Heroes of the campaign"
            note="M O I R A N G   /   1 9 4 4"
            width={2.85}
            ratio={5}
          />
        </group>
        {[7.6, 9.6, 11.6].map((z, idx) => (
          <group key={idx} position={[23.71, 1.88, z]}>
            <mesh rotation={[0, -Math.PI / 2, 0]} castShadow>
              <boxGeometry args={[1.18, 1.56, 0.06]} />
              <meshStandardMaterial color="#1c1b19" roughness={0.6} />
            </mesh>
            <mesh position={[-0.036, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[1.06, 1.42]} />
              <meshStandardMaterial map={prints[idx]} roughness={0.78} />
            </mesh>
            <group rotation-y={-Math.PI / 2}>
              <Inscription
                position={[0, -1.02, 0.06]}
                title={['Netaji', 'Shaukat Ali Malik', 'Manipuri patriots'][idx]}
                note="ILLUSTRATION    /    1944"
                width={1.16}
                dark={false}
              />
            </group>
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
          Z3: Inside projection panorama and south diorama
         ================================================================= */}
      <group>
        <ProjectionGallery
          screening={screening?.zone === 3 ? screening : null}
          hills={dioramaTex}
          flag={flagHoistingTex}
          paused={paused}
        />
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
        <mesh position={[11.78, 2.02, 0.36]}>
          <planeGeometry args={[0.62, 1.18]} />
          <CasePlate id="wall" />
        </mesh>
        {/* Nano Banana April 1944 Flag Hoisting Mural */}
        <mesh position={[14.1, 2.02, 0.36]}>
          <planeGeometry args={[3.9, 2.15]} />
          <meshStandardMaterial map={flagHoistingTex} roughness={0.78} />
        </mesh>
        <Inscription
          position={[14.1, 3.43, 0.37]}
          width={2.62}
          ratio={6}
          title="14 April 1944"
          note="M O I R A N G   /   M A N I P U R"
        />
        <DisplayCase x={14.1} width={3.76} y={0.96} items={timeline} />
        <mesh position={[14.1, 0.48, 1.65]} castShadow>
          <boxGeometry args={[3.8, 0.96, 0.88]} />
          <meshStandardMaterial color="#41352d" roughness={0.58} />
        </mesh>
        <mesh position={[14.1, 1.18, 1.65]}>
          <boxGeometry args={[3.72, 0.45, 0.8]} />
          <meshPhysicalMaterial
            color="#eef5f7"
            transparent
            opacity={0.15}
            depthWrite={false}
            roughness={0.1}
          />
        </mesh>
      </group>

      {/* =================================================================
          Z5: NORTH MULTI-CASE SHOWCASE, 3 WEST CASES & OVERHEAD BANNERS
         ================================================================= */}
      <group>
        <Battens position={[3.6, 1.88, 0.25]} width={6.5} height={3.76} />
        <Inscription
          position={[3.6, 2.68, 0.31]}
          width={3.23}
          title="The field archive"
          note="D O C U M E N T S    /    M O I R A N G"
        />
        <DisplayCase x={3.6} width={5.76} y={1.16} items={cabinet} />
        <mesh position={[3.6, 0.58, 1.65]} castShadow>
          <boxGeometry args={[5.8, 1.16, 0.92]} />
          <meshStandardMaterial color="#41352d" roughness={0.62} />
        </mesh>
        <mesh position={[3.6, 1.38, 1.65]}>
          <boxGeometry args={[5.72, 0.48, 0.84]} />
          <meshPhysicalMaterial
            color="#eef5f7"
            transparent
            opacity={0.14}
            depthWrite={false}
            roughness={0.1}
          />
        </mesh>
        {[3.8, 6.2, 8.4].map((z, i) => (
          <group key={i} position={[0.92, 0, z]}>
            <Panel position={[0, 0.14, 0]} size={[0.34, 0.5, 0.36]} />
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
        <group ref={relicRef} position={[0, 1.49, 0]} rotation-y={-Math.PI / 2}>
          <Tiger />
        </group>
        <Panel position={[0, 1.065, 0]} size={[0.7, 0.13, 1.95]} color="#302c26" />
        {[-1, 1].map((i) => (
          <group key={i}>
            <Panel position={[0, 1.25, 2.23 * i]} size={[2.06, 2.52, 0.064]} color="#142b35" />
            <Panel position={[0, 1.27, 1.52 * i]} size={[0.43, 0.53, 0.43]} color="#172733" />
            <mesh position={[0, 1.548, 1.52 * i]}>
              <cylinderGeometry args={[0.21, 0.21, 0.035, 36]} />
              <meshStandardMaterial color="#c29042" metalness={0.66} />
            </mesh>
          </group>
        ))}
        <Panel position={[0.99, 1.46, 0]} size={[0.055, 2.23, 4.5]} color="#0c2236" />
        <group rotation-y={-Math.PI / 2}>
          <Inscription
            position={[0, 2.14, -0.94]}
            title="The Springing Tiger"
            note="A Z A D   H I N D"
            width={1.68}
            ratio={5}
          />
        </group>
        <Panel position={[0, 2.59, 0]} size={[2.09, 0.085, 4.53]} color="#182833" />
        <Panel position={[0, 0.21, 0]} size={[2.09, 0.39, 4.53]} color="#182833" />
        <mesh position={[0, 2.53, 0]}>
          <boxGeometry args={[2.05, 0.026, 4.52]} />
          <meshBasicMaterial color="#90e3ff" />
        </mesh>
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[2.05, 2.2, 4.5]} />
          <meshPhysicalMaterial
            color="#1F8A9C"
            emissive="#0ea5e9"
            emissiveIntensity={0.38}
            transparent
            opacity={0.16}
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
        <Panel position={[3.54, 2.05, 16]} size={[6.94, 4.1, 0.1]} color="#201c21" />
        <Panel position={[0.16, 2.05, 12.92]} size={[0.07, 4.1, 6.26]} color="#211d1d" />
        <mesh position={[7.2, H / 2, 13.4]} receiveShadow>
          <boxGeometry args={[0.18, H, 5.6]} />
          <meshStandardMaterial color="#252c36" roughness={0.9} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.6, 0.015, 13.2]} receiveShadow>
          <planeGeometry args={[7.1, 5.8]} />
          <meshStandardMaterial color="#1b2029" roughness={0.95} />
        </mesh>
        {screening?.zone === 7 ? (
          <group position={[0.25, 1.92, 13]} rotation-y={Math.PI / 2}>
            <mesh>
              <planeGeometry args={[4.6, 2.4]} />
              <meshBasicMaterial color="#08090b" />
            </mesh>
            <mesh position-z={0.006}>
              <planeGeometry
                args={[
                  Math.min(4.6, 2.4 * screening.aspect),
                  Math.min(2.4, 4.6 / screening.aspect),
                ]}
              />
              <shaderMaterial
                uniforms={{ film: { value: screening.texture } }}
                vertexShader="varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
                fragmentShader="uniform sampler2D film;varying vec2 st;void main(){gl_FragColor=texture2D(film,st);}"
              />
            </mesh>
          </group>
        ) : (
          <mesh position={[0.24, 1.92, 13.0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[4.6, 2.4]} />
            <meshStandardMaterial
              map={theatreTex}
              emissive="#EDEAE1"
              emissiveMap={theatreTex}
              emissiveIntensity={0.85}
            />
          </mesh>
        )}
        <group rotation-y={Math.PI / 2} position={[0.18, 1.97, 13]}>
          <Battens position={[0, 0, 0]} width={5.85} height={3.94} />
        </group>
        {seatPositions.map(([sx, sy, sz], i) => (
          <group key={i} position={[sx, sy, sz]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <boxGeometry args={[0.42, 0.08, 0.44]} />
              <meshStandardMaterial color="#782b2d" roughness={0.78} />
            </mesh>
            <mesh position={[0.18, 0.72, 0]} castShadow>
              <boxGeometry args={[0.11, 0.65, 0.53]} />
              <meshStandardMaterial color="#592127" roughness={0.82} />
            </mesh>
          </group>
        ))}
      </group>

      {/* OHS Illuminated Exits & Fire Extinguishers */}
      {FIRE_EXITS.map((exit) => (
        <group
          key={exit.id}
          position={[Math.max(0.36, exit.x), exit.id === 'exit-av' ? 3.47 : 2.95, exit.z]}
          rotation={[0, exit.rotationY, 0]}
        >
          <mesh>
            <boxGeometry args={[1.05, 0.34, 0.08]} />
            <meshStandardMaterial color="#0f2918" />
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
      {showSpots &&
        onSelectArtifact &&
        INTERACTIVE_ARTIFACTS.filter(
          (a) => a.zoneId === activeZone || (activeZone === 4 && a.id === 'art-z2-tiger-mural'),
        ).map((art) => (
          <group key={art.id}>
            <Marker artifact={art} onSelect={onSelectArtifact} />
            {(art.id === 'art-z3-curved-wall' || art.id === 'art-z7-screen') && (
              <Marker artifact={art} screen onSelect={onScreen} />
            )}
          </group>
        ))}
    </group>
  );
}
