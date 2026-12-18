import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ArrowLeft, Box, Crosshair, Pause, Play, ShieldAlert, X } from 'lucide-react';
import * as THREE from 'three';
import {
  getRailWaypoints,
  getZoneAtProgress,
  GUIDED_RAIL_POINTS,
  MUSEUM_DIMENSIONS,
  MUSEUM_ZONES,
  type ExhibitItem,
  type ZoneManifest,
} from '../data/museumManifest';
import { MuseumInterior3D } from '../three/MuseumInterior3D';
import { IsometricFloorPlan3D } from '../components/IsometricFloorPlan3D';
import { SafetyBriefingModal } from '../components/SafetyBriefingModal';
import { ArtifactStoryModal } from '../components/ArtifactStoryModal';
import { ZONE_COLORS, type InteractiveArtifact } from '../data/interactiveArtifacts';
import { useMuseumStore, type MuseumLanguage, type ZoneId } from '../store/useMuseumStore';

type WaypointWithZone = ExhibitItem & { zone: ZoneManifest; railT: number };

const WALK_SPEED_MPS = 1.25;
const FPS_SPEED_MPS = 3.2;
const ZONE_PAUSE_SECONDS = 3.2;
const WAYPOINT_SLOW_RADIUS = 0.036;
const WAYPOINT_PROMPT_RADIUS = 0.032;

const ZONE_CENTERS_T = MUSEUM_ZONES.map((z) => ({
  id: z.id,
  t: z.teleportT,
}));

