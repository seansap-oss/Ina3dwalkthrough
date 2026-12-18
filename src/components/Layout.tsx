import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useMuseumStore, type MuseumLanguage } from '../store/useMuseumStore';
import { MUSEUM_DIMENSIONS } from '../data/museumManifest';

interface LayoutProps {
  children: ReactNode;
  forceProjection?: boolean;
}

const NAV_ITEMS = [
  { to: '/', label: 'Index' },
  { to: '/walkthrough', label: '3D Walkthrough' },
  { to: '/book', label: 'Interactive Book' },
  { to: '/hologram', label: 'Hologram' },
  { to: '/kiosk', label: 'Kiosk' },
] as const;

const LANGUAGES: MuseumLanguage[] = ['EN', 'HI', 'MEI', 'JA'];

export function Layout({ children, forceProjection = false }: LayoutProps) {
  const language = useMuseumStore((s) => s.language);
  const setLanguage = useMuseumStore((s) => s.setLanguage);
  const projectionMode = useMuseumStore((s) => s.projectionMode);
  const toggleProjectionMode = useMuseumStore((s) => s.toggleProjectionMode);

  const isProjection = forceProjection || projectionMode;

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isProjection ? 'projection-canvas' : 'bg-[#EDEAE1] text-[#0A0A09]'
      }`}
    >
      {/* Top archival header */}
      <header
        className={`sticky top-0 z-40 border-b ${
          isProjection
            ? 'border-[#EDEAE1]/25 bg-[#000000]/95'
            : 'border-[#0A0A09] bg-[#EDEAE1]/95'
        } backdrop-blur-[2px]`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          {/* Strictly the only place #8B1A1A brand red is used */}
          <NavLink
            to="/"
            className="flex items-baseline gap-3 shrink-0 group focus:outline-none"
          >
            <span className="ina-logo-mark font-editorial text-xl font-semibold tracking-tight uppercase leading-none">
              INA MUSEUM
            </span>
            <span
              className={`font-archival text-[11px] uppercase tracking-[0.14em] ${
                isProjection ? 'text-[#EDEAE1]/70' : 'text-[#0A0A09]/70'
              }`}
            >
              Moirang · 1944
            </span>
          </NavLink>

          {/* Navigation links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `font-ui text-xs uppercase tracking-[0.12em] py-1 border-b transition-colors ${
                    isActive
                      ? isProjection
                        ? 'border-[#EDEAE1] text-[#EDEAE1]'
                        : 'border-[#0A0A09] text-[#0A0A09] font-medium'
                      : isProjection
                        ? 'border-transparent text-[#EDEAE1]/60 hover:text-[#EDEAE1]'
                        : 'border-transparent text-[#0A0A09]/65 hover:text-[#0A0A09]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right controls: language & projection mode */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`flex border ${
                isProjection ? 'border-[#EDEAE1]/40' : 'border-[#0A0A09]'
              }`}
              role="group"
              aria-label="Language selector"
            >
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2 py-1 font-archival text-[11px] tracking-wider transition-colors cursor-pointer ${
                    language === lang
                      ? isProjection
                        ? 'bg-[#EDEAE1] text-[#000000]'
                        : 'bg-[#0A0A09] text-[#EDEAE1]'
                      : isProjection
                        ? 'text-[#EDEAE1]/75 hover:text-[#EDEAE1]'
                        : 'text-[#0A0A09]/75 hover:text-[#0A0A09]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleProjectionMode}
              title="Toggle projection canvas mode"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-archival text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                isProjection
                  ? 'border-[#EDEAE1]/40 text-[#EDEAE1] hover:bg-[#EDEAE1] hover:text-[#000000]'
                  : 'border-[#0A0A09] text-[#0A0A09] hover:bg-[#0A0A09] hover:text-[#EDEAE1]'
              }`}
            >
              {isProjection ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {isProjection ? 'Paper' : 'Proj'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main page content */}
      <main className="flex-1">{children}</main>

      {/* Archival footer */}
      <footer
        className={`border-t ${
          isProjection
            ? 'border-[#EDEAE1]/25 bg-[#000000]'
            : 'border-[#0A0A09] bg-[#EDEAE1]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-archival text-[11px] uppercase tracking-[0.12em]">
            <Monitor className="w-3.5 h-3.5" />
            <span>
              INA Museum, Moirang · Manipur, India · {MUSEUM_DIMENSIONS.widthMeters.toFixed(1)}m ×{' '}
              {MUSEUM_DIMENSIONS.depthMeters.toFixed(1)}m ({MUSEUM_DIMENSIONS.totalAreaSqm} m²)
            </span>
          </div>
          <div className="font-archival text-[11px] uppercase tracking-[0.12em] opacity-70">
            Stage 1 · Scaffold, Design System &amp; Manifest
          </div>
        </div>
      </footer>
    </div>
  );
}
