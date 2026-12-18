import { useEffect, useState } from 'react';
import { Play, X } from 'lucide-react';
import type { CollectionRelic } from '../data/relicsCollection';
import { useMuseumStore } from '../store/useMuseumStore';

interface ArchivalDossierModalProps {
  relic: CollectionRelic | null;
  onClose: () => void;
}

export function ArchivalDossierModal({ relic, onClose }: ArchivalDossierModalProps) {
  const language = useMuseumStore((s) => s.language);
  const [filmOpen, setFilmOpen] = useState(false);

  useEffect(() => {
    setFilmOpen(false);
  }, [relic?.id]);

  useEffect(() => {
    if (!relic) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [relic, onClose]);

  if (!relic) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0A0A09]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-xl h-full bg-[#EDEAE1] text-[#0A0A09] border-l border-[#0A0A09] overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-[#EDEAE1] border-b border-[#0A0A09] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 font-archival text-[11px] uppercase tracking-[0.14em]">
            <span>Archival Dossier</span>
            <span className="opacity-50">/</span>
            <span>{relic.accessionCode}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close archival dossier"
            className="p-1.5 border border-[#0A0A09] hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8 flex-1 flex flex-col gap-6">
          {/* Artifact visual frame */}
          <div className="border border-[#0A0A09] bg-[#E3DFD4] aspect-[16/10] flex flex-col justify-between p-5 relative overflow-hidden">
            {relic.photoUrl ? (
              <img
                src={relic.photoUrl}
                alt={relic.title[language]}
                className="w-full h-full object-cover absolute inset-0"
              />
            ) : (
              <>
                <div className="flex items-center justify-between font-archival text-[11px] uppercase tracking-[0.14em] opacity-70">
                  <span>Plate · {relic.zoneCode}</span>
                  <span>{relic.dateLabel}</span>
                </div>
                <div className="my-auto text-center">
                  <div className="font-archival text-xs tracking-[0.2em] uppercase opacity-50 mb-2">
                    Archival Photography Slot
                  </div>
                  <div className="font-editorial text-2xl italic opacity-80">
                    {relic.accessionCode}
                  </div>
                </div>
                <div className="font-archival text-[10px] uppercase tracking-[0.12em] opacity-60">
                  {relic.dimensions}
                </div>
              </>
            )}
          </div>

          {/* Title & metadata */}
          <div className="border-b border-[#0A0A09] pb-5">
            <div className="font-archival text-[11px] uppercase tracking-[0.14em] text-[#4A4944] mb-2">
              Zone {relic.zoneCode} · {relic.material}
            </div>
            <h2
              id="dossier-title"
              className="font-editorial text-3xl font-normal leading-tight"
            >
              {relic.title[language]}
            </h2>
            <p className="font-ui text-sm leading-relaxed text-[#4A4944] mt-3">
              {relic.shortCaption[language]}
            </p>
          </div>

          {/* Provenance */}
          <div>
            <h3 className="font-archival text-[11px] uppercase tracking-[0.14em] mb-2">
              Provenance &amp; Historical Record
            </h3>
            <p className="font-ui text-sm leading-relaxed">
              {relic.provenance[language]}
            </p>
          </div>

          {/* Technical ledger */}
          <div className="grid grid-cols-2 border-t border-l border-[#0A0A09] text-xs">
            <div className="p-3 border-r border-b border-[#0A0A09]">
              <div className="font-archival text-[10px] uppercase tracking-[0.12em] text-[#4A4944] mb-1">
                Accession ID
              </div>
              <div className="font-archival">{relic.accessionCode}</div>
            </div>
            <div className="p-3 border-r border-b border-[#0A0A09]">
              <div className="font-archival text-[10px] uppercase tracking-[0.12em] text-[#4A4944] mb-1">
                Date
              </div>
              <div className="font-archival">{relic.dateLabel}</div>
            </div>
            <div className="p-3 border-r border-b border-[#0A0A09]">
              <div className="font-archival text-[10px] uppercase tracking-[0.12em] text-[#4A4944] mb-1">
                Dimensions
              </div>
              <div className="font-ui">{relic.dimensions}</div>
            </div>
            <div className="p-3 border-r border-b border-[#0A0A09]">
              <div className="font-archival text-[10px] uppercase tracking-[0.12em] text-[#4A4944] mb-1">
                Conservation
              </div>
              <div className="font-ui">{relic.condition}</div>
            </div>
          </div>

          {/* Watch Short Film video slot */}
          <div className="mt-auto pt-2">
            {!filmOpen ? (
              <button
                type="button"
                onClick={() => setFilmOpen(true)}
                className="w-full py-3.5 px-5 bg-[#0A0A09] text-[#EDEAE1] hover:bg-[#1e1e1c] transition-colors flex items-center justify-between cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5 font-archival text-xs uppercase tracking-[0.14em]">
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Watch Short Film
                </span>
                <span className="font-archival text-[11px] opacity-75">
                  {relic.filmTitle} · {relic.filmDuration}
                </span>
              </button>
            ) : (
              <div className="border border-[#0A0A09] bg-[#000000] text-[#EDEAE1] aspect-video flex flex-col justify-between p-5">
                <div className="flex items-center justify-between font-archival text-[10px] uppercase tracking-[0.14em] opacity-70">
                  <span>{relic.filmTitle}</span>
                  <button
                    type="button"
                    onClick={() => setFilmOpen(false)}
                    className="underline cursor-pointer"
                  >
                    Close Reel
                  </button>
                </div>
                {relic.videoUrl ? (
                  <video
                    src={relic.videoUrl}
                    controls
                    autoPlay
                    className="w-full h-full object-contain mt-2"
                  />
                ) : (
                  <div className="my-auto text-center">
                    <Play className="w-8 h-8 mx-auto mb-3 opacity-60" />
                    <div className="font-archival text-xs uppercase tracking-[0.16em] opacity-85">
                      Short Film Video Slot ({relic.filmDuration})
                    </div>
                    <div className="font-ui text-xs opacity-55 mt-1">
                      Drop-in real archival reel via videoUrl in relicsCollection.ts
                    </div>
                  </div>
                )}
                <div className="font-archival text-[10px] uppercase tracking-[0.12em] opacity-50">
                  INA Museum Audio-Visual Archive · Moirang
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
