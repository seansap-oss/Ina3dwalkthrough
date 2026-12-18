import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ArrowLeft, Box, Play, X } from 'lucide-react';
import * as THREE from 'three';
import {
  getRailWaypoints,
  getZoneAtProgress,
  GUIDED_RAIL_POINTS,
  type ExhibitItem,
  type ZoneManifest,
} from '../data/museumManifest';
import { MuseumInterior3D } from '../three/MuseumInterior3D';
import { IsometricFloorPlan3D } from '../components/IsometricFloorPlan3D';
import { useMuseumStore, type MuseumLanguage } from '../store/useMuseumStore';

type WaypointWithZone = ExhibitItem & { zone: ZoneManifest; railT: number };

const WALK_SPEED_MPS = 1.2; // ~1.2 m/s along the rail
const WAYPOINT_SLOW_RADIUS = 0.036;
const WAYPOINT_PROMPT_RADIUS = 0.032;

function GuidedRailCamera({
  isWalkingRef,
  yawOffsetRef,
  pitchOffsetRef,
  slowFactorRef,
  progressRef,
  onProgressSample,
}: {
  isWalkingRef: React.MutableRefObject<boolean>;
  yawOffsetRef: React.MutableRefObject<number>;
  pitchOffsetRef: React.MutableRefObject<number>;
  slowFactorRef: React.MutableRefObject<number>;
  progressRef: React.MutableRefObject<number>;
  onProgressSample: (t: number) => void;
}) {
  const { camera } = useThree();

  const { curve, curveLength } = useMemo(() => {
    const pts = GUIDED_RAIL_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.45);
    return { curve: c, curveLength: c.getLength() };
  }, []);

  const posVec = useMemo(() => new THREE.Vector3(), []);
  const tanVec = useMemo(() => new THREE.Vector3(), []);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);
  const lastReportRef = useRef(0);
  const smoothYawRef = useRef(0);
  const smoothPitchRef = useRef(0);

  // Set initial camera placement cleanly on mount
  useEffect(() => {
    const t = progressRef.current;
    curve.getPointAt(t, posVec);
    curve.getTangentAt(t, tanVec);
    camera.position.copy(posVec);
    const baseYaw = Math.atan2(-tanVec.x, -tanVec.z);
    euler.set(0, baseYaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);
  }, [camera, curve, euler, posVec, progressRef, tanVec]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);

    if (isWalkingRef.current) {
      const speedT = (WALK_SPEED_MPS * slowFactorRef.current) / curveLength;
      progressRef.current = Math.min(1, progressRef.current + speedT * dt);
    }

    const t = Math.min(1, Math.max(0, progressRef.current));
    curve.getPointAt(t, posVec);
    curve.getTangentAt(t, tanVec);

    // Subtle organic breathing height only while walking
    const headBob = isWalkingRef.current ? Math.sin(clock.getElapsedTime() * 5.2) * 0.012 : 0;
    camera.position.set(posVec.x, posVec.y + headBob, posVec.z);

    // Damped mouse/touch look-around without leaving the rail
    smoothYawRef.current = THREE.MathUtils.lerp(smoothYawRef.current, yawOffsetRef.current, 0.14);
    smoothPitchRef.current = THREE.MathUtils.lerp(
      smoothPitchRef.current,
      pitchOffsetRef.current,
      0.14
    );

    const baseYaw = Math.atan2(-tanVec.x, -tanVec.z);
    euler.set(smoothPitchRef.current, baseYaw + smoothYawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);

    // Throttled React state sync (~15 Hz) for HUD & 3D minimap marker
    if (Math.abs(t - lastReportRef.current) > 0.0018) {
      lastReportRef.current = t;
      onProgressSample(t);
    }
  });

  return null;
}

function RotatingArtifactMesh({ kind }: { kind: ExhibitItem['artifactKind'] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.65;
    }
  });

  return (
    <group ref={ref}>
      {kind === 'book' ? (
        <mesh castShadow>
          <boxGeometry args={[1.6, 0.16, 1.15]} />
          <meshStandardMaterial color="#5d422c" roughness={0.6} />
        </mesh>
      ) : kind === 'hologram' ? (
        <mesh>
          <octahedronGeometry args={[0.9, 0]} />
          <meshStandardMaterial
            color="#d2ad62"
            emissive="#2563c2"
            emissiveIntensity={0.6}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
      ) : kind === 'flag' ? (
        <mesh>
          <boxGeometry args={[1.9, 1.25, 0.08]} />
          <meshStandardMaterial color="#c46c2b" roughness={0.7} />
        </mesh>
      ) : (
        <mesh>
          <cylinderGeometry args={[0.75, 0.75, 0.18, 32]} />
          <meshStandardMaterial color="#b38c43" metalness={0.82} roughness={0.24} />
        </mesh>
      )}
    </group>
  );
}