function WalkthroughCameraRig({
  mode,
  isWalkingRef,
  isAutoPlayingRef,
  pausedZonesRef,
  autoPauseTimerRef,
  yawOffsetRef,
  pitchOffsetRef,
  fpsYawRef,
  fpsPitchRef,
  fpsPosRef,
  fpsKeysRef,
  targetFovRef,
  slowFactorRef,
  progressRef,
  onProgressSample,
  onAutoPauseChange,
  onAutoComplete,
}: {
  mode: 'rail' | 'fps';
  isWalkingRef: React.MutableRefObject<boolean>;
  isAutoPlayingRef: React.MutableRefObject<boolean>;
  pausedZonesRef: React.MutableRefObject<Set<number>>;
  autoPauseTimerRef: React.MutableRefObject<number>;
  yawOffsetRef: React.MutableRefObject<number>;
  pitchOffsetRef: React.MutableRefObject<number>;
  fpsYawRef: React.MutableRefObject<number>;
  fpsPitchRef: React.MutableRefObject<number>;
  fpsPosRef: React.MutableRefObject<THREE.Vector3>;
  fpsKeysRef: React.MutableRefObject<Set<string>>;
  targetFovRef: React.MutableRefObject<number>;
  slowFactorRef: React.MutableRefObject<number>;
  progressRef: React.MutableRefObject<number>;
  onProgressSample: (t: number) => void;
  onAutoPauseChange: (paused: boolean) => void;
  onAutoComplete: () => void;
}) {
  const { camera } = useThree();

  const { curve, curveLength } = useMemo(() => {
    const pts = GUIDED_RAIL_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.45);
    return { curve: c, curveLength: c.getLength() };
  }, []);

  const posVec = useMemo(() => new THREE.Vector3(), []);
  const tanVec = useMemo(() => new THREE.Vector3(), []);
  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const moveVec = useMemo(() => new THREE.Vector3(), []);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);
  const lastReportRef = useRef(0);
  const smoothYawRef = useRef(0);
  const smoothPitchRef = useRef(0);
  const wasAutoPausedRef = useRef(false);

  // Sync camera position smoothly when entering rail/fps
  useEffect(() => {
    if (mode === 'rail') {
      const t = progressRef.current;
      curve.getPointAt(t, posVec);
      curve.getTangentAt(t, tanVec);
      camera.position.copy(posVec);
      const baseYaw = Math.atan2(-tanVec.x, -tanVec.z);
      euler.set(0, baseYaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);
    } else {
      camera.position.copy(fpsPosRef.current);
      euler.set(fpsPitchRef.current, fpsYawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);
    }
  }, [camera, curve, euler, fpsPitchRef, fpsPosRef, fpsYawRef, mode, posVec, progressRef, tanVec]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);

    // Smooth mouse-wheel / trackpad zoom (FOV 26° close-up ↔ 68° wide)
    if (camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.lerp(camera.fov, targetFovRef.current, 0.16);
      if (Math.abs(nextFov - camera.fov) > 0.02) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    if (mode === 'fps') {
      // True Call-of-Duty-style WASD + Arrow keys + Pointer Lock mouse look
      euler.set(fpsPitchRef.current, fpsYawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);

      forwardVec.set(0, 0, -1).applyEuler(new THREE.Euler(0, fpsYawRef.current, 0, 'YXZ')).normalize();
      rightVec.crossVectors(forwardVec, upVec).normalize();

      moveVec.set(0, 0, 0);
      const keys = fpsKeysRef.current;
      if (keys.has('KeyW') || keys.has('ArrowUp')) moveVec.add(forwardVec);
      if (keys.has('KeyS') || keys.has('ArrowDown')) moveVec.sub(forwardVec);
      if (keys.has('KeyD') || keys.has('ArrowRight')) moveVec.add(rightVec);
      if (keys.has('KeyA') || keys.has('ArrowLeft')) moveVec.sub(rightVec);

      if (moveVec.lengthSq() > 0) {
        moveVec.normalize().multiplyScalar(FPS_SPEED_MPS * dt);
        fpsPosRef.current.add(moveVec);
        // Clamp cleanly inside 24.0m × 16.2m museum walls
        fpsPosRef.current.x = THREE.MathUtils.clamp(
          fpsPosRef.current.x,
          0.55,
          MUSEUM_DIMENSIONS.widthMeters - 0.55
        );
        fpsPosRef.current.z = THREE.MathUtils.clamp(
          fpsPosRef.current.z,
          0.55,
          MUSEUM_DIMENSIONS.depthMeters - 0.55
        );
        fpsPosRef.current.y = 1.62 + Math.sin(clock.getElapsedTime() * 8.0) * 0.014;
      } else {
        fpsPosRef.current.y = THREE.MathUtils.lerp(fpsPosRef.current.y, 1.62, 0.15);
      }

      camera.position.copy(fpsPosRef.current);
      return;
    }

    // GUIDED RAIL & AUTO-PLAY TOUR MODE
    let isCurrentlyPausedAtZone = false;

    if (isAutoPlayingRef.current) {
      if (autoPauseTimerRef.current > 0) {
        autoPauseTimerRef.current = Math.max(0, autoPauseTimerRef.current - dt);
        isCurrentlyPausedAtZone = true;
      } else {
        // Check if we just arrived at an unvisited zone center
        const tNow = progressRef.current;
        for (const zc of ZONE_CENTERS_T) {
          if (!pausedZonesRef.current.has(zc.id) && Math.abs(tNow - zc.t) < 0.012) {
            pausedZonesRef.current.add(zc.id);
            autoPauseTimerRef.current = ZONE_PAUSE_SECONDS;
            isCurrentlyPausedAtZone = true;
            break;
          }
        }

        if (!isCurrentlyPausedAtZone) {
          const speedT = (WALK_SPEED_MPS * 1.15) / curveLength;
          progressRef.current = Math.min(1, progressRef.current + speedT * dt);
          if (progressRef.current >= 0.998) {
            onAutoComplete();
          }
        }
      }
    } else if (isWalkingRef.current) {
      const speedT = (WALK_SPEED_MPS * slowFactorRef.current) / curveLength;
      progressRef.current = Math.min(1, progressRef.current + speedT * dt);
    }

    if (isCurrentlyPausedAtZone !== wasAutoPausedRef.current) {
      wasAutoPausedRef.current = isCurrentlyPausedAtZone;
      onAutoPauseChange(isCurrentlyPausedAtZone);
    }

    const t = Math.min(1, Math.max(0, progressRef.current));
    curve.getPointAt(t, posVec);
    curve.getTangentAt(t, tanVec);

    const moving =
      (isWalkingRef.current || (isAutoPlayingRef.current && !isCurrentlyPausedAtZone));
    const headBob = moving ? Math.sin(clock.getElapsedTime() * 5.2) * 0.012 : 0;
    camera.position.set(posVec.x, posVec.y + headBob, posVec.z);

    // Keep FPS position synchronized in case user switches to FPS Roam
    fpsPosRef.current.set(posVec.x, 1.62, posVec.z);

    smoothYawRef.current = THREE.MathUtils.lerp(smoothYawRef.current, yawOffsetRef.current, 0.14);
    smoothPitchRef.current = THREE.MathUtils.lerp(
      smoothPitchRef.current,
      pitchOffsetRef.current,
      0.14
    );

    const baseYaw = Math.atan2(-tanVec.x, -tanVec.z);
    fpsYawRef.current = baseYaw + smoothYawRef.current;
    euler.set(smoothPitchRef.current, baseYaw + smoothYawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);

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
  { code: 'JA', label: '日本語' },
];

