import { RoomFilm, type Screening } from '../components/RoomFilm';
import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Map,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  X,
  Footprints,
  Info,
  Projector,
} from 'lucide-react';
import { getZoneAtProgress, getZoneById, MUSEUM_ZONES } from '../data/museumManifest';
import { getArtifactsByZone, type InteractiveArtifact } from '../data/interactiveArtifacts';
import { LANGUAGE_ORDER, useMuseumStore, type ZoneId } from '../store/useMuseumStore';
import { MuseumInterior3D } from '../three/MuseumInterior3D';
import { createVisitor, VisitorCamera } from '../three/Visitor';
import { progressFor, routeLength } from '../three/tour';
import { IsometricFloorPlan3D } from '../components/IsometricFloorPlan3D';
import { SafetyBriefingModal } from '../components/SafetyBriefingModal';
import { ArtifactStoryModal } from '../components/ArtifactStoryModal';
import './tour.css';

const arrows = [
  ['ArrowLeft', 'Turn left', ChevronLeft],
  ['ArrowUp', 'Move forward', ArrowUp],
  ['ArrowDown', 'Move back', ArrowDown],
  ['ArrowRight', 'Turn right', ChevronRight],
] as const;
type Panel = 'map' | 'stories' | null;

export function WalkthroughPage() {
  const [params, setParams] = useSearchParams();
  const language = useMuseumStore((s) => s.language);
  const setLanguage = useMuseumStore((s) => s.setLanguage);
  const [visitor] = useState(() => {
    const destination = MUSEUM_ZONES.find((z) => String(z.id) === params.get('zone'));
    // The landing map and kiosk pass a selected stop through the store.
    const { activeZone, walkthroughProgress } = useMuseumStore.getState();
    const selected = getZoneById(activeZone).teleportT;
    return createVisitor(
      destination?.teleportT ?? (walkthroughProgress === selected ? selected : 0),
    );
  });
  const [progress, setProgress] = useState(progressFor(visitor.distance));
  const [zone, setZone] = useState(getZoneAtProgress(progress));
  const [playing, setPlaying] = useState(false);
  const [free, setFree] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [safety, setSafety] = useState(true);
  const [clean, setClean] = useState(false);
  const [continuous, setContinuous] = useState(visitor.continuous);
  const [paused, setPaused] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [film, setFilm] = useState<InteractiveArtifact | null>(null);
  const [screening, setScreening] = useState<Screening | null>(null);
  const openFilm = (item: InteractiveArtifact) => {
    const { x, y } = visitor.angle;
    visitor.goTo(getZoneById(item.zoneId).teleportT);
    visitor.angle.x = x;
    visitor.angle.y = y;
    visitor.snap = false;
    visitor.cinema = true;
    setPlaying(false);
    setFree(false);
    setPanel(null);
    setArtifact(null);
    setFilm(item);
  };
  const closeFilm = () => {
    visitor.cinema = false;
    setFilm(null);
    setScreening(null);
  };
  const [speed, setSpeed] = useState(1);
  const [artifact, setArtifact] = useState<InteractiveArtifact | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const viewport = useRef<HTMLDivElement>(null);
  const blocked = safety || !!artifact || !!panel;
  const finished = progress >= 0.9999;
  const report = (value: number, id: ZoneId, isPlaying: boolean) => {
    setZone(getZoneById(id));
    setPlaying(isPlaying);
    setProgress(value);
    const state = useMuseumStore.getState();
    if (state.activeZone !== id) state.setActiveZone(id);
    if (state.walkthroughProgress !== value) state.setWalkthroughProgress(value);
  };
  function jump(id: ZoneId) {
    const z = getZoneById(id);
    setParams({ zone: String(id) }, { replace: true });
    visitor.goTo(z.teleportT);
    setFree(false);
    setPanel(null);
    setClean(false);
    report(z.teleportT, id, false);
    const el = viewport.current;
    if (el && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      el.animate(
        [
          { opacity: 0.1, filter: 'blur(6px)' },
          { opacity: 1, filter: 'blur(0)' },
        ],
        { duration: 470 },
      );
  }
  function toggleTour() {
    if (visitor.free) jump(zone.id);
    if (visitor.distance >= routeLength - 0.001) {
      visitor.goTo(0);
      setParams({}, { replace: true });
    }
    visitor.playing = !visitor.playing;
    visitor.hold = visitor.velocity = 0;
    if (visitor.playing) visitor.offsetX = visitor.offsetY = 0;
    setPlaying(visitor.playing);
  }
  function toggleRoam() {
    if (visitor.free) return jump(zone.id);
    visitor.free = true;
    visitor.playing = false;
    visitor.offsetX = visitor.angle.y;
    visitor.offsetY = visitor.angle.x;
    setPlaying(false);
    setFree(true);
  }
  function press(code: string) {
    if (['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
      visitor.playing = false;
      setPlaying(false);
    }
    visitor.keys.add(code);
  }
  function inspect(item: InteractiveArtifact) {
    visitor.playing = false;
    setPlaying(false);
    setPanel(null);
    setArtifact(item);
  }
  useEffect(() => {
    function release() {
      visitor.dragging = false;
      visitor.keys.clear();
      visitor.velocity = 0;
    }
    if (blocked) release();
    function keydown(e: KeyboardEvent) {
      if (film || safety || artifact || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Escape') {
        if (panel) setPanel(null);
        else if (clean) setClean(false);
        else if (visitor.free) jump(zone.id);
        return;
      }
      if (panel || e.target instanceof HTMLSelectElement) return;
      if (e.code === 'Space' && e.target instanceof HTMLButtonElement) return;
      if (
        [
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'Space',
        ].includes(e.code)
      ) {
        e.preventDefault();
        press(e.code);
      }
      if (!e.repeat && e.code === 'KeyR') jump(zone.id);
      if (!e.repeat && e.code === 'KeyH') setClean((v) => !v);
    }
    const keyup = (e: KeyboardEvent) => visitor.keys.delete(e.code);
    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', keyup);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', release);
    };
  }, [visitor, zone, blocked, safety, artifact, panel, clean, film]);

  return (
    <main className="museum-tour">
      <div
        ref={viewport}
        className="tour-scene"
        onPointerDown={(e) => {
          if (blocked) return;
          visitor.dragging = true;
          pointer.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.focus({ preventScroll: true });
        }}
        tabIndex={-1}
        onPointerMove={(e) => {
          if (!visitor.dragging) return;
          visitor.pan(
            (e.clientX - pointer.current.x) * 0.0045,
            (e.clientY - pointer.current.y) * 0.0042,
          );
          pointer.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (visitor.dragging = false)}
        onPointerLeave={() => (visitor.dragging = false)}
        onPointerCancel={() => (visitor.dragging = false)}
        onWheel={(e) =>
          (visitor.zoom = Math.max(-40, Math.min(14, visitor.zoom + 0.035 * e.deltaY)))
        }
      >
        <Canvas
          dpr={[1, 1.5]}
          camera={{ fov: 55, near: 0.045, far: 52 }}
          fallback={
            <p>
              This tour needs WebGL. <Link to="/">Return to the exhibition</Link>
            </p>
          }
        >
          <color attach="background" args={['#181715']} />
          <fog attach="fog" args={['#221f1d', 10, 32]} />
          <Suspense fallback={null}>
            <MuseumInterior3D
              activeZone={zone.id}
              screening={screening}
              onScreen={openFilm}
              showSpots={!film && !clean && !playing && !blocked && !finished}
              paused={paused || blocked}
              onSelectArtifact={inspect}
            />
            <VisitorCamera visitor={visitor} report={report} blocked={blocked} />
          </Suspense>
        </Canvas>
      </div>

      {film && <RoomFilm item={film} project={setScreening} close={closeFilm} />}
      <div className="tour-overlay" hidden={!!film} inert={safety || !!artifact || !!film}>
        {!clean && (
          <>
            <header className="tour-header">
              <Link className="tour-brand" to="/">
                <ArrowLeft /> INA Museum
              </Link>
              <div className="tour-tools">
                <button
                  onClick={() => setSafety(true)}
                  title="Safety briefing"
                  aria-label="Safety briefing"
                >
                  <ShieldCheck />
                </button>
                <select
                  value={language}
                  aria-label="Language"
                  onChange={(e) => setLanguage(e.target.value as typeof language)}
                >
                  {LANGUAGE_ORDER.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setClean(true)}
                  title="Hide controls (H)"
                  aria-label="Hide controls"
                >
                  <EyeOff />
                </button>
                <button
                  aria-expanded={panel === 'map'}
                  onClick={() => setPanel(panel === 'map' ? null : 'map')}
                >
                  <Map /> Map
                </button>
              </div>
            </header>
            {!panel && (
              <section className="tour-caption">
                <div className="tour-overline">
                  Gallery 0{zone.id} / 07   ·   {zone.historicalDateRange}
                </div>
                <h1>{finished ? 'Exit · End of tour' : zone.name[language]}</h1>
                <div className="tour-actions">
                  {finished ? (
                    <Link to="/">Return to museum →</Link>
                  ) : (
                    <button onClick={() => setPanel('stories')}>
                      <Info /> Exhibits
                    </button>
                  )}
                  {zone.id === 3 && (
                    <button onClick={() => setPaused(!paused)}>
                      <Projector />
                      {paused ? 'Start projection' : 'Pause projection'}
                    </button>
                  )}
                  {!finished && (
                    <span>
                      {free
                        ? 'WASD to move'
                        : playing
                          ? 'Guided tour'
                          : 'Look around 360° · Tap a glowing dot'}
                    </span>
                  )}
                </div>
              </section>
            )}

            {!panel && (
              <footer className="tour-console">
                <div className="tour-playback">
                  <button className="tour-start" onClick={toggleTour}>
                    {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                    {playing
                      ? 'Pause'
                      : finished
                        ? 'Replay'
                        : progress > 0
                          ? zone.id === 7 && progress >= zone.teleportT - 1e-6
                            ? 'To exit'
                            : 'Continue'
                          : 'Start tour'}
                  </button>
                  <select
                    aria-label="Tour mode"
                    value={continuous ? 'film' : 'stops'}
                    onChange={(e) =>
                      setContinuous((visitor.continuous = e.target.value === 'film'))
                    }
                  >
                    <option value="film">Cinematic</option>
                    <option value="stops">Stop at exhibits</option>
                  </select>
                  <select
                    aria-label="Tour speed"
                    value={speed}
                    onChange={(e) => setSpeed((visitor.speed = Number(e.target.value)))}
                  >
                    {[0.5, 1, 1.5, 2].map((n) => (
                      <option key={n} value={n}>
                        {n}×
                      </option>
                    ))}
                  </select>
                </div>
                <nav aria-label="Select gallery" className="tour-stops">
                  {MUSEUM_ZONES.map((z) => (
                    <button
                      key={z.id}
                      aria-label={z.code + ' ' + z.name[language]}
                      title={z.name[language]}
                      aria-current={zone.id === z.id ? 'step' : undefined}
                      onClick={() => jump(z.id)}
                    >
                      0{z.id}
                    </button>
                  ))}
                </nav>
                <div className="tour-move">
                  <button
                    aria-pressed={free}
                    onClick={toggleRoam}
                    title="Walk freely with WASD or arrow controls"
                  >
                    <Footprints />
                    {free ? 'Guided' : 'Explore'}
                  </button>
                  {arrows.map(([code, label, Icon]) => (
                    <button
                      key={code}
                      aria-label={label}
                      title={label}
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        press(code);
                      }}
                      onLostPointerCapture={() => visitor.keys.delete(code)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') press(code);
                      }}
                      onKeyUp={() => visitor.keys.delete(code)}
                      onBlur={() => visitor.keys.delete(code)}
                    >
                      <Icon />
                    </button>
                  ))}
                  <button
                    aria-label="Reset view"
                    title="Reset view (R)"
                    onClick={() => jump(zone.id)}
                  >
                    <RotateCcw />
                  </button>
                </div>
                <div className="tour-progress" style={{ width: progress * 100 + '%' }} />
              </footer>
            )}
            {panel && (
              <aside className="tour-drawer">
                <div className="tour-drawer-title">
                  <h2>{panel === 'map' ? 'Choose a gallery' : zone.name[language]}</h2>
                  <button aria-label="Close panel" onClick={() => setPanel(null)}>
                    <X />
                  </button>
                </div>
                {panel === 'map' ? (
                  <>
                    <div className="tour-plan">
                      <IsometricFloorPlan3D
                        visitor={visitor}
                        variant="minimap"
                        onTeleportZone={(z) => jump(z.id)}
                      />
                    </div>
                    <div className="tour-list">
                      {MUSEUM_ZONES.map((z) => (
                        <button
                          key={z.id}
                          aria-current={zone.id === z.id ? 'step' : undefined}
                          onClick={() => jump(z.id)}
                        >
                          <small>0{z.id}</small>
                          {z.name[language]}
                          <ChevronRight />
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="tour-list">
                    {getArtifactsByZone(zone.id).map((it) => (
                      <button key={it.id} onClick={() => inspect(it)}>
                        {it.title[language]}
                        <ChevronRight />
                      </button>
                    ))}
                  </div>
                )}
              </aside>
            )}
          </>
        )}
        {clean && (
          <button className="tour-show" aria-label="Show controls" onClick={() => setClean(false)}>
            <Eye />
          </button>
        )}
      </div>
      <SafetyBriefingModal open={safety} onClose={() => setSafety(false)} />
      <ArtifactStoryModal
        onScreen={openFilm}
        artifact={artifact}
        onCloseBackToZone={() => setArtifact(null)}
      />
    </main>
  );
}
