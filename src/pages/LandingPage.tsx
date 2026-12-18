import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Navigation } from 'lucide-react';
import { MUSEUM_ZONES } from '../data/museumManifest';
import {
  COLLECTION_RELICS,
  MANIPURI_FIGHTERS,
  type CollectionRelic,
} from '../data/relicsCollection';
import { ArchivalDossierModal } from '../components/ArchivalDossierModal';
import { IsometricFloorPlan3D } from '../components/IsometricFloorPlan3D';
import { SafetyBriefingModal } from '../components/SafetyBriefingModal';
import { LANGUAGE_ORDER, useMuseumStore } from '../store/useMuseumStore';

const LANGUAGE_LABELS = LANGUAGE_ORDER;

export function LandingPage() {
  const language = useMuseumStore((s) => s.language);
  const setLanguage = useMuseumStore((s) => s.setLanguage);
  const activeZone = useMuseumStore((s) => s.activeZone);
  const projectionMode = useMuseumStore((s) => s.projectionMode);
  const setProjectionMode = useMuseumStore((s) => s.setProjectionMode);

  const [selectedRelic, setSelectedRelic] = useState<CollectionRelic | null>(null);
  const [safetyOpen, setSafetyOpen] = useState(false);

  useEffect(()=>{
    if(window.location.hash==='#zones') document.getElementById('zones')?.scrollIntoView();
  },[]);

  // Allow ESC key to exit full-screen Projection Mode
  useEffect(() => {
    if (!projectionMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProjectionMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [projectionMode, setProjectionMode]);

  // Pitch-black projection canvas hiding all UI chrome
  if (projectionMode) {
    return (
      <div
        className="fixed inset-0 z-50 bg-[#000000] text-[#EDEAE1] flex flex-col items-center justify-center p-8 cursor-pointer select-none"
        onClick={() => setProjectionMode(false)}
        role="region"
        aria-label="Projection Mode Canvas"
      >
        <div className="max-w-3xl text-center">
          <div className="font-archival text-xs tracking-[0.28em] uppercase opacity-50 mb-8">
            14 · 04 · 1944
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-normal tracking-tight leading-[1.08] opacity-90">
            First Free Soil of India
          </h1>
          <div className="font-archival text-[11px] tracking-[0.22em] uppercase opacity-40 mt-10">
            Moirang · Manipur · 24.0m × 16.2m Projection Canvas
          </div>
        </div>
        <div className="fixed bottom-6 font-archival text-[10px] tracking-[0.2em] uppercase opacity-30">
          Press ESC or click to exit
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EDEAE1] text-[#0A0A09] overflow-x-clip">
      {/* =================================================================
          1. FULL-BLEED OPENING HERO + BORDERLESS FLOATING HEADER
          No background bar, no box container, no bottom border under header
         ================================================================= */}
      <section className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#EDEAE1]">
        {/* Subtle full-bleed architectural hero backdrop visual */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 72% 48%, rgba(10,10,9,0.08) 0%, rgba(237,234,225,0) 54%), linear-gradient(125deg, #EDEAE1 0%, #E5E1D6 52%, #DDD8CB 100%)',
          }}
        />
        {/* Crisp architectural crosshairs / floorplan grid watermark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.11]"
        >
          <g stroke="#0A0A09" strokeWidth="0.75" fill="none">
            <rect x="64" y="132" width="1312" height="636" />
            <line x1="64" y1="450" x2="1376" y2="450" strokeDasharray="6 8" />
            <line x1="720" y1="132" x2="720" y2="768" strokeDasharray="6 8" />
            <path d="M 880 132 A 260 260 0 0 1 1140 392" />
            <path d="M 880 132 A 360 360 0 0 1 1240 492" opacity="0.5" />
            <rect x="980" y="510" width="240" height="170" />
            <line x1="980" y1="544" x2="1220" y2="544" />
            <line x1="980" y1="578" x2="1220" y2="578" />
            <line x1="980" y1="612" x2="1220" y2="612" />
            <line x1="980" y1="646" x2="1220" y2="646" />
          </g>
        </svg>

        {/* Borderless floating header */}
        <header className="relative z-20 w-full px-6 md:px-12 pt-7 pb-4">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
            {/* Sole red brand anchor (#8B1A1A) */}
            <Link
              to="/"
              className="ina-logo-mark font-editorial text-xl md:text-2xl font-semibold tracking-tight uppercase leading-none whitespace-nowrap"
            >
              INA MUSEUM
            </Link>

            {/* Floating solid black nav links */}
            <nav
              aria-label="Primary"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[#0A0A09]"
            >
              <a
                href="#visit"
                className="font-ui text-[11px] font-medium uppercase tracking-[0.14em] hover:opacity-60 transition-opacity whitespace-nowrap"
              >
                VISIT
              </a>
              <a
                href="#zones"
                className="font-ui text-[11px] font-medium uppercase tracking-[0.14em] hover:opacity-60 transition-opacity whitespace-nowrap"
              >
                THE 7 ZONES
              </a>
              <a
                href="#collection"
                className="font-ui text-[11px] font-medium uppercase tracking-[0.14em] hover:opacity-60 transition-opacity whitespace-nowrap"
              >
                COLLECTION
              </a>
              <Link
                to="/walkthrough"
                className="font-ui text-[11px] font-medium uppercase tracking-[0.14em] hover:opacity-60 transition-opacity whitespace-nowrap"
              >
                3D WALKTHROUGH
              </Link>
              <Link
                to="/book"
                className="font-ui text-[11px] font-medium uppercase tracking-[0.14em] hover:opacity-60 transition-opacity whitespace-nowrap"
              >
                ARCHIVES
              </Link>
              <Link
                to="/hologram"
                className="font-ui text-[11px] font-medium uppercase tracking-[0.14em] hover:opacity-60 transition-opacity whitespace-nowrap"
              >
                AV THEATRE
              </Link>

              {/* Inline language switcher */}
              <div
                className="flex items-center gap-1.5 font-archival text-[11px] tracking-wider pl-1"
                role="group"
                aria-label="Language"
              >
                {LANGUAGE_LABELS.map((item, idx) => (
                  <span key={item.code} className="inline-flex items-center gap-1.5">
                    {idx > 0 && <span className="opacity-35">|</span>}
                    <button
                      type="button"
                      onClick={() => setLanguage(item.code)}
                      className={`cursor-pointer transition-opacity ${
                        language === item.code
                          ? 'font-bold underline underline-offset-4'
                          : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  </span>
                ))}
              </div>
            </nav>
          </div>
        </header>

        {/* Hero core editorial block */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 md:px-12 py-16 md:py-24">
          <div className="max-w-4xl">
            <p className="font-archival text-xs md:text-sm tracking-[0.26em] text-[#0A0A09] mb-6">
              14 · 04 · 1944
            </p>
            <h1 className="font-editorial text-[clamp(2.8rem,6.8vw,6.2rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[#0A0A09]">
              Where the Tricolour
              <br />
              First Rose on Free Soil.
            </h1>
            <p className="font-ui text-base md:text-lg leading-relaxed text-[#4A4944] max-w-xl mt-8">
              An archival sanctuary and spatial digital twin of the Indian National
              Army Headquarters at Moirang, Manipur — preserving the campaign,
              voices, and relics of the Azad Hind Fauj.
            </p>

            {/* Primary CTA & discrete projection toggle */}
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                to="/walkthrough"
                className="font-archival text-xs md:text-[13px] tracking-[0.14em] uppercase text-[#0A0A09] border-b border-[#0A0A09] pb-1 hover:opacity-65 transition-opacity inline-flex items-center gap-2"
              >
                <span>[ ENTER 3D WALKTHROUGH → ]</span>
              </Link>
              <button
                type="button"
                onClick={() => setProjectionMode(true)}
                className="font-archival text-[11px] tracking-[0.14em] uppercase text-[#0A0A09]/70 hover:text-[#0A0A09] transition-colors cursor-pointer"
              >
                [ PROJECTION MODE ]
              </button>
            </div>
          </div>
        </div>

        {/* Bottom hero datum strip */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 md:px-12 pb-8 flex flex-wrap items-end justify-between gap-4 font-archival text-[11px] uppercase tracking-[0.14em] text-[#0A0A09]/70">
          <span>24.5041° N · 93.7676° E — Moirang, Manipur</span>
          <span>Ground Floor Archive · 24.0m × 16.2m · 7 Zones</span>
        </div>
      </section>

      {/* =================================================================
          2. WAYFINDER SECTION — 3D ISOMETRIC FLOOR PLAN PLACEHOLDER
         ================================================================= */}
      <section
        id="zones"
        className="border-t border-[#0A0A09] px-6 md:px-12 py-20 md:py-24"
      >
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="font-archival text-[11px] uppercase tracking-[0.18em] text-[#4A4944] mb-3">
                Spatial Wayfinder · Interactive 3D Model
              </p>
              <h2 className="font-editorial text-3xl md:text-5xl font-normal tracking-tight">
                The 7 Zones &amp; Isometric Floor Plan
              </h2>
            </div>
            <Link
              to={`/walkthrough?zone=${activeZone}`}
              className="font-archival text-xs uppercase tracking-[0.14em] border border-[#0A0A09] px-4 py-2.5 hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors inline-flex items-center gap-2 self-start md:self-auto"
            >
              <span>Launch Walkthrough</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#0A0A09]">
            {/* Live 3D Isometric Floor Plan (SketchUp / AutoCAD Orbitable Three.js Model) */}
            <div className="lg:col-span-8 bg-[#E3DFD4] border-b lg:border-b-0 lg:border-r border-[#0A0A09] h-[340px] sm:h-[440px] md:h-[500px] lg:h-auto lg:min-h-[500px] relative">
              <IsometricFloorPlan3D
                className="lg:absolute lg:inset-0"
                variant="embedded"
                onOpenSafety={() => setSafetyOpen(true)}
              />
            </div>

            {/* Active Zone Detail Panel */}
            <div className="lg:col-span-4 p-6 md:p-8 flex flex-col justify-between bg-[#EDEAE1]">
              {(() => {
                const current =
                  MUSEUM_ZONES.find((z) => z.id === activeZone) ?? MUSEUM_ZONES[0];
                return (
                  <>
                    <div>
                      <div className="font-archival text-[11px] uppercase tracking-[0.16em] text-[#4A4944] mb-3">
                        Selected Zone · {current.code} · {current.historicalDateRange}
                      </div>
                      <h3 className="font-editorial text-3xl font-normal leading-tight mb-2">
                        {current.name[language]}
                      </h3>
                      <p className="font-editorial italic text-base text-[#4A4944] mb-5">
                        {current.subtitle[language]}
                      </p>
                      <p className="font-ui text-sm leading-relaxed">
                        {current.summary[language]}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#0A0A09]/30">
                      <p className="font-ui text-sm leading-relaxed mb-3">Drag to rotate. Scroll or pinch to zoom. Select a number to explore a zone.</p>
                      <Link
                        to={'/walkthrough?zone=' + current.id}
                        className="inline-flex items-center gap-2 font-archival text-xs uppercase tracking-wider text-[#842d23] hover:underline py-2"
                      >
                        Start in {current.code} <ArrowRight size={16} />
                      </Link>
                    </div>
                    <div className="mt-5 pt-5 border-t border-[#0A0A09] font-archival text-[11px] space-y-2">
                      <div className="flex justify-between">
                        <span className="text-[#4A4944]">ORIGIN (X, Z)</span>
                        <span>
                          {current.bounds.x.toFixed(1)}m, {current.bounds.z.toFixed(1)}m
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A4944]">FOOTPRINT</span>
                        <span>
                          {current.bounds.width.toFixed(1)}m × {current.bounds.depth.toFixed(1)}m
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A4944]">EXHIBITS</span>
                        <span>{current.exhibits.length} cataloged</span>
                      </div>
                      {current.seatCount && (
                        <div className="flex justify-between">
                          <span className="text-[#4A4944]">CAPACITY</span>
                          <span>{current.seatCount} seats</span>
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          3. RELICS IN THE COLLECTION — HORIZONTAL GALLERY STRIP
         ================================================================= */}
      <section
        id="collection"
        className="border-t border-[#0A0A09] py-20 md:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-archival text-[11px] uppercase tracking-[0.18em] text-[#4A4944] mb-3">
              Archival Vault · Click Any Plate for Dossier
            </p>
            <h2 className="font-editorial text-3xl md:text-5xl font-normal tracking-tight">
              Relics in the Collection
            </h2>
          </div>
          <span className="font-archival text-[11px] uppercase tracking-[0.14em] text-[#4A4944]">
            Scroll Horizontally →
          </span>
        </div>

        <div className="overflow-x-auto pb-4">
          <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex gap-0 min-w-max">
            {COLLECTION_RELICS.map((relic, index) => (
              <button
                key={relic.id}
                type="button"
                onClick={() => setSelectedRelic(relic)}
                className={`w-[300px] sm:w-[340px] shrink-0 text-left border border-[#0A0A09] ${
                  index > 0 ? 'border-l-0' : ''
                } bg-[#EDEAE1] hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors p-6 flex flex-col justify-between group cursor-pointer`}
              >
                <div>
                  <div className="flex items-center justify-between font-archival text-[10px] uppercase tracking-[0.14em] opacity-70 mb-5">
                    <span>{relic.accessionCode}</span>
                    <span>{relic.zoneCode} · {relic.dateLabel}</span>
                  </div>

                  {/* Archival image slot */}
                  <div className="aspect-[4/3] border border-current/25 bg-[#E3DFD4] group-hover:bg-[#1a1a18] mb-5 flex flex-col items-center justify-center p-4 text-center transition-colors">
                    <span className="font-archival text-[10px] uppercase tracking-[0.18em] opacity-55">
                      Plate {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="font-editorial italic text-xl mt-1 opacity-80">
                      {relic.accessionCode}
                    </span>
                  </div>

                  <h3 className="font-editorial text-2xl font-normal leading-snug mb-2">
                    {relic.title[language]}
                  </h3>
                  <p className="font-ui text-xs leading-relaxed opacity-75">
                    {relic.shortCaption[language]}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-current/20 flex items-center justify-between font-archival text-[10px] uppercase tracking-[0.14em]">
                  <span>Open Archival Dossier</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          4. VOICES OF MANIPUR — #141413 DARK BAND
         ================================================================= */}
      <section className="bg-[#141413] text-[#EDEAE1] border-t border-[#0A0A09] px-6 md:px-12 py-24 md:py-28">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-[#EDEAE1]/20">
            <div className="lg:col-span-5">
              <p className="font-archival text-[11px] uppercase tracking-[0.2em] text-[#EDEAE1]/60 mb-4">
                Roll of Honour · Moirang, 1944
              </p>
              <h2 className="font-editorial text-4xl md:text-5xl font-normal tracking-tight leading-[1.08]">
                Voices of Manipur
              </h2>
              <p className="font-ui text-sm md:text-base leading-relaxed text-[#EDEAE1]/75 mt-6">
                Remembering the historic convergence of the Azad Hind Fauj and the
                people of Moirang — led by Colonel Shaukat Ali Malik and Mairembam
                Koireng Singh, alongside the 17 Manipuri INA freedom fighters who
                sheltered, guided, and fought for the provisional government.
              </p>
            </div>

            {/* Key leaders & Rani of Jhansi Regiment callouts */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#EDEAE1]/20">
              <div className="p-6 border-r border-b border-[#EDEAE1]/20">
                <div className="font-archival text-[10px] uppercase tracking-[0.16em] text-[#EDEAE1]/55 mb-2">
                  Bahadur Group Commander
                </div>
                <div className="font-editorial text-2xl font-normal">
                  Col. Shaukat Ali Malik
                </div>
                <p className="font-ui text-xs leading-relaxed text-[#EDEAE1]/70 mt-2">
                  Hoisted the leaping-tiger tricolour at Moirang Kangla on 14 April
                  1944, declaring the first liberated Indian mainland sector.
                </p>
              </div>
              <div className="p-6 border-r border-b border-[#EDEAE1]/20">
                <div className="font-archival text-[10px] uppercase tracking-[0.16em] text-[#EDEAE1]/55 mb-2">
                  Moirang HQ &amp; State Leader
                </div>
                <div className="font-editorial text-2xl font-normal">
                  Mairembam Koireng Singh
                </div>
                <p className="font-ui text-xs leading-relaxed text-[#EDEAE1]/70 mt-2">
                  Coordinated local resistance and offered his residence as the
                  operational seat of the INA headquarters at Moirang.
                </p>
              </div>
              <div className="p-6 border-r border-b border-[#EDEAE1]/20 sm:col-span-2">
                <div className="font-archival text-[10px] uppercase tracking-[0.16em] text-[#EDEAE1]/55 mb-2">
                  Rani of Jhansi Regiment · Manipuri Volunteers
                </div>
                <div className="font-editorial text-xl md:text-2xl font-normal">
                  M. Randhoni Devi &amp; O. Keina Devi
                </div>
                <p className="font-ui text-xs leading-relaxed text-[#EDEAE1]/70 mt-2">
                  Honouring the courage of Manipuri women who served with the Rani
                  of Jhansi Regiment alongside the 17 documented freedom fighters
                  of the Moirang campaign.
                </p>
              </div>
            </div>
          </div>

          {/* 17 Manipuri INA freedom fighters ledger */}
          <div className="pt-12">
            <div className="flex items-baseline justify-between mb-6">
              <h3 className="font-archival text-xs uppercase tracking-[0.18em] text-[#EDEAE1]/70">
                The 17 Manipuri INA Freedom Fighters
              </h3>
              <span className="font-archival text-[10px] uppercase tracking-[0.14em] text-[#EDEAE1]/45">
                Archive Ledger · 01–17
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#EDEAE1]/15">
              {MANIPURI_FIGHTERS.map((fighter) => (
                <div
                  key={fighter.id}
                  className="px-4 py-3.5 border-r border-b border-[#EDEAE1]/15 flex items-baseline justify-between gap-3"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-archival text-[10px] text-[#EDEAE1]/45 shrink-0">
                      {fighter.id}
                    </span>
                    <span className="font-editorial text-base truncate">
                      {fighter.name}
                    </span>
                  </div>
                  <span className="font-archival text-[10px] uppercase tracking-wider text-[#EDEAE1]/55 shrink-0">
                    {fighter.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          5. VISITOR BRIEFING
         ================================================================= */}
      <section
        id="visit"
        className="border-t border-[#0A0A09] px-6 md:px-12 py-20 md:py-24 bg-[#EDEAE1]"
      >
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-12">
            <p className="font-archival text-[11px] uppercase tracking-[0.18em] text-[#4A4944] mb-3">
              Plan Your Visit
            </p>
            <h2 className="font-editorial text-3xl md:text-5xl font-normal tracking-tight">
              Visitor Briefing · Moirang
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[#0A0A09]">
            <div className="p-7 border-r border-b border-[#0A0A09]">
              <Navigation className="w-4 h-4 mb-5 opacity-80" />
              <div className="font-archival text-[11px] uppercase tracking-[0.14em] text-[#4A4944] mb-2">
                Directions
              </div>
              <h3 className="font-editorial text-2xl font-normal mb-2">
                45 km from Imphal
              </h3>
              <p className="font-ui text-sm leading-relaxed text-[#4A4944]">
                Located in Bishnupur district along National Highway 102 (NH-102),
                minutes from the shores of Loktak Lake and Keibul Lamjao National
                Park.
              </p>
            </div>

            <div className="p-7 border-r border-b border-[#0A0A09]">
              <Clock className="w-4 h-4 mb-5 opacity-80" />
              <div className="font-archival text-[11px] uppercase tracking-[0.14em] text-[#4A4944] mb-2">
                Gallery Hours
              </div>
              <h3 className="font-editorial text-2xl font-normal mb-2">
                10:00 – 16:00 IST
              </h3>
              <p className="font-ui text-sm leading-relaxed text-[#4A4944]">
                Open Tuesday through Sunday. Closed on Mondays and designated
                public holidays. Freedom Theatre documentary loops every 30
                minutes.
              </p>
            </div>

            <div className="p-7 border-r border-b border-[#0A0A09]">
              <MapPin className="w-4 h-4 mb-5 opacity-80" />
              <div className="font-archival text-[11px] uppercase tracking-[0.14em] text-[#4A4944] mb-2">
                Coordinates &amp; Terminals
              </div>
              <h3 className="font-editorial text-2xl font-normal mb-2">
                INA Memorial Complex
              </h3>
              <p className="font-ui text-sm leading-relaxed text-[#4A4944]">
                Moirang, Manipur 795133, India. Dedicated digital terminals run at{' '}
                <Link to="/kiosk" className="underline underline-offset-4 text-[#0A0A09]">
                  /kiosk
                </Link>{' '}
                and{' '}
                <Link to="/book" className="underline underline-offset-4 text-[#0A0A09]">
                  /book
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          MONUMENTAL #0A0A09 FOOTER
         ================================================================= */}
      <footer className="bg-[#0A0A09] text-[#EDEAE1] px-6 md:px-12 pt-16 pb-10">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-12 border-b border-[#EDEAE1]/20">
            <div className="font-archival text-[11px] uppercase tracking-[0.16em] text-[#EDEAE1]/65 space-y-1.5">
              <div>Indian National Army Museum · Moirang</div>
              <div>NH-102 · Bishnupur District · Manipur, India</div>
              <div>10:00 – 16:00 IST · 14 April 1944 Heritage Site</div>
            </div>
            <div className="flex flex-wrap gap-6 font-archival text-[11px] uppercase tracking-[0.14em]">
              <Link to="/walkthrough" className="hover:opacity-65 transition-opacity">
                3D Walkthrough
              </Link>
              <Link to="/book" className="hover:opacity-65 transition-opacity">
                Interactive Book
              </Link>
              <Link to="/hologram" className="hover:opacity-65 transition-opacity">
                Hologram
              </Link>
              <Link to="/kiosk" className="hover:opacity-65 transition-opacity">
                Kiosk
              </Link>
              <Link to="/admin" className="hover:opacity-65 transition-opacity">
                Admin CMS
              </Link>
            </div>
          </div>

          {/* Oversized monumental wordmark */}
          <div className="pt-8 pb-4 select-none overflow-hidden">
            <div className="font-editorial text-[clamp(3.2rem,14.5vw,13.5rem)] leading-[0.88] tracking-[-0.03em] font-normal text-[#EDEAE1] whitespace-nowrap">
              INA MUSEUM
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 font-archival text-[10px] uppercase tracking-[0.16em] text-[#EDEAE1]/50">
            <span>Archival Digital Twin · Stage 2 Editorial Landing</span>
            <span>EN / हिं / ꯃꯩꯇꯩꯂꯣꯟ / 日本語</span>
          </div>
        </div>
      </footer>

      {/* Slide-over Archival Dossier Modal */}
      <ArchivalDossierModal
        relic={selectedRelic}
        onClose={() => setSelectedRelic(null)}
      />

      {/* OHS / Health & Safety Briefing Modal */}
      <SafetyBriefingModal
        open={safetyOpen}
        onClose={() => setSafetyOpen(false)}
        showHomeLink={false}
      />
    </div>
  );
}