const LANGS: { code: MuseumLanguage; label: string }[] = [
  { code: 'EN', label: 'EN' },
  { code: 'MEI', label: 'ꯃꯩꯇꯩꯂꯣꯟ' },
  { code: 'HI', label: 'हिं' },
];

export function WalkthroughPage() {
  const language = useMuseumStore((s) => s.language);
  const setLanguage = useMuseumStore((s) => s.setLanguage);
  const activeZone = useMuseumStore((s) => s.activeZone);
  const setActiveZone = useMuseumStore((s) => s.setActiveZone);
  const walkthroughProgress = useMuseumStore((s) => s.walkthroughProgress);
  const setWalkthroughProgress = useMuseumStore((s) => s.setWalkthroughProgress);

  const waypoints = useMemo(() => getRailWaypoints(), []);

  const isWalkingRef = useRef(false);
  const progressRef = useRef(walkthroughProgress);
  const yawOffsetRef = useRef(0);
  const pitchOffsetRef = useRef(0);
  const slowFactorRef = useRef(1);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const [isWalkingUI, setIsWalkingUI] = useState(false);
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const [nearbyWaypoint, setNearbyWaypoint] = useState<WaypointWithZone | null>(null);
  const [filmModal, setFilmModal] = useState<WaypointWithZone | null>(null);
  const [inspectModal, setInspectModal] = useState<WaypointWithZone | null>(null);

  // Sync external teleport (e.g. clicking Z1–Z7 on the 3D minimap) into camera rail ref
  useEffect(() => {
    if (Math.abs(walkthroughProgress - progressRef.current) > 0.025) {
      progressRef.current = walkthroughProgress;
      yawOffsetRef.current = 0;
      pitchOffsetRef.current = 0;
      setDismissedId(null);
    }
  }, [walkthroughProgress]);

  const handleProgressSample = useCallback(
    (t: number) => {
      setWalkthroughProgress(t);
      const zone = getZoneAtProgress(t);
      setActiveZone(zone.id);

      // Find nearest waypoint for auto-slow & proximity card
      let closest: WaypointWithZone | null = null;
      let minDist = Infinity;
      for (const wp of waypoints) {
        const d = Math.abs(t - wp.railT);
        if (d < minDist) {
          minDist = d;
          closest = wp;
        }
      }

      if (closest && minDist <= WAYPOINT_SLOW_RADIUS && dismissedId !== closest.id) {
        slowFactorRef.current = 0.24; // smooth auto-slow near artifact
      } else {
        slowFactorRef.current = 1.0;
      }

      if (closest && minDist <= WAYPOINT_PROMPT_RADIUS && dismissedId !== closest.id) {
        setNearbyWaypoint(closest);
      } else if (!closest || minDist > WAYPOINT_SLOW_RADIUS + 0.01) {
        setNearbyWaypoint(null);
        if (dismissedId && closest && minDist > WAYPOINT_SLOW_RADIUS + 0.02) {
          setDismissedId(null);
        }
      }
    },
    [dismissedId, setActiveZone, setWalkthroughProgress, waypoints]
  );

  // Hold Spacebar to glide forward; R resets look direction; Escape closes overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!filmModal && !inspectModal) {
          isWalkingRef.current = true;
          setIsWalkingUI(true);
        }
      } else if (e.key === 'r' || e.key === 'R') {
        yawOffsetRef.current = 0;
        pitchOffsetRef.current = 0;
      } else if (e.key === 'Escape') {
        setFilmModal(null);
        setInspectModal(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        isWalkingRef.current = false;
        setIsWalkingUI(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [filmModal, inspectModal]);

  // Mouse drag / touch pan to look left, right, and UP at ceiling-hung exhibits
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    yawOffsetRef.current -= dx * 0.0045;
    // Generous upward pitch (+1.28 rad ≈ +73°) so visitors can inspect ceiling-hung artifacts
    pitchOffsetRef.current = Math.max(
      -0.78,
      Math.min(1.28, pitchOffsetRef.current - dy * 0.0042)
    );
  };
  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const startWalking = () => {
    isWalkingRef.current = true;
    setIsWalkingUI(true);
  };
  const stopWalking = () => {
    isWalkingRef.current = false;
    setIsWalkingUI(false);
  };

  const handleContinueWalking = () => {
    if (nearbyWaypoint) {
      setDismissedId(nearbyWaypoint.id);
    }
    setNearbyWaypoint(null);
    slowFactorRef.current = 1.0;
  };

  const currentZone = getZoneAtProgress(walkthroughProgress);

  return (
    <div className="fixed inset-0 bg-[#171614] text-[#EDEAE1] overflow-hidden select-none">
      {/* 3D Guided-Rail Walkthrough Viewport */}
      <div
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <Canvas shadows dpr={[1, 2]} camera={{ fov: 60, near: 0.1, far: 65 }}>
          <color attach="background" args={['#1c1a17']} />
          <fog attach="fog" args={['#1c1a17', 16, 36]} />
          <MuseumInterior3D />
          <GuidedRailCamera
            isWalkingRef={isWalkingRef}
            yawOffsetRef={yawOffsetRef}
            pitchOffsetRef={pitchOffsetRef}
            slowFactorRef={slowFactorRef}
            progressRef={progressRef}
            onProgressSample={handleProgressSample}
          />
        </Canvas>
      </div>

      {/* Minimal Floating Top Bar */}
      <header className="fixed top-0 left-0 right-0 z-30 px-5 md:px-8 pt-5 flex flex-wrap items-center justify-between gap-4 pointer-events-none">
        <div className="flex items-center gap-4 pointer-events-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-archival text-[11px] uppercase tracking-[0.14em] bg-[#EDEAE1] text-[#0A0A09] px-3 py-1.5 border border-[#0A0A09] hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Index</span>
          </Link>
          <span className="ina-logo-mark font-editorial text-lg font-semibold uppercase tracking-tight bg-[#EDEAE1]/95 px-2.5 py-1 border border-[#0A0A09]">
            INA MUSEUM
          </span>
        </div>

        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="bg-[#EDEAE1]/95 text-[#0A0A09] border border-[#0A0A09] px-3 py-1.5 font-archival text-[11px] uppercase tracking-[0.12em]">
            <span className="font-bold">{currentZone.code}</span> · {currentZone.name[language]}
            <span className="ml-2 opacity-60">{Math.round(walkthroughProgress * 100)}%</span>
          </div>

          <div className="hidden sm:flex border border-[#0A0A09] bg-[#EDEAE1]/95 text-[#0A0A09]">
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                className={`px-2 py-1.5 font-archival text-[10px] tracking-wider cursor-pointer ${
                  language === l.code
                    ? 'bg-[#0A0A09] text-[#EDEAE1]'
                    : 'hover:bg-[#DDD8CB]'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Auto-Slow Floating Proximity Prompt Card */}
      {nearbyWaypoint && !filmModal && !inspectModal && (
        <aside className="fixed left-5 md:left-8 bottom-24 z-30 w-[calc(100%-2.5rem)] max-w-md bg-[#EDEAE1]/95 text-[#0A0A09] border border-[#0A0A09] p-5">
          <div className="flex items-center justify-between gap-2 font-archival text-[10px] uppercase tracking-[0.14em] text-[#4A4944] mb-2">
            <span>
              {nearbyWaypoint.zone.code} · {nearbyWaypoint.catalogCode}
            </span>
            {nearbyWaypoint.media.isOverhead && (
              <span className="bg-[#0A0A09] text-[#EDEAE1] px-1.5 py-0.5">
                LOOK UP ↑ OVERHEAD
              </span>
            )}
          </div>
          <h2 className="font-editorial text-2xl font-normal leading-tight mb-1.5">
            {nearbyWaypoint.title[language]}
          </h2>
          <p className="font-ui text-xs leading-relaxed text-[#4A4944] mb-4">
            {nearbyWaypoint.description[language]}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                stopWalking();
                setFilmModal(nearbyWaypoint);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#0A0A09] font-archival text-[10px] uppercase tracking-[0.12em] hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current" />
              [ WATCH SHORT FILM ]
            </button>
            <button
              type="button"
              onClick={() => {
                stopWalking();
                setInspectModal(nearbyWaypoint);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#0A0A09] font-archival text-[10px] uppercase tracking-[0.12em] hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors cursor-pointer"
            >
              <Box className="w-3 h-3" />
              [ INSPECT 3D ARTIFACT ]
            </button>
            <button
              type="button"
              onClick={handleContinueWalking}
              className="px-3 py-2 bg-[#0A0A09] text-[#EDEAE1] font-archival text-[10px] uppercase tracking-[0.12em] hover:bg-[#22211e] transition-colors cursor-pointer"
            >
              [ CONTINUE WALKING → ]
            </button>
          </div>
        </aside>
      )}

      {/* Bottom-Left Walk Control & Look Hint */}
      <div className="fixed bottom-5 left-5 md:left-8 z-30 flex flex-col gap-2">
        <button
          type="button"
          onPointerDown={startWalking}
          onPointerUp={stopWalking}
          onPointerLeave={stopWalking}
          onPointerCancel={stopWalking}
          className={`px-5 py-3 border border-[#0A0A09] font-archival text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
            isWalkingUI
              ? 'bg-[#0A0A09] text-[#EDEAE1]'
              : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
          }`}
        >
          {isWalkingUI ? 'WALKING FORWARD...' : '[ HOLD TO WALK FORWARD → ]'}
        </button>
        <div className="font-archival text-[10px] uppercase tracking-[0.14em] text-[#EDEAE1]/80 drop-shadow">
          Hold Spacebar · Drag to look around &amp; up · R to reset gaze
        </div>
      </div>

      {/* Bottom-Right Reusable 3D Isometric Mini-Map (Click any zone to teleport) */}
      <div className="fixed bottom-5 right-5 z-30 w-[230px] h-[168px] sm:w-[270px] sm:h-[192px]">
        <IsometricFloorPlan3D
          variant="minimap"
          onTeleportZone={(zone) => {
            progressRef.current = zone.teleportT;
            yawOffsetRef.current = 0;
            pitchOffsetRef.current = 0;
            setDismissedId(null);
            setNearbyWaypoint(null);
          }}
        />
        <span className="sr-only">Active Zone: {activeZone}</span>
      </div>

      {/* Short Film Overlay Modal */}
      {filmModal && (
        <div
          className="fixed inset-0 z-50 bg-[#000000]/88 flex items-center justify-center p-6"
          onClick={() => setFilmModal(null)}
        >
          <div
            className="w-full max-w-2xl border border-[#EDEAE1]/40 bg-[#000000] text-[#EDEAE1] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="font-archival text-[11px] uppercase tracking-[0.14em] opacity-75">
                {filmModal.catalogCode} · Short Archival Film
              </div>
              <button
                type="button"
                onClick={() => setFilmModal(null)}
                className="p-1 border border-[#EDEAE1]/40 hover:bg-[#EDEAE1] hover:text-[#000000] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h3 className="font-editorial text-3xl font-normal mb-4">
              {filmModal.title[language]}
            </h3>
            <div className="aspect-video border border-[#EDEAE1]/25 bg-[#0a0a09] flex flex-col items-center justify-center p-6 text-center">
              {filmModal.media.videoUrl ? (
                <video
                  src={filmModal.media.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              ) : (
                <>
                  <Play className="w-10 h-10 mb-3 opacity-60" />
                  <div className="font-archival text-xs uppercase tracking-[0.16em]">
                    Archival Film Reel Slot
                  </div>
                  <div className="font-ui text-xs opacity-55 mt-1">
                    Assign videoUrl on {filmModal.id} in museumManifest.ts
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3D Artifact Inspector Modal */}
      {inspectModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0A0A09]/75 flex items-center justify-center p-6"
          onClick={() => setInspectModal(null)}
        >
          <div
            className="w-full max-w-xl bg-[#EDEAE1] text-[#0A0A09] border border-[#0A0A09] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="font-archival text-[11px] uppercase tracking-[0.14em] text-[#4A4944]">
                3D Artifact Study · {inspectModal.catalogCode}
              </div>
              <button
                type="button"
                onClick={() => setInspectModal(null)}
                className="p-1 border border-[#0A0A09] hover:bg-[#0A0A09] hover:text-[#EDEAE1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-[16/10] border border-[#0A0A09] bg-[#141413] mb-4">
              <Canvas camera={{ position: [0, 0.9, 3.2], fov: 42 }}>
                <ambientLight intensity={0.7} />
                <directionalLight position={[4, 6, 4]} intensity={1.2} />
                <RotatingArtifactMesh kind={inspectModal.artifactKind} />
              </Canvas>
            </div>
            <h3 className="font-editorial text-2xl font-normal mb-1.5">
              {inspectModal.title[language]}
            </h3>
            <p className="font-ui text-xs leading-relaxed text-[#4A4944]">
              {inspectModal.description[language]}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
