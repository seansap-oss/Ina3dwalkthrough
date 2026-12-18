import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { VideoTexture } from 'three';
import type { InteractiveArtifact } from '../data/interactiveArtifacts';
import { useExhibitVideo } from '../store/exhibitMedia';

export interface Screening {
  texture: VideoTexture;
  aspect: number;
  zone: number;
}

export function RoomFilm({
  item,
  project,
  close,
}: {
  item: InteractiveArtifact;
  project: (film: Screening) => void;
  close: () => void;
}) {
  const { url } = useExhibitVideo(item);
  const ref = useRef<HTMLVideoElement>(null);
  const [full, setFull] = useState(false);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState('');
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  function play() {
    const v = ref.current!;
    v.play().catch((e) => {
      if (e.name !== 'AbortError') setPaused(true);
    });
  }
  useEffect(() => {
    const video = ref.current!;
    if (!url) return;
    const tex = new VideoTexture(video);
    function ready() {
      project({ texture: tex, aspect: video.videoWidth / video.videoHeight, zone: item.zoneId });
      setDuration(video.duration);
    }
    video.addEventListener('loadeddata', ready);
    if (video.readyState >= 2) ready();
    play();
    return () => {
      video.removeEventListener('loadeddata', ready);
      video.pause();
      tex.dispose();
    };
  }, [item, project, url]);
  useEffect(() => {
    const change = () => setFull(!!document.fullscreenElement);
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (full) setFull(false);
        else close();
      }
    };
    document.addEventListener('fullscreenchange', change);
    window.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('fullscreenchange', change);
      window.removeEventListener('keydown', esc);
    };
  }, [full, close]);
  return (
    <div className={full ? 'room-film expanded' : 'room-film'}>
      <video
        ref={ref}
        src={url || undefined}
        crossOrigin="anonymous"
        playsInline
        preload="auto"
        muted={muted}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onEnded={close}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onError={() => setError('Check the video format or cross-origin permissions in Admin.')}
      />
      <div className="film-controls">
        {error || url === '' ? (
          <span role="alert">{error || 'Choose this video again in Admin.'}</span>
        ) : (
          <>
            <button
              aria-label={paused ? 'Resume film' : 'Pause film'}
              onClick={() => (paused ? play() : ref.current?.pause())}
            >
              {paused ? <Play /> : <Pause />}
            </button>
            <input
              aria-label="Film position"
              type="range"
              min="0"
              max={duration || 1}
              value={time}
              step=".1"
              onChange={(e) => {
                ref.current!.currentTime = +e.target.value;
                setTime(+e.target.value);
              }}
            />
            <small>
              {Math.floor(time)} / {Math.floor(duration)}s
            </small>
            <button
              aria-label={muted ? 'Unmute film' : 'Mute film'}
              onClick={() => setMuted(!muted)}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            <button
              aria-label={full ? 'Back to room' : 'Full screen film'}
              onClick={(e) => {
                if (full) {
                  if (document.fullscreenElement) void document.exitFullscreen();
                  setFull(false);
                } else {
                  setFull(true);
                  if (matchMedia('(min-width: 1024px) and (min-height: 540px)').matches)
                    void e.currentTarget
                      .closest('.room-film')
                      ?.requestFullscreen?.()
                      .catch(() => {});
                }
              }}
            >
              {full ? <Minimize2 /> : <Maximize2 />}
            </button>
          </>
        )}
        <button aria-label="Close film" onClick={close}>
          <X />
        </button>
      </div>
    </div>
  );
}