export function WalkthroughPage() {
  const language = useMuseumStore((s) => s.language);
  const setLanguage = useMuseumStore((s) => s.setLanguage);
  const activeZone = useMuseumStore((s) => s.activeZone);
  const setActiveZone = useMuseumStore((s) => s.setActiveZone);
  const walkthroughProgress = useMuseumStore((s) => s.walkthroughProgress);
  const setWalkthroughProgress = useMuseumStore((s) => s.setWalkthroughProgress);

  const waypoints = useMemo(() => getRailWaypoints(), []);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const isWalkingRef = useRef(false);
  const isAutoPlayingRef = useRef(false);
  const pausedZonesRef = useRef<Set<number>>(new Set());
  const autoPauseTimerRef = useRef(0);
  const progressRef = useRef(walkthroughProgress);
  const yawOffsetRef = useRef(0);
  const pitchOffsetRef = useRef(0);
  const fpsYawRef = useRef(0);
  const fpsPitchRef = useRef(0);
  const fpsPosRef = useRef(new THREE.Vector3(15.0, 1.62, 15.2));
  const fpsKeysRef = useRef<Set<string>>(new Set());
  const targetFovRef = useRef(60);
  const slowFactorRef = useRef(1);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const [mode, setMode] = useState<'rail' | 'fps'>('rail');
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [isWalkingUI, setIsWalkingUI] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isPausedAtZone, setIsPausedAtZone] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(true); // OHS safety briefing shown first!
  const [selectedArtifact, setSelectedArtifact] = useState<InteractiveArtifact | null>(null);
  const [zoomPct, setZoomPct] = useState(100);
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const [nearbyWaypoint, setNearbyWaypoint] = useState<WaypointWithZone | null>(null);
  const [filmModal, setFilmModal] = useState<WaypointWithZone | null>(null);
  const [inspectModal, setInspectModal] = useState<WaypointWithZone | null>(null);

  // Sync external teleport from 3D map into camera rail ref
  useEffect(() => {
    if (Math.abs(walkthroughProgress - progressRef.current) > 0.025) {
      progressRef.current = walkthroughProgress;
      yawOffsetRef.current = 0;
      pitchOffsetRef.current = 0;
      autoPauseTimerRef.current = 0;
      setIsPausedAtZone(false);
      setDismissedId(null);
    }
  }, [walkthroughProgress]);

  // Listen to Pointer Lock state changes for Call-of-Duty FPS mouse look
  useEffect(() => {
    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === viewportRef.current;
      setIsPointerLocked(locked);
      if (locked) {
        setMode('fps');
        isAutoPlayingRef.current = false;
        setIsAutoPlaying(false);
      }
    };
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== viewportRef.current) return;
      fpsYawRef.current -= e.movementX * 0.0024;
      fpsPitchRef.current = THREE.MathUtils.clamp(
        fpsPitchRef.current - e.movementY * 0.0022,
        -0.85,
        1.25
      );
    };
    document.addEventListener('pointerlockchange', onPointerLockChange);
    document.addEventListener('mousemove', onMouseMove);
    return () => {
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      document.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  const handleProgressSample = useCallback(
    (t: number) => {
      setWalkthroughProgress(t);
      const zone = getZoneAtProgress(t);
      setActiveZone(zone.id);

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
        slowFactorRef.current = 0.24;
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

  // Keyboard controls (WASD/Arrows for FPS, Spacebar to glide rail, R reset gaze)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      fpsKeysRef.current.add(e.code);
      if (e.code === 'Space' && mode === 'rail' && !safetyOpen && !filmModal && !inspectModal) {
        e.preventDefault();
        isWalkingRef.current = true;
        setIsWalkingUI(true);
      } else if (e.key === 'r' || e.key === 'R') {
        yawOffsetRef.current = 0;
        pitchOffsetRef.current = 0;
        targetFovRef.current = 60;
        setZoomPct(100);
      } else if (e.key === 'Escape') {
        setFilmModal(null);
        setInspectModal(null);
        if (mode === 'fps' && !document.pointerLockElement) {
          setMode('rail');
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      fpsKeysRef.current.delete(e.code);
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
  }, [filmModal, inspectModal, mode, safetyOpen]);

  // Fallback drag-look (for rail mode & touchscreens)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPointerLocked) return;
    draggingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPointerLocked || !draggingRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    if (mode === 'fps') {
      fpsYawRef.current -= dx * 0.0045;
      fpsPitchRef.current = THREE.MathUtils.clamp(
        fpsPitchRef.current - dy * 0.0042,
        -0.85,
        1.25
      );
    } else {
      yawOffsetRef.current -= dx * 0.0045;
      pitchOffsetRef.current = Math.max(
        -0.78,
        Math.min(1.28, pitchOffsetRef.current - dy * 0.0042)
      );
    }
  };
  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  // Mouse-wheel / trackpad zoom in and out to inspect posters & artifacts closely
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    targetFovRef.current = THREE.MathUtils.clamp(
      targetFovRef.current + e.deltaY * 0.035,
      26,
      68
    );
    setZoomPct(Math.round((60 / targetFovRef.current) * 100));
  };

  // Selecting any illuminated hotspot pauses tour & unlocks cursor cleanly
  const handleSelectArtifact = useCallback((artifact: InteractiveArtifact) => {
    isWalkingRef.current = false;
    isAutoPlayingRef.current = false;
    setIsWalkingUI(false);
    setIsAutoPlaying(false);
    if (document.pointerLockElement) document.exitPointerLock();
    setSelectedArtifact(artifact);
    setActiveZone(artifact.zoneId);
  }, [setActiveZone]);

  // Clicking any 360° zone checkpoint disc teleports visitor right to that zone
  const handleSelectCheckpoint = useCallback((zoneId: ZoneId) => {
    const z = MUSEUM_ZONES.find((item) => item.id === zoneId);
    if (!z) return;
    if (document.pointerLockElement) document.exitPointerLock();
    setMode('rail');
    setActiveZone(z.id);
    setWalkthroughProgress(z.teleportT);
    progressRef.current = z.teleportT;
    yawOffsetRef.current = 0;
    pitchOffsetRef.current = 0;
    targetFovRef.current = 60;
    setZoomPct(100);
    setIsPausedAtZone(false);
    setDismissedId(null);
  }, [setActiveZone, setWalkthroughProgress]);

  const togglePlayTour = () => {
    if (mode === 'fps') {
      setMode('rail');
      if (document.pointerLockElement) document.exitPointerLock();
    }
    const next = !isAutoPlaying;
    if (next && progressRef.current >= 0.99) {
      progressRef.current = 0;
      setWalkthroughProgress(0);
      pausedZonesRef.current.clear();
    }
    isAutoPlayingRef.current = next;
    setIsAutoPlaying(next);
  };

  const toggleFpsMode = () => {
    if (mode === 'fps') {
      if (document.pointerLockElement) document.exitPointerLock();
      setMode('rail');
      return;
    }
    isAutoPlayingRef.current = false;
    setIsAutoPlaying(false);
    setMode('fps');
    viewportRef.current?.requestPointerLock?.();
  };

  const startWalking = () => {
    if (mode === 'fps') return;
    isAutoPlayingRef.current = false;
    setIsAutoPlaying(false);
    isWalkingRef.current = true;
    setIsWalkingUI(true);
  };
  const stopWalking = () => {
    isWalkingRef.current = false;
    setIsWalkingUI(false);
  };

  const handleContinueWalking = () => {
    if (nearbyWaypoint) setDismissedId(nearbyWaypoint.id);
    setNearbyWaypoint(null);
    slowFactorRef.current = 1.0;
  };

  const currentZone = getZoneAtProgress(walkthroughProgress);

  return (
    <div className="fixed inset-0 bg-[#171614] text-[#EDEAE1] overflow-hidden select-none">
      {/* 3D Viewport */}
      <div
        ref={viewportRef}
        className={`w-full h-full touch-none ${
          isPointerLocked ? 'cursor-none' : 'cursor-grab active:cursor-grabbing'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
      >
        <Canvas shadows dpr={[1, 2]} camera={{ fov: 60, near: 0.1, far: 65 }}>
          <color attach="background" args={['#1c1a17']} />
          <fog attach="fog" args={['#1c1a17', 16, 36]} />
          <MuseumInterior3D
            onSelectArtifact={handleSelectArtifact}
            onSelectCheckpoint={handleSelectCheckpoint}
          />
          <WalkthroughCameraRig
            mode={mode}
            isWalkingRef={isWalkingRef}
            isAutoPlayingRef={isAutoPlayingRef}
            pausedZonesRef={pausedZonesRef}
            autoPauseTimerRef={autoPauseTimerRef}
            yawOffsetRef={yawOffsetRef}
            pitchOffsetRef={pitchOffsetRef}
            fpsYawRef={fpsYawRef}
            fpsPitchRef={fpsPitchRef}
            fpsPosRef={fpsPosRef}
            fpsKeysRef={fpsKeysRef}
            targetFovRef={targetFovRef}
            slowFactorRef={slowFactorRef}
            progressRef={progressRef}
            onProgressSample={handleProgressSample}
            onAutoPauseChange={setIsPausedAtZone}
            onAutoComplete={() => {
              isAutoPlayingRef.current = false;
              setIsAutoPlaying(false);
            }}
          />
        </Canvas>
      </div>

      {/* Subtle Center Crosshair when in Call-of-Duty FPS Mouse-Look mode */}
      {mode === 'fps' && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none flex items-center justify-center z-20"
        >
          <div className="w-2.5 h-2.5 border border-[#EDEAE1]/80 bg-transparent" />
        </div>
      )}

      {/* Minimal Floating Top Bar */}
      <header className="fixed top-0 left-0 right-0 z-30 px-4 md:px-7 pt-4 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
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

        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <div className="bg-[#EDEAE1]/95 text-[#0A0A09] border border-[#0A0A09] px-3 py-1.5 font-archival text-[11px] uppercase tracking-[0.12em] inline-flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 inline-block border border-[#0A0A09]/30 shrink-0"
              style={{ backgroundColor: ZONE_COLORS[currentZone.id] }}
            />
            <span className="font-bold">{currentZone.code}</span> · {currentZone.name[language]}
            {isPausedAtZone && <span className="text-[#15803d]">· PAUSED</span>}
            {!isPausedAtZone && (
              <span className="opacity-60">{Math.round(walkthroughProgress * 100)}%</span>
            )}
            {zoomPct !== 100 && <span className="opacity-60">· {zoomPct}%</span>}
          </div>

          <button
            type="button"
            onClick={() => setSafetyOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#14532d] text-[#ffffff] border border-[#14532d] font-archival text-[10px] uppercase tracking-[0.12em] hover:bg-[#166534] cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Safety</span>
          </button>

          <div className="hidden md:flex border border-[#0A0A09] bg-[#EDEAE1]/95 text-[#0A0A09]">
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
      {nearbyWaypoint && mode === 'rail' && !safetyOpen && !filmModal && !inspectModal && (
        <aside className="fixed left-4 md:left-7 bottom-24 z-30 w-[calc(100%-2rem)] max-w-md bg-[#EDEAE1]/95 text-[#0A0A09] border border-[#0A0A09] p-5">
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

      {/* Bottom-Left Dual Controls: PLAY TOUR + FPS ROAM + HOLD TO WALK */}
      <div className="fixed bottom-5 left-4 md:left-7 z-30 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={togglePlayTour}
            className={`inline-flex items-center gap-2 px-4 py-2.5 border border-[#0A0A09] font-archival text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              isAutoPlaying
                ? 'bg-[#0A0A09] text-[#EDEAE1]'
                : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
            }`}
          >
            {isAutoPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>{isPausedAtZone ? 'PAUSED AT ZONE' : 'PAUSE TOUR'}</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>PLAY TOUR</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleFpsMode}
            className={`inline-flex items-center gap-2 px-4 py-2.5 border border-[#0A0A09] font-archival text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              mode === 'fps'
                ? 'bg-[#0A0A09] text-[#EDEAE1]'
                : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>{mode === 'fps' ? 'EXIT FPS' : 'FPS ROAM'}</span>
          </button>

          {mode === 'rail' && (
            <button
              type="button"
              onPointerDown={startWalking}
              onPointerUp={stopWalking}
              onPointerLeave={stopWalking}
              onPointerCancel={stopWalking}
              className={`px-4 py-2.5 border border-[#0A0A09] font-archival text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                isWalkingUI
                  ? 'bg-[#0A0A09] text-[#EDEAE1]'
                  : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
              }`}
            >
              {isWalkingUI ? 'WALKING...' : '[ HOLD → ]'}
            </button>
          )}
        </div>

        <div className="font-archival text-[10px] uppercase tracking-[0.13em] text-[#EDEAE1]/85 drop-shadow">
          {mode === 'fps'
            ? 'FPS: Mouse aim · Scroll zoom · WASD move · Click glowing dots · ESC unlock'
            : 'Click glowing dots on posters · Scroll to zoom · Drag 360° · R reset'}
        </div>
      </div>

      {/* Bottom-Right SketchUp-Style 3D Orbitable Mini-Map */}
      <div className="fixed bottom-5 right-5 z-30 w-[250px] h-[182px] sm:w-[300px] sm:h-[214px]">
        <IsometricFloorPlan3D
          variant="minimap"
          onOpenSafety={() => setSafetyOpen(true)}
          onTeleportZone={(zone) => {
            if (mode === 'fps') {
              if (document.pointerLockElement) document.exitPointerLock();
              setMode('rail');
            }
            progressRef.current = zone.teleportT;
            yawOffsetRef.current = 0;
            pitchOffsetRef.current = 0;
            autoPauseTimerRef.current = 0;
            setIsPausedAtZone(false);
            setDismissedId(null);
            setNearbyWaypoint(null);
          }}
        />
        <span className="sr-only">Active Zone: {activeZone}</span>
      </div>

      {/* OHS / Health & Safety Briefing Modal (shown first, 15s concise + audio slot) */}
      <SafetyBriefingModal
        open={safetyOpen}
        onClose={() => setSafetyOpen(false)}
      />

      {/* Two-Level Interactive Artifact Story Popup (Text + Audio + Video + Full-Screen → Back to Zone) */}
      <ArtifactStoryModal
        artifact={selectedArtifact}
        onCloseBackToZone={() => setSelectedArtifact(null)}
      />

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
