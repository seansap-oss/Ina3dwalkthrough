import { useNarration } from './useNarration';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldAlert, Volume2, VolumeX, X } from 'lucide-react';
import { SAFETY_BRIEFING_COPY } from '../data/safetyBriefing';
import { LANGUAGE_ORDER, useMuseumStore } from '../store/useMuseumStore';

interface SafetyBriefingModalProps {
  open: boolean;
  onClose: () => void;
  showHomeLink?: boolean;
}

const LANGS = LANGUAGE_ORDER;

export function SafetyBriefingModal({
  open,
  onClose,
  showHomeLink = true,
}: SafetyBriefingModalProps) {
  const language = useMuseumStore((s) => s.language);
  const setLanguage = useMuseumStore((s) => s.setLanguage);
  const copy = SAFETY_BRIEFING_COPY[language];
  const {
    playing: isSpeaking,
    stop: stopAudio,
    toggle: handleToggleAudio,
    message,
  } = useNarration(open ? 'safety' : undefined, language, copy.spokenScript);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0A0A09]/78 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="safety-briefing-title"
      onClick={() => {
        stopAudio();
        onClose();
      }}
    >
      <div
        className="w-full max-w-xl max-h-[92dvh] overflow-y-auto bg-[#EDEAE1] text-[#0A0A09] border border-[#0A0A09]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Safety Bar (ISO Green Accent solely for OHS clarity) */}
        <div className="bg-[#14532d] text-[#ffffff] px-5 py-3 flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 font-archival text-[11px] uppercase tracking-[0.14em]">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{copy.badge}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onClose();
            }}
            aria-label="Close safety briefing"
            className="p-1 hover:bg-[#166534] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-5">
          {/* Language Switcher */}
          <div className="flex flex-wrap gap-px bg-[#0A0A09] border border-[#0A0A09]">
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                className={`flex-1 py-2 px-2 font-archival text-[11px] tracking-wider cursor-pointer transition-colors ${
                  language === l.code
                    ? 'bg-[#0A0A09] text-[#EDEAE1] font-bold'
                    : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <h2
            id="safety-briefing-title"
            className="font-editorial text-3xl font-normal leading-tight"
          >
            {copy.title}
          </h2>

          <ul className="space-y-3 border-t border-b border-[#0A0A09]/25 py-4">
            {copy.lines.map((line, i) => (
              <li key={i} className="flex items-start gap-3 font-ui text-sm leading-relaxed">
                <span className="font-archival text-[11px] bg-[#14532d] text-[#ffffff] px-1.5 py-0.5 mt-0.5 shrink-0">
                  0{i + 1}
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>

          {/* Audio readout + Proceed controls */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleToggleAudio}
              className="flex-1 py-3 px-4 border border-[#0A0A09] hover:bg-[#E3DFD4] transition-colors inline-flex items-center justify-center gap-2 font-archival text-xs uppercase tracking-[0.12em] cursor-pointer"
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>Stop Audio</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>{copy.playBtn}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                stopAudio();
                onClose();
              }}
              className="flex-1 py-3 px-4 bg-[#0A0A09] text-[#EDEAE1] hover:bg-[#22211e] transition-colors inline-flex items-center justify-center gap-2 font-archival text-xs uppercase tracking-[0.12em] cursor-pointer"
            >
              <span>{copy.skipBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-archival text-[10px] uppercase tracking-[0.12em] text-[#4A4944]">
            <span role="status">{message}</span>
            {showHomeLink && (
              <Link
                to="/"
                onClick={stopAudio}
                className="underline underline-offset-4 text-[#0A0A09]"
              >
                Main Website
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
