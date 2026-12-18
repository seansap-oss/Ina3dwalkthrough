import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Maximize2, Minimize2, Play, Volume2, VolumeX, X } from 'lucide-react';
import { ZONE_COLORS, type InteractiveArtifact } from '../data/interactiveArtifacts';
import { useMuseumStore, type MuseumLanguage } from '../store/useMuseumStore';

interface ArtifactStoryModalProps {
  artifact: InteractiveArtifact | null;
  onCloseBackToZone: () => void;
}

const LANGS: { code: MuseumLanguage; label: string }[] = [
  { code: 'EN', label: 'EN' },
  { code: 'MEI', label: 'ꯃꯩꯇꯩꯂꯣꯟ' },
  { code: 'HI', label: 'हिं' },
  { code: 'JA', label: '日本語' },
];

const SPEECH_LANG_MAP: Record<MuseumLanguage, string> = {
  EN: 'en-IN',
  MEI: 'en-IN',
  HI: 'hi-IN',
  JA: 'ja-JP',
};

export function ArtifactStoryModal({
  artifact,
  onCloseBackToZone,
}: ArtifactStoryModalProps) {
  const language = useMuseumStore((s) => s.language);
  const setLanguage = useMuseumStore((s) => s.setLanguage);

  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsAudioPlaying(false);
  };

  // Reset modal state whenever a different artifact opens
  useEffect(() => {
    stopAudio();
    setIsVideoOpen(false);
    setIsVideoFullscreen(false);
  }, [artifact?.id]);

  // ESC behaves strictly two-level: exits fullscreen video FIRST back to popup,
  // then second ESC returns to the current zone!
  useEffect(() => {
    if (!artifact) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (isVideoFullscreen) {
          setIsVideoFullscreen(false);
        } else {
          stopAudio();
          onCloseBackToZone();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [artifact, isVideoFullscreen, onCloseBackToZone]);

  useEffect(() => {
    stopAudio();
  }, [language]);

  if (!artifact) return null;

  const zoneColor = ZONE_COLORS[artifact.zoneId];

  const handleToggleAudio = () => {
    if (isAudioPlaying) {
      stopAudio();
      return;
    }
    const audioPath =
      artifact.audioUrl ?? `/audio/${artifact.id}-${language.toLowerCase()}.mp3`;
    const audio = new Audio(audioPath);
    audioRef.current = audio;
    audio.onended = () => setIsAudioPlaying(false);
    audio.onerror = () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(
          `${artifact.title[language]}. ${artifact.story[language]}`
        );
        utter.lang = SPEECH_LANG_MAP[language];
        utter.rate = 0.96;
        utter.onend = () => setIsAudioPlaying(false);
        utter.onerror = () => setIsAudioPlaying(false);
        setIsAudioPlaying(true);
        window.speechSynthesis.speak(utter);
      } else {
        setIsAudioPlaying(false);
      }
    };
    setIsAudioPlaying(true);
    audio.play().catch(() => {
      audio.onerror?.(new Event('error'));
    });
  };

  // Level 2: Full-Screen Video Overlay — closing ALWAYS returns to the Artifact Popup first!
  if (isVideoFullscreen) {
    return (
      <div
        className="fixed inset-0 z-[70] bg-[#000000] text-[#EDEAE1] flex flex-col justify-between p-5 sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-label="Full screen artifact film"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="font-archival text-xs uppercase tracking-[0.16em] opacity-80">
            Z{artifact.zoneId} · {artifact.filmTitle} ({artifact.filmDuration})
          </div>
          <button
            type="button"
            onClick={() => setIsVideoFullscreen(false)}
            className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#EDEAE1]/50 bg-[#000000] hover:bg-[#EDEAE1] hover:text-[#000000] font-archival text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>Exit Full Screen → Back to Artifact</span>
          </button>
        </div>

        <div className="flex-1 my-5 border border-[#EDEAE1]/25 bg-[#090908] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
          {artifact.videoUrl ? (
            <video
              src={artifact.videoUrl}
              controls
              autoPlay
              className="w-full h-full object-contain"
            />
          ) : (
            <>
              <Play className="w-16 h-16 mb-5 opacity-70" />
              <div className="font-editorial text-3xl sm:text-4xl mb-2">
                {artifact.filmTitle}
              </div>
              <div className="font-archival text-xs uppercase tracking-[0.2em] opacity-55">
                Full-Screen Documentary Reel Slot · {artifact.filmDuration}
              </div>
              <div className="font-ui text-xs opacity-45 mt-3 max-w-md">
                Drop in your real film file via <code>videoUrl</code> on{' '}
                <code>{artifact.id}</code> in <code>interactiveArtifacts.ts</code>.
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-between font-archival text-[10px] uppercase tracking-[0.16em] opacity-50">
          <span>INA Museum, Moirang · Audio-Visual Archive</span>
          <span>Press ESC to return to artifact details</span>
        </div>
      </div>
    );
  }

  // Level 1: Artifact Story Card (Text + Simultaneous Audio + Video Slot with Full-Screen button)
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0A0A09]/72 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="artifact-story-title"
      onClick={() => {
        stopAudio();
        onCloseBackToZone();
      }}
    >
      <div
        className="w-full max-w-3xl bg-[#EDEAE1] text-[#0A0A09] border border-[#0A0A09] max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with zone color swatch & one-press Back to Zone button */}
        <div className="sticky top-0 z-10 bg-[#EDEAE1] border-b border-[#0A0A09] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 font-archival text-[11px] uppercase tracking-[0.14em]">
            <span
              className="w-3 h-3 inline-block border border-[#0A0A09]/40"
              style={{ backgroundColor: zoneColor }}
            />
            <span className="font-bold">Zone Z{artifact.zoneId}</span>
            <span className="opacity-45">/</span>
            <span>{artifact.catalogCode}</span>
            {artifact.isOverhead && (
              <span className="bg-[#0A0A09] text-[#EDEAE1] px-1.5 py-0.5 text-[9px]">
                OVERHEAD
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onCloseBackToZone();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#0A0A09] bg-[#0A0A09] text-[#EDEAE1] hover:bg-[#22211e] font-archival text-[10px] uppercase tracking-[0.14em] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Zone Z{artifact.zoneId}</span>
            </button>
            <button
              type="button"
              aria-label="Close"
              onClick={() => {
                stopAudio();
                onCloseBackToZone();
              }}
              className="p-1.5 border border-[#0A0A09] hover:bg-[#0A0A09] hover:text-[#EDEAE1] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Language bar */}
        <div className="grid grid-cols-4 border-b border-[#0A0A09] bg-[#0A0A09] gap-px">
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`py-2 font-archival text-[11px] tracking-wider transition-colors cursor-pointer ${
                language === l.code
                  ? 'bg-[#0A0A09] text-[#EDEAE1] font-bold'
                  : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Dual Content Grid: Story + Audio on Left, Video Slot + Full Screen on Right */}
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Story Text + Simultaneous Audio Player */}
          <div className="md:col-span-6 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#0A0A09]">
            <div>
              <div className="font-archival text-[10px] uppercase tracking-[0.16em] text-[#4A4944] mb-2">
                {artifact.dateLabel}
              </div>
              <h2
                id="artifact-story-title"
                className="font-editorial text-2xl sm:text-3xl font-normal leading-tight mb-4"
              >
                {artifact.title[language]}
              </h2>
              <p className="font-ui text-sm leading-relaxed text-[#23221f]">
                {artifact.story[language]}
              </p>
            </div>

            {/* Audio Narration Player (runs simultaneously while reading!) */}
            <div className="mt-6 pt-4 border-t border-[#0A0A09]/25">
              <button
                type="button"
                onClick={handleToggleAudio}
                className={`w-full py-3 px-4 border border-[#0A0A09] flex items-center justify-between font-archival text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  isAudioPlaying
                    ? 'bg-[#0A0A09] text-[#EDEAE1]'
                    : 'bg-[#E3DFD4] text-[#0A0A09] hover:bg-[#d8d3c5]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {isAudioPlaying ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                  <span>{isAudioPlaying ? 'Stop Audio Story' : 'Play Audio Story'}</span>
                </span>
                <span className="text-[10px] opacity-70">{language}</span>
              </button>
            </div>
          </div>

          {/* Right: Video Player + Full Screen Button */}
          <div className="md:col-span-6 p-6 bg-[#E3DFD4] flex flex-col justify-between gap-4">
            <div className="aspect-video border border-[#0A0A09] bg-[#000000] text-[#EDEAE1] relative flex flex-col items-center justify-center p-4 text-center overflow-hidden">
              {isVideoOpen && artifact.videoUrl ? (
                <video
                  src={artifact.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsVideoOpen(true)}
                  className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:opacity-85 transition-opacity"
                >
                  <Play className="w-9 h-9 mb-2.5 opacity-80" />
                  <span className="font-archival text-[11px] uppercase tracking-[0.14em]">
                    {isVideoOpen ? 'Video Slot Ready' : 'Play Related Film'}
                  </span>
                  <span className="font-archival text-[10px] opacity-55 mt-1">
                    {artifact.filmTitle} · {artifact.filmDuration}
                  </span>
                </button>
              )}

              {/* Full-Screen Expand Icon */}
              <button
                type="button"
                onClick={() => {
                  setIsVideoOpen(true);
                  setIsVideoFullscreen(true);
                }}
                title="Expand video to full screen"
                className="absolute top-2.5 right-2.5 p-1.5 bg-[#000000]/80 border border-[#EDEAE1]/40 text-[#EDEAE1] hover:bg-[#EDEAE1] hover:text-[#000000] transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsVideoOpen(true);
                  setIsVideoFullscreen(true);
                }}
                className="w-full py-2.5 px-4 border border-[#0A0A09] bg-[#EDEAE1] hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors inline-flex items-center justify-center gap-2 font-archival text-[11px] uppercase tracking-[0.14em] cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Watch Full Screen</span>
              </button>
              <div className="font-archival text-[10px] uppercase tracking-[0.12em] text-[#4A4944] text-center">
                Closing video returns here first
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
