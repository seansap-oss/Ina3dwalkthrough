import { useEffect, useState } from 'react';
import { ArrowLeft, Maximize2, Minimize2, Play, Volume2, VolumeX, X } from 'lucide-react';
import { ZONE_COLORS, type InteractiveArtifact } from '../data/interactiveArtifacts';
import { LANGUAGE_ORDER, useMuseumStore } from '../store/useMuseumStore';

import { useNarration } from './useNarration';
import { useExhibitVideo } from '../store/exhibitMedia';

interface ArtifactStoryModalProps {
  artifact: InteractiveArtifact | null;
  onScreen: (item: InteractiveArtifact) => void;
  onCloseBackToZone: () => void;
}

export function ArtifactStoryModal({
  onScreen,
  artifact,
  onCloseBackToZone,
}: ArtifactStoryModalProps) {
  const language = useMuseumStore((s) => s.language);
  const setLanguage = useMuseumStore((s) => s.setLanguage);
  const currentZone = useMuseumStore((s) => s.activeZone);
  const overrides = useMuseumStore((s) => s.artifactOverrides);

  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);
  const [failed, setFailed] = useState(false);
  const ov = artifact ? (overrides[artifact.id] ?? {}) : {};
  const titleText = ov.title?.[language]?.trim() || artifact?.title[language];
  const storyText = ov.story?.[language]?.trim() || artifact?.story[language];
  const { url: videoSrc, title: filmTitle, duration: filmDuration } = useExhibitVideo(artifact);
  const {
    playing: isAudioPlaying,
    stop: stopAudio,
    toggle: handleToggleAudio,
    message,
  } = useNarration(
    artifact?.id,
    language,
    titleText + '. ' + storyText,
    ov.audioUrls?.[language]?.trim() || artifact?.audioUrl,
    !!(ov.title?.[language]?.trim() || ov.story?.[language]?.trim()),
  );
  useEffect(() => {
    setIsVideoOpen(false);
    setIsVideoFullscreen(false);
    setFailed(false);
  }, [artifact?.id]);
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

  if (!artifact) return null;

  const zoneColor = ZONE_COLORS[artifact.zoneId];
  const play = (full: boolean) => {
    stopAudio();
    if (!full && (artifact.id === 'art-z3-curved-wall' || artifact.id === 'art-z7-screen')) {
      onScreen(artifact);
      return;
    }
    setFailed(false);
    setIsVideoOpen(true);
    setIsVideoFullscreen(full);
  };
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
        <div className="sticky top-0 z-10 bg-[#EDEAE1] border-b border-[#0A0A09] px-3 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 font-archival text-[11px] uppercase tracking-[0.14em]">
            <span
              className="w-3 h-3 inline-block border border-[#0A0A09]/40"
              style={{ backgroundColor: zoneColor }}
            />
            <span className="font-bold">Zone Z{artifact.zoneId}</span>
            <span className="opacity-45">/</span>
            <span>{artifact.catalogCode}</span>
            {artifact.isOverhead && (
              <span className="bg-[#0A0A09] text-[#EDEAE1] px-1.5 py-0.5 text-[9px]">OVERHEAD</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onCloseBackToZone();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#0A0A09] bg-[#0A0A09] text-[#EDEAE1] hover:bg-[#22211e] font-archival text-[10px] uppercase tracking-[0.14em] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Zone Z{currentZone}</span>
            </button>
            <button
              type="button"
              aria-label="Close"
              onClick={() => {
                stopAudio();
                onCloseBackToZone();
              }}
              className="p-2.5 sm:p-1.5 border border-[#0A0A09] hover:bg-[#0A0A09] hover:text-[#EDEAE1] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Language bar: EN | HI | MEI | JA */}
        <div className="grid grid-cols-4 border-b border-[#0A0A09] bg-[#0A0A09] gap-px">
          {LANGUAGE_ORDER.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`py-2 min-h-10 font-archival text-[11px] tracking-wider transition-colors cursor-pointer ${
                language === l.code
                  ? 'bg-[#0A0A09] text-[#EDEAE1] font-bold'
                  : 'bg-[#EDEAE1] text-[#0A0A09] hover:bg-[#DDD8CB]'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-6 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#0A0A09]">
            <div>
              <div className="font-archival text-[10px] uppercase tracking-[0.16em] text-[#4A4944] mb-2">
                {artifact.dateLabel}
              </div>
              <h2
                id="artifact-story-title"
                className="font-editorial text-2xl sm:text-3xl font-normal leading-tight mb-4"
              >
                {titleText}
              </h2>
              <p className="font-ui text-sm leading-relaxed text-[#23221f]">{storyText}</p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#0A0A09]/25">
              <p className="mb-3 text-xs">
                {
                  {
                    EN: 'Tap to hear the story or play the related film.',
                    HI: 'कहानी सुनने या फ़िल्म देखने के लिए नीचे टैप करें।',
                    JA: '音声解説または映像を選んでください。',
                    MEI: 'ꯋꯥꯔꯤ ꯇꯥꯕ ꯅꯠꯇ꯭ꯔꯒ ꯚꯤꯗꯤꯑꯣ ꯌꯦꯡꯕ ꯈꯟꯕꯤꯌꯨ꯫',
                  }[language]
                }
              </p>
              <p role="status" className="text-xs mb-2 min-h-4">
                {message}
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsVideoOpen(false);
                  handleToggleAudio();
                }}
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

          <section className="md:col-span-6 bg-[#E3DFD4] p-5 flex flex-col gap-4 justify-center">
            <div
              className={
                isVideoFullscreen
                  ? 'fixed inset-0 z-[80] bg-black flex items-center'
                  : 'relative aspect-video bg-black text-white'
              }
            >
              {failed || videoSrc === '' ? (
                <p role="alert" className="text-white p-4 text-sm">
                  Film unavailable. Check the file or direct link in Admin.
                </p>
              ) : isVideoOpen && videoSrc ? (
                <video
                  className="w-full h-full object-contain"
                  src={videoSrc}
                  playsInline
                  controls
                  autoPlay
                  onError={() => setFailed(true)}
                />
              ) : (
                <button
                  className="w-full h-full flex flex-col gap-2 justify-center items-center font-archival text-xs uppercase cursor-pointer"
                  disabled={!videoSrc}
                  onClick={() => play(false)}
                >
                  <Play size={36} />
                  {artifact.id === 'art-z3-curved-wall' || artifact.id === 'art-z7-screen'
                    ? 'Play on museum screen'
                    : 'Play Related Film'}
                  <span className="opacity-75 text-[11px]">
                    {filmTitle} {filmDuration}
                  </span>
                </button>
              )}
              <button
                aria-label={isVideoFullscreen ? 'Return to story' : 'Expand film'}
                className="absolute right-2 top-2 text-white p-2 bg-black/70 border cursor-pointer"
                onClick={() => (isVideoFullscreen ? setIsVideoFullscreen(false) : play(true))}
              >
                {isVideoFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
              </button>
            </div>
            <button
              disabled={!videoSrc}
              onClick={() => play(true)}
              className="flex gap-2 items-center justify-center border bg-[#EDEAE1] py-3 text-xs uppercase font-archival cursor-pointer"
            >
              <Maximize2 size={16} /> Watch Full Screen
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
