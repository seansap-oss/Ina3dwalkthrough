import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useMuseumStore } from '../store/useMuseumStore';
import { getZoneById } from '../data/museumManifest';

interface RoutePlaceholderProps {
  routePath: string;
  stageTag: string;
  title: string;
  subtitle: string;
  zoneId?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  isProjectionRoute?: boolean;
}

export function RoutePlaceholder({
  routePath,
  stageTag,
  title,
  subtitle,
  zoneId,
  isProjectionRoute = false,
}: RoutePlaceholderProps) {
  const language = useMuseumStore((s) => s.language);
  const storeActiveZone = useMuseumStore((s) => s.activeZone);
  const projectionMode = useMuseumStore((s) => s.projectionMode);

  const isDark = isProjectionRoute || projectionMode;
  const borderClass = isDark ? 'border-[#EDEAE1]/25' : 'border-[#0A0A09]';
  const mutedText = isDark ? 'text-[#EDEAE1]/70' : 'text-[#4A4944]';
  const zone = getZoneById(zoneId ?? storeActiveZone);

  return (
    <div className="max-w-5xl mx-auto px-6 py-16 md:py-24">
      <Link
        to="/"
        className={`inline-flex items-center gap-2 font-archival text-[11px] uppercase tracking-[0.14em] mb-10 border-b pb-1 ${
          isDark
            ? 'border-[#EDEAE1]/40 text-[#EDEAE1]/80 hover:text-[#EDEAE1]'
            : 'border-[#0A0A09]/40 text-[#0A0A09]/80 hover:text-[#0A0A09]'
        }`}
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Index
      </Link>

      <div className={`border ${borderClass} p-8 md:p-12`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <span className={`font-archival text-xs uppercase tracking-[0.16em] ${mutedText}`}>
            Route {routePath}
          </span>
          <span
            className={`font-archival text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 border ${borderClass}`}
          >
            {stageTag}
          </span>
        </div>

        <h1 className="font-editorial text-4xl md:text-5xl font-normal tracking-tight mb-4">
          {title}
        </h1>
        <p className={`font-ui text-base md:text-lg leading-relaxed max-w-2xl mb-10 ${mutedText}`}>
          {subtitle}
        </p>

        <div className={`pt-8 border-t ${borderClass} grid grid-cols-1 sm:grid-cols-3 gap-6`}>
          <div>
            <div className={`font-archival text-[11px] uppercase tracking-[0.14em] mb-1 ${mutedText}`}>
              Linked Zone
            </div>
            <div className="font-editorial text-lg">
              {zone.code} · {zone.name[language]}
            </div>
          </div>
          <div>
            <div className={`font-archival text-[11px] uppercase tracking-[0.14em] mb-1 ${mutedText}`}>
              Footprint
            </div>
            <div className="font-archival text-sm">
              {zone.bounds.width.toFixed(1)}m × {zone.bounds.depth.toFixed(1)}m
            </div>
          </div>
          <div>
            <div className={`font-archival text-[11px] uppercase tracking-[0.14em] mb-1 ${mutedText}`}>
              Canvas Surface
            </div>
            <div className="font-archival text-sm">
              {isDark ? '#000000 Projection' : '#EDEAE1 Archival Paper'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
