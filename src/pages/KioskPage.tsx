import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Box, Compass, Home, RotateCcw } from 'lucide-react';
import { IsometricFloorPlan3D } from '../components/IsometricFloorPlan3D';
import { SafetyBriefingModal } from '../components/SafetyBriefingModal';
import { getZoneById, MUSEUM_ZONES } from '../data/museumManifest';
import { useMuseumStore, type MuseumLanguage } from '../store/useMuseumStore';

const INACTIVITY_RESET_SECONDS = 90;

const LANG_OPTIONS: { code: MuseumLanguage; label: string }[] = [
  { code: 'EN', label: 'EN' },
  { code: 'MEI', label: 'ꯃꯩꯇꯩꯂꯣꯟ' },
  { code: 'HI', label: 'हिं' },
  { code: 'JA', label: '日本語' },
];

function formatIstClock(now: Date): string {
  try {
    return now.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    return now.toTimeString().slice(0, 8);
  }
}

export function KioskPage() {
  const navigate = useNavigate();
  const language = useMuseumStore((s) => s.language);
  const setLanguage = useMuseumStore((s) => s.setLanguage);
  const activeZone = useMuseumStore((s) => s.activeZone);
  const setActiveZone = useMuseumStore((s) => s.setActiveZone);
  const setWalkthroughProgress = useMuseumStore((s) => s.setWalkthroughProgress);

  const [secondsLeft, setSecondsLeft] = useState(INACTIVITY_RESET_SECONDS);
  const [clockText, setClockText] = useState(() => formatIstClock(new Date()));
  const [safetyOpen, setSafetyOpen] = useState(false);

  // Live IST status clock
  useEffect(() => {
    const id = window.setInterval(() => setClockText(formatIstClock(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);

  // 90-second inactivity auto-reset back to main screen (`/`)
  useEffect(() => {
    const resetTimer = () => setSecondsLeft(INACTIVITY_RESET_SECONDS);
    window.addEventListener('pointerdown', resetTimer, { passive: true });
    window.addEventListener('touchstart', resetTimer, { passive: true });
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('pointermove', resetTimer, { passive: true });

    const countdown = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setActiveZone(1);
          setWalkthroughProgress(0);
          navigate('/');
          return INACTIVITY_RESET_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.removeEventListener('pointerdown', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('pointermove', resetTimer);
      window.clearInterval(countdown);
    };
  }, [navigate, setActiveZone, setWalkthroughProgress]);

  const zone = getZoneById(activeZone);

  return (
    <div className="min-h-screen bg-[#EDEAE1] text-[#0A0A09] flex flex-col select-none">
      {/* Large-format Reception Touch Status Header */}
      <header className="border-b border-[#0A0A09] px-6 md:px-10 h-20 flex items-center justify-between gap-4 bg-[#EDEAE1]">
        <div className="flex items-center gap-5">
          <span className="ina-logo-mark font-editorial text-2xl font-semibold tracking-tight uppercase">
            INA MUSEUM
          </span>
          <span className="hidden md:inline font-archival text-xs uppercase tracking-[0.16em] text-[#4A4944]">
            Reception Touch Wayfinder · {clockText} IST
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Inactivity reset badge */}
          <button
            type="button"
            onClick={() => setSecondsLeft(INACTIVITY_RESET_SECONDS)}
            title="Touch to keep kiosk session active"
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#0A0A09] font-archival text-[11px] uppercase tracking-[0.14em] cursor-pointer hover:bg-[#E3DFD4]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Auto-Reset {secondsLeft}s</span>
          </button>

          {/* Large touch language toggle */}
          <div className="flex border border-[#0A0A09]">
            {LANG_OPTIONS.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLanguage(item.code)}
                className={`px-4 py-2.5 font-archival text-xs tracking-wider transition-colors cursor-pointer ${
                  language === item.code
                    ? 'bg-[#0A0A09] text-[#EDEAE1]'
                    : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <Link
            to="/"
            className="inline-flex items-center justify-center w-11 h-11 border border-[#0A0A09] hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors"
            aria-label="Return home"
          >
            <Home className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Main Split Touch Surface */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Live 3D Isometric Floor Plan */}
        <section className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[#0A0A09] min-h-[380px] lg:min-h-0 flex flex-col">
          <div className="flex-1 relative min-h-[360px]">
            <IsometricFloorPlan3D
              variant="embedded"
              onOpenSafety={() => setSafetyOpen(true)}
            />
          </div>

          {/* Large touch zone selector bar */}
          <div className="grid grid-cols-4 sm:grid-cols-7 border-t border-[#0A0A09] bg-[#0A0A09] gap-px">
            {MUSEUM_ZONES.map((z) => {
              const isSelected = z.id === activeZone;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => {
                    setActiveZone(z.id);
                    setWalkthroughProgress(z.teleportT);
                  }}
                  className={`py-4 px-2 font-archival text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0A0A09] text-[#EDEAE1] font-bold'
                      : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
                  }`}
                >
                  <div>{z.code}</div>
                  <div className="text-[9px] opacity-65 mt-0.5 truncate">
                    {z.bounds.width.toFixed(0)}×{z.bounds.depth.toFixed(0)}m
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Active Zone Briefing & Large Hardware Route Launchers */}
        <section className="lg:col-span-5 p-6 md:p-10 flex flex-col justify-between gap-8">
          <div>
            <div className="flex items-center justify-between font-archival text-xs uppercase tracking-[0.16em] text-[#4A4944] mb-4">
              <span>Selected Gallery · {zone.code}</span>
              <span>{zone.historicalDateRange}</span>
            </div>

            <h1 className="font-editorial text-4xl md:text-5xl font-normal leading-[1.06] tracking-tight mb-3">
              {zone.name[language]}
            </h1>
            <p className="font-editorial italic text-lg text-[#4A4944] mb-5">
              {zone.subtitle[language]}
            </p>
            <p className="font-ui text-base leading-relaxed">
              {zone.summary[language]}
            </p>

            {/* Zone exhibits quick ledger */}
            <div className="mt-7 border-t border-l border-[#0A0A09]">
              {zone.exhibits.map((ex) => (
                <div
                  key={ex.id}
                  className="p-4 border-r border-b border-[#0A0A09] flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-archival text-[10px] uppercase tracking-[0.14em] text-[#4A4944]">
                      {ex.catalogCode} · {ex.dateLabel}
                    </div>
                    <div className="font-editorial text-lg leading-snug">
                      {ex.title[language]}
                    </div>
                  </div>
                  {ex.media.isOverhead && (
                    <span className="font-archival text-[9px] uppercase tracking-[0.14em] bg-[#0A0A09] text-[#EDEAE1] px-2 py-1 shrink-0">
                      Overhead
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Large Touch Hit Targets for Direct Route Launch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to="/walkthrough"
              onClick={() => setWalkthroughProgress(zone.teleportT)}
              className="sm:col-span-2 py-5 px-6 bg-[#0A0A09] text-[#EDEAE1] hover:bg-[#22211e] transition-colors flex items-center justify-between"
            >
              <span className="inline-flex items-center gap-3 font-archival text-xs uppercase tracking-[0.14em]">
                <Compass className="w-5 h-5" />
                Open {zone.code} in 3D Walkthrough
              </span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              to="/book"
              className="py-5 px-5 border border-[#0A0A09] hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors flex items-center justify-between"
            >
              <span className="inline-flex items-center gap-2.5 font-archival text-xs uppercase tracking-[0.14em]">
                <BookOpen className="w-4 h-4" />
                Book Folio
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/hologram"
              className="py-5 px-5 border border-[#0A0A09] hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors flex items-center justify-between"
            >
              <span className="inline-flex items-center gap-2.5 font-archival text-xs uppercase tracking-[0.14em]">
                <Box className="w-4 h-4" />
                Hologram
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      <SafetyBriefingModal
        open={safetyOpen}
        onClose={() => setSafetyOpen(false)}
      />
    </div>
  );
}
