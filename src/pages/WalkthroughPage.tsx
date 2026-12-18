import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  Crosshair,
  Pause,
  Play,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import * as THREE from 'three';
import {
  getZoneAtProgress,
  GUIDED_RAIL_POINTS,
  MUSEUM_DIMENSIONS,
  MUSEUM_ZONES,
  type ZoneManifest,
} from '../data/museumManifest';
import { MuseumInterior3D } from '../three/MuseumInterior3D';
import { IsometricFloorPlan3D } from '../components/IsometricFloorPlan3D';
import { SafetyBriefingModal } from '../components/SafetyBriefingModal';
import { ArtifactStoryModal } from '../components/ArtifactStoryModal';
import { ZONE_COLORS, type InteractiveArtifact } from '../data/interactiveArtifacts';
import { LANGUAGE_ORDER, useMuseumStore, type ZoneId } from '../store/useMuseumStore';

const WALK_SPEED_MPS = 1.4;
const FPS_SPEED_MPS = 3.2;
const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

const ZONE_STOPS = MUSEUM_ZONES.map((z) => ({
  id: z.id,
  t: z.teleportT,
  zone: z,
}));

function WalkthroughCameraRig({
  mode,
  isWalkingRef,
  isAutoPlayingRef,
  tourSpeedRef,
  stoppedZonesRef,
  yawOffsetRef,
  pitchOffsetRef,
  fpsYawRef,
  fpsPitchRef,
  fpsPosRef,
  fpsKeysRef,
  targetFovRef,
  progressRef,
  onProgressSample,
  onReachZoneStop,
  onAutoComplete,
}: {
  mode: 'rail' | 'fps';
  isWalkingRef: React.MutableRefObject<boolean>;
  isAutoPlayingRef: React.MutableRefObject<boolean>;
  tourSpeedRef: React.MutableRefObject<number>;
  stoppedZonesRef: React.MutableRefObject<Set<number>>;
  yawOffsetRef: React.MutableRefObject<number>;
  pitchOffsetRef: React.MutableRefObject<number>;
  fpsYawRef: React.MutableRefObject<number>;
  fpsPitchRef: React.MutableRefObject<number>;
  fpsPosRef: React.MutableRefObject<THREE.Vector3>;
  fpsKeysRef: React.MutableRefObject<Set<string>>;
  targetFovRef: React.MutableRefObject<number>;
  progressRef: React.MutableRefObject<number>;
  onProgressSample: (t: number) => void;
  onReachZoneStop: (zone: ZoneManifest) => void;
  onAutoComplete: () => void;
}) {
  const { camera } = useThree();

  const { curve, curveLength } = useMemo(() => {
    const pts = GUIDED_RAIL_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.35);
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

  useEffect(() => {
    if (mode === 'rail') {
      curve.getPointAt(progressRef.current, posVec);
      curve.getTangentAt(progressRef.current, tanVec);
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

    if (camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.lerp(camera.fov, targetFovRef.current, 0.16);
      if (Math.abs(nextFov - camera.fov) > 0.02) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    if (mode === 'fps') {
      euler.set(fpsPitchRef.current, fpsYawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);

      forwardVec
        .set(0, 0, -1)
        .applyEuler(new THREE.Euler(0, fpsYawRef.current, 0, 'YXZ'))
        .normalize();
      rightVec.crossVectors(forwardVec, upVec).normalize();

      moveVec.set(0, 0, 0);
      const keys = fpsKeysRef.current;
      if (keys.has('KeyW') || keys.has('ArrowUp')) moveVec.add(forwardVec);
      if (keys.has('KeyS') || keys.has('ArrowDown')) moveVec.sub(forwardVec);
      if (keys.has('KeyD') || keys.has('ArrowRight')) moveVec.add(rightVec);
      if (keys.has('KeyA') || keys.has('ArrowLeft')) moveVec.sub(rightVec);

      if (moveVec.lengthSq() > 0) {
        moveVec.normalize().multiplyScalar(FPS_SPEED_MPS * tourSpeedRef.current * dt);
        fpsPosRef.current.add(moveVec);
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

    // Guided rail left/right look via ArrowLeft / ArrowRight + forward via ArrowUp/Space
    const keys = fpsKeysRef.current;
    if (keys.has('ArrowLeft')) yawOffsetRef.current += 1.6 * dt;
    if (keys.has('ArrowRight')) yawOffsetRef.current -= 1.6 * dt;
    const arrowForward = keys.has('ArrowUp') || keys.has('KeyW');

    if (isAutoPlayingRef.current) {
      const tNow = progressRef.current;
      let hitStop: ZoneManifest | null = null;
      for (const st of ZONE_STOPS) {
        if (!stoppedZonesRef.current.has(st.id) && Math.abs(tNow - st.t) < 0.012) {
          stoppedZonesRef.current.add(st.id);
          hitStop = st.zone;
          break;
        }
      }
      if (hitStop) {
        isAutoPlayingRef.current = false;
        onReachZoneStop(hitStop);
      } else {
        const speedT = (WALK_SPEED_MPS * tourSpeedRef.current) / curveLength;
        progressRef.current = Math.min(1, progressRef.current + speedT * dt);
        if (progressRef.current >= 0.998) {
          isAutoPlayingRef.current = false;
          onAutoComplete();
        }
      }
    } else if (isWalkingRef.current || arrowForward) {
      const speedT = (WALK_SPEED_MPS * tourSpeedRef.current) / curveLength;
      progressRef.current = Math.min(1, progressRef.current + speedT * dt);
    } else if (keys.has('ArrowDown') || keys.has('KeyS')) {
      const speedT = (WALK_SPEED_MPS * tourSpeedRef.current) / curveLength;
      progressRef.current = Math.max(0, progressRef.current - speedT * dt);
    }

    const t = Math.min(1, Math.max(0, progressRef.current));
    curve.getPointAt(t, posVec);
    curve.getTangentAt(t, tanVec);

    const moving = isWalkingRef.current || isAutoPlayingRef.current || arrowForward;
    const headBob = moving ? Math.sin(clock.getElapsedTime() * 5.2) * 0.012 : 0;
    camera.position.set(posVec.x, posVec.y + headBob, posVec.z);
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

export function WalkthroughPage() {
  const language = useMuseumStore((s) => s.language);
  const setLanguage = useMuseumStore((s) => s.setLanguage);
  const activeZone = useMuseumStore((s) => s.activeZone);
  const setActiveZone = useMuseumStore((s) => s.setActiveZone);
  const walkthroughProgress = useMuseumStore((s) => s.walkthroughProgress);
  const setWalkthroughProgress = useMuseumStore((s) => s.setWalkthroughProgress);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const isWalkingRef = useRef(false);
  const isAutoPlayingRef = useRef(false);
  const tourSpeedRef = useRef(1);
  const stoppedZonesRef = useRef<Set<number>>(new Set());
  const progressRef = useRef(walkthroughProgress);
  const yawOffsetRef = useRef(0);
  const pitchOffsetRef = useRef(0);
  const fpsYawRef = useRef(0);
  const fpsPitchRef = useRef(0);
  const fpsPosRef = useRef(new THREE.Vector3(16.8, 1.62, 15.2));
  const fpsKeysRef = useRef<Set<string>>(new Set());
  const targetFovRef = useRef(60);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const [mode, setMode] = useState<'rail' | 'fps'>('rail');
  const [speed, setSpeed] = useState<number>(1);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [zoneStopPrompt, setZoneStopPrompt] = useState<ZoneManifest | null>(null);
  const [safetyOpen, setSafetyOpen] = useState(true);
  const [selectedArtifact, setSelectedArtifact] = useState<InteractiveArtifact | null>(null);
  const [zoomPct, setZoomPct] = useState(100);

  useEffect(() => {
    tourSpeedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    if (Math.abs(walkthroughProgress - progressRef.current) > 0.025) {
      progressRef.current = walkthroughProgress;
      yawOffsetRef.current = 0;
      pitchOffsetRef.current = 0;
      setZoneStopPrompt(null);
    }
  }, [walkthroughProgress]);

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
    },
    [setActiveZone, setWalkthroughProgress]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      fpsKeysRef.current.add(e.code);
      if (e.code === 'Space' && mode === 'rail' && !safetyOpen && !selectedArtifact) {
        e.preventDefault();
        isWalkingRef.current = true;
      } else if (e.key === 'r' || e.key === 'R') {
        yawOffsetRef.current = 0;
        pitchOffsetRef.current = 0;
        targetFovRef.current = 60;
        setZoomPct(100);
      } else if (e.key === 'Escape' && mode === 'fps' && !document.pointerLockElement) {
        setMode('rail');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      fpsKeysRef.current.delete(e.code);
      if (e.code === 'Space') isWalkingRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [mode, safetyOpen, selectedArtifact]);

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
      fpsPitchRef.current = THREE.MathUtils.clamp(fpsPitchRef.current - dy * 0.0042, -0.85, 1.25);
    } else {
      yawOffsetRef.current -= dx * 0.0045;
      pitchOffsetRef.current = THREE.MathUtils.clamp(
        pitchOffsetRef.current - dy * 0.0042,
        -0.78,
        1.28
      );
    }
  };
  const handlePointerUp = () => {
    draggingRef.current = false;
  };
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    targetFovRef.current = THREE.MathUtils.clamp(targetFovRef.current + e.deltaY * 0.035, 26, 68);
    setZoomPct(Math.round((60 / targetFovRef.current) * 100));
  };

  const handleSelectArtifact = useCallback(
    (artifact: InteractiveArtifact) => {
      isWalkingRef.current = false;
      isAutoPlayingRef.current = false;
      setIsAutoPlaying(false);
      setZoneStopPrompt(null);
      if (document.pointerLockElement) document.exitPointerLock();
      setSelectedArtifact(artifact);
      setActiveZone(artifact.zoneId);
    },
    [setActiveZone]
  );

  const handleSelectCheckpoint = useCallback(
    (zoneId: ZoneId) => {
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
      setZoneStopPrompt(z);
    },
    [setActiveZone, setWalkthroughProgress]
  );

  const togglePlayTour = () => {
    if (mode === 'fps') {
      setMode('rail');
      if (document.pointerLockElement) document.exitPointerLock();
    }
    const next = !isAutoPlaying;
    if (next) {
      setZoneStopPrompt(null);
      if (progressRef.current >= 0.99) {
        progressRef.current = 0;
        setWalkthroughProgress(0);
        stoppedZonesRef.current.clear();
      }
    }
    isAutoPlayingRef.current = next;
    setIsAutoPlaying(next);
  };

  const handleContinueFromStop = () => {
    setZoneStopPrompt(null);
    isAutoPlayingRef.current = true;
    setIsAutoPlaying(true);
  };

  const toggleFpsMode = () => {
    if (mode === 'fps') {
      if (document.pointerLockElement) document.exitPointerLock();
      setMode('rail');
      return;
    }
    isAutoPlayingRef.current = false;
    setIsAutoPlaying(false);
    setZoneStopPrompt(null);
    setMode('fps');
    viewportRef.current?.requestPointerLock?.();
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
          <Suspense fallback={null}>
            <MuseumInterior3D
              onSelectArtifact={handleSelectArtifact}
              onSelectCheckpoint={handleSelectCheckpoint}
            />
          </Suspense>
          <WalkthroughCameraRig
            mode={mode}
            isWalkingRef={isWalkingRef}
            isAutoPlayingRef={isAutoPlayingRef}
            tourSpeedRef={tourSpeedRef}
            stoppedZonesRef={stoppedZonesRef}
            yawOffsetRef={yawOffsetRef}
            pitchOffsetRef={pitchOffsetRef}
            fpsYawRef={fpsYawRef}
            fpsPitchRef={fpsPitchRef}
            fpsPosRef={fpsPosRef}
            fpsKeysRef={fpsKeysRef}
            targetFovRef={targetFovRef}
            progressRef={progressRef}
            onProgressSample={handleProgressSample}
            onReachZoneStop={(zone) => {
              setIsAutoPlaying(false);
              setZoneStopPrompt(zone);
            }}
            onAutoComplete={() => {
              setIsAutoPlaying(false);
            }}
          />
        </Canvas>
      </div>

      {/* Subtle Center Crosshair for FPS Roam */}
      {mode === 'fps' && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none flex items-center justify-center z-20"
        >
          <div className="w-2.5 h-2.5 border border-[#EDEAE1]/85" />
        </div>
      )}

      {/* Top Floating Bar */}
      <header className="fixed top-0 left-0 right-0 z-30 px-4 md:px-7 pt-4 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="flex items-center gap-2.5 pointer-events-auto">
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
            <span className="opacity-60">{Math.round(walkthroughProgress * 100)}%</span>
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

          <Link
            to="/admin"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#EDEAE1]/95 text-[#0A0A09] border border-[#0A0A09] font-archival text-[10px] uppercase tracking-[0.12em] hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors"
            title="Install videos, audio & translations"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Admin</span>
          </Link>

          <div className="hidden md:flex border border-[#0A0A09] bg-[#EDEAE1]/95 text-[#0A0A09]">
            {LANGUAGE_ORDER.map((l) => (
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

      {/* Zone Stop Prompt ("Continue or Look Around 360°?") */}
      {zoneStopPrompt && !safetyOpen && !selectedArtifact && (
        <aside className="fixed left-4 md:left-7 bottom-28 z-30 w-[calc(100%-2rem)] max-w-md bg-[#EDEAE1]/96 text-[#0A0A09] border border-[#0A0A09] p-5">
          <div className="flex items-center gap-2 font-archival text-[10px] uppercase tracking-[0.15em] text-[#4A4944] mb-2">
            <span
              className="w-2.5 h-2.5 inline-block border border-[#0A0A09]/30"
              style={{ backgroundColor: ZONE_COLORS[zoneStopPrompt.id] }}
            />
            <span>Stopped at {zoneStopPrompt.code} · {zoneStopPrompt.historicalDateRange}</span>
          </div>
          <h2 className="font-editorial text-2xl font-normal leading-tight mb-1.5">
            {zoneStopPrompt.name[language]}
          </h2>
          <p className="font-ui text-xs leading-relaxed text-[#4A4944] mb-4">
            Would you like to <strong>look around 360°</strong> (drag your mouse to inspect &amp;
            click any glowing artifact dot) or continue to the next zone?
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setZoneStopPrompt(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#0A0A09] font-archival text-[10px] uppercase tracking-[0.12em] hover:bg-[#E3DFD4] cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Look Around 360°</span>
            </button>
            <button
              type="button"
              onClick={handleContinueFromStop}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0A0A09] text-[#EDEAE1] font-archival text-[10px] uppercase tracking-[0.12em] hover:bg-[#22211e] cursor-pointer"
            >
              <span>Continue Tour</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      )}

      {/* Bottom-Left Controls: PLAY/PAUSE + SPEED + FPS ROAM + GAME ARROW PAD */}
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
            {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{isAutoPlaying ? 'PAUSE' : 'PLAY'}</span>
          </button>

          {/* Speed Control */}
          <div className="flex border border-[#0A0A09] bg-[#EDEAE1] text-[#0A0A09]">
            {SPEED_OPTIONS.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeed(sp)}
                className={`px-2 py-2.5 font-archival text-[10px] cursor-pointer ${
                  speed === sp ? 'bg-[#0A0A09] text-[#EDEAE1] font-bold' : 'hover:bg-[#DDD8CB]'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleFpsMode}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#0A0A09] font-archival text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              mode === 'fps'
                ? 'bg-[#0A0A09] text-[#EDEAE1]'
                : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>{mode === 'fps' ? 'EXIT FPS' : 'FPS'}</span>
          </button>

          {/* Game-style directional arrows (Left / Forward / Right) */}
          <div className="flex items-center gap-px bg-[#0A0A09] border border-[#0A0A09]">
            <button
              type="button"
              aria-label="Turn left"
              onPointerDown={() => fpsKeysRef.current.add('ArrowLeft')}
              onPointerUp={() => fpsKeysRef.current.delete('ArrowLeft')}
              onPointerLeave={() => fpsKeysRef.current.delete('ArrowLeft')}
              className="px-2.5 py-2.5 bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Walk forward"
              onPointerDown={() => {
                isAutoPlayingRef.current = false;
                setIsAutoPlaying(false);
                isWalkingRef.current = true;
              }}
              onPointerUp={() => (isWalkingRef.current = false)}
              onPointerLeave={() => (isWalkingRef.current = false)}
              className="px-2.5 py-2.5 bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB] cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Turn right"
              onPointerDown={() => fpsKeysRef.current.add('ArrowRight')}
              onPointerUp={() => fpsKeysRef.current.delete('ArrowRight')}
              onPointerLeave={() => fpsKeysRef.current.delete('ArrowRight')}
              className="px-2.5 py-2.5 bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB] cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="font-archival text-[10px] uppercase tracking-[0.13em] text-[#EDEAE1]/85 drop-shadow">
          Arrows ↑ ← → / Spacebar to navigate · Drag mouse 360° · Scroll to zoom · Click glowing dots
        </div>
      </div>

      {/* Bottom-Right Orbitable 3D Approved Plan Mini-Map */}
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
            setZoneStopPrompt(zone);
          }}
        />
        <span className="sr-only">Active Zone: {activeZone}</span>
      </div>

      <SafetyBriefingModal open={safetyOpen} onClose={() => setSafetyOpen(false)} />

      <ArtifactStoryModal
        artifact={selectedArtifact}
        onCloseBackToZone={() => setSelectedArtifact(null)}
      />
    </div>
  );
}
