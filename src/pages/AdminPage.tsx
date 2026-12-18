import { fileTag, videoFile } from '../store/exhibitMedia';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, RotateCcw, Save, Upload } from 'lucide-react';
import { INTERACTIVE_ARTIFACTS, ZONE_COLORS } from '../data/interactiveArtifacts';
import { LANGUAGE_ORDER, useMuseumStore, type ArtifactOverride } from '../store/useMuseumStore';

export function AdminPage() {
  const overrides = useMuseumStore((s) => s.artifactOverrides);
  const setArtifactOverride = useMuseumStore((s) => s.setArtifactOverride);
  const importArtifactOverrides = useMuseumStore((s) => s.importArtifactOverrides);
  const resetArtifactOverrides = useMuseumStore((s) => s.resetArtifactOverrides);

  const [selectedId, setSelectedId] = useState<string>(INTERACTIVE_ARTIFACTS[0].id);
  const [statusMsg, setStatusMsg] = useState<string>('');

  const artifact =
    INTERACTIVE_ARTIFACTS.find((a) => a.id === selectedId) ?? INTERACTIVE_ARTIFACTS[0];
  const ov = overrides[artifact.id] ?? {};

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 2600);
  };

  const handleExport = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          overrides,
          (k, v) => (k === 'videoUrl' && typeof v === 'string' && v.startsWith(fileTag) ? null : v),
          2,
        ),
      ],
      {
        type: 'application/json',
      },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ina-museum-media-config.json';
    a.click();
    URL.revokeObjectURL(url);
    flash('Exported JSON media config');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Record<string, ArtifactOverride>;
        importArtifactOverrides(parsed);
        flash('Imported media config cleanly');
      } catch {
        flash('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-[#EDEAE1] text-[#0A0A09] flex flex-col">
      {/* Header */}
      <header className="border-b border-[#0A0A09] px-6 md:px-10 h-16 flex flex-wrap items-center justify-between gap-4 bg-[#EDEAE1]">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-archival text-[11px] uppercase tracking-[0.14em] border border-[#0A0A09] px-3 py-1.5 hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Museum</span>
          </Link>
          <span className="ina-logo-mark font-editorial text-xl font-semibold uppercase tracking-tight">
            INA MUSEUM
          </span>
          <span className="hidden sm:inline font-archival text-[11px] uppercase tracking-[0.14em] text-[#4A4944]">
            Admin CMS · Videos, Audio &amp; 4 Languages
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#0A0A09] font-archival text-[10px] uppercase tracking-[0.12em] hover:bg-[#0A0A09] hover:text-[#EDEAE1] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#0A0A09] font-archival text-[10px] uppercase tracking-[0.12em] hover:bg-[#0A0A09] hover:text-[#EDEAE1] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImport}
            />
          </label>

          <button
            type="button"
            onClick={() => {
              resetArtifactOverrides();
              flash('Reset all overrides to default');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#0A0A09] font-archival text-[10px] uppercase tracking-[0.12em] hover:bg-[#8B1A1A] hover:text-[#EDEAE1] hover:border-[#8B1A1A] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Sidebar: All Interactive Artifacts */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#0A0A09] max-h-[420px] lg:max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="px-5 py-3 border-b border-[#0A0A09] bg-[#E3DFD4] font-archival text-[10px] uppercase tracking-[0.16em] text-[#4A4944]">
            Artifacts ({INTERACTIVE_ARTIFACTS.length}) · Select to Edit Media
          </div>
          {INTERACTIVE_ARTIFACTS.map((item) => {
            const isSelected = item.id === artifact.id;
            const hasVideo = Boolean(overrides[item.id]?.videoUrl?.trim());
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left px-5 py-3.5 border-b border-[#0A0A09]/30 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                  isSelected ? 'bg-[#0A0A09] text-[#EDEAE1]' : 'hover:bg-[#E3DFD4]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-archival text-[10px] uppercase tracking-[0.12em] opacity-75">
                    <span
                      className="w-2.5 h-2.5 inline-block border border-current/30"
                      style={{ backgroundColor: ZONE_COLORS[item.zoneId] }}
                    />
                    <span>
                      Z{item.zoneId} · {item.catalogCode}
                    </span>
                  </div>
                  <div className="font-editorial text-lg leading-snug truncate mt-0.5">
                    {item.title.EN}
                  </div>
                </div>
                {hasVideo && (
                  <span className="font-archival text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-[#15803d] text-white shrink-0">
                    Video
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Right Editor Form */}
        <main className="lg:col-span-8 p-6 md:p-10 space-y-8 overflow-y-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#0A0A09]">
            <div>
              <div className="font-archival text-[11px] uppercase tracking-[0.14em] text-[#4A4944]">
                Editing {artifact.catalogCode} · Zone Z{artifact.zoneId}
              </div>
              <h1 className="font-editorial text-3xl md:text-4xl font-normal mt-1">
                {ov.title?.EN?.trim() || artifact.title.EN}
              </h1>
            </div>
            {statusMsg && (
              <span className="font-archival text-[11px] uppercase tracking-[0.12em] bg-[#15803d] text-white px-3 py-1.5 inline-flex items-center gap-1.5">
                <Save className="w-3.5 h-3.5" />
                {statusMsg}
              </span>
            )}
          </div>

          <div className="p-4 border border-[#0A0A09] bg-[#E3DFD4] font-ui text-xs leading-relaxed text-[#2a2926]">
            Changes to stories and media save in this browser. Use <strong>Export JSON</strong> to
            back up text and links. Video files stay on this device.
          </div>

          {/* Video Slot */}
          <section className="space-y-3">
            <h2 className="font-archival text-xs uppercase tracking-[0.16em]">
              01 · Exhibit video
            </h2>
            <div className="flex flex-wrap gap-3 items-center text-sm">
              <label className="border px-3 py-2 cursor-pointer">
                Upload video
                <input
                  type="file"
                  className="block mt-1 max-w-full"
                  accept="video/mp4,video/webm"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    try {
                      await videoFile(artifact.id, file);
                      setArtifactOverride(artifact.id, { videoUrl: fileTag + file.name });
                      flash('Saved on this device');
                    } catch {
                      flash('Cannot save this file. Check device storage.');
                    }
                  }}
                />
              </label>
              <span>
                {ov.videoUrl?.startsWith(fileTag)
                  ? ov.videoUrl.slice(fileTag.length)
                  : !ov.videoUrl
                    ? 'Sample · Moirang 1944'
                    : ''}
              </span>
              {ov.videoUrl && (
                <button
                  className="underline"
                  onClick={async () => {
                    if (ov.videoUrl?.startsWith(fileTag)) {
                      try {
                        await videoFile(artifact.id, null);
                      } catch {
                        flash('Could not clear the local video.');
                        return;
                      }
                    }
                    setArtifactOverride(artifact.id, { videoUrl: null });
                    flash('Sample restored');
                  }}
                >
                  Use sample
                </button>
              )}
              <Link className="underline" to={'/walkthrough?zone=' + artifact.zoneId}>
                Preview Z{artifact.zoneId} →
              </Link>
            </div>
            <p className="text-xs">
              A direct link replaces the uploaded video. For 3D playback, use an MP4 or WebM link
              that allows cross-origin playback. YouTube page links cannot be projected.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="font-archival text-[10px] uppercase tracking-[0.12em] text-[#4A4944] block mb-1">
                  Video URL (.mp4 / .webm / public path)
                </span>
                <input
                  type="text"
                  placeholder="/videos/moirang-1944.mp4 or https://..."
                  value={ov.videoUrl?.startsWith(fileTag) ? '' : (ov.videoUrl ?? '')}
                  onChange={(e) => {
                    if (ov.videoUrl?.startsWith(fileTag)) {
                      void videoFile(artifact.id, null).catch(() =>
                        flash('The previous file is still stored locally.'),
                      );
                    }
                    setArtifactOverride(artifact.id, { videoUrl: e.target.value });
                    flash('Saved video URL');
                  }}
                  className="w-full px-3 py-2.5 border border-[#0A0A09] bg-[#EDEAE1] font-archival text-xs focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-archival text-[10px] uppercase tracking-[0.12em] text-[#4A4944] block mb-1">
                    Film Title
                  </span>
                  <input
                    type="text"
                    placeholder={artifact.filmTitle}
                    value={ov.filmTitle ?? ''}
                    onChange={(e) =>
                      setArtifactOverride(artifact.id, { filmTitle: e.target.value })
                    }
                    className="w-full px-3 py-2.5 border border-[#0A0A09] bg-[#EDEAE1] font-ui text-xs focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="font-archival text-[10px] uppercase tracking-[0.12em] text-[#4A4944] block mb-1">
                    Duration
                  </span>
                  <input
                    type="text"
                    placeholder={artifact.filmDuration}
                    value={ov.filmDuration ?? ''}
                    onChange={(e) =>
                      setArtifactOverride(artifact.id, { filmDuration: e.target.value })
                    }
                    className="w-full px-3 py-2.5 border border-[#0A0A09] bg-[#EDEAE1] font-archival text-xs focus:outline-none"
                  />
                </label>
              </div>
            </div>
          </section>

          {/* 4-Language Text & Audio (EN, HI, MEI, JA) */}
          <section className="space-y-4">
            <h2 className="font-archival text-xs uppercase tracking-[0.16em]">
              02 · Translations &amp; Audio Voiceovers (EN → HI → ꯃꯩꯇꯩꯂꯣꯟ → 日本語)
            </h2>

            <div className="grid grid-cols-1 gap-4">
              {LANGUAGE_ORDER.map((lang) => (
                <div key={lang.code} className="border border-[#0A0A09] p-4 bg-[#EDEAE1] space-y-3">
                  <div className="flex items-center justify-between font-archival text-[11px] uppercase tracking-[0.14em]">
                    <span className="font-bold">
                      {lang.code} · {lang.label}
                    </span>
                    <span className="text-[10px] text-[#4A4944]">
                      {(lang.code === 'EN' || lang.code === 'HI') &&
                      !ov.title?.[lang.code]?.trim() &&
                      !ov.story?.[lang.code]?.trim()
                        ? 'Device voice or bundled narration'
                        : 'Device voice or recording URL'}
                    </span>
                  </div>

                  <input
                    type="text"
                    placeholder={artifact.title[lang.code]}
                    value={ov.title?.[lang.code] ?? ''}
                    onChange={(e) =>
                      setArtifactOverride(artifact.id, {
                        title: { [lang.code]: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-[#0A0A09]/60 bg-[#E3DFD4]/50 font-editorial text-lg focus:outline-none"
                  />

                  <textarea
                    rows={3}
                    placeholder={artifact.story[lang.code]}
                    value={ov.story?.[lang.code] ?? ''}
                    onChange={(e) =>
                      setArtifactOverride(artifact.id, {
                        story: { [lang.code]: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-[#0A0A09]/60 bg-[#E3DFD4]/50 font-ui text-sm focus:outline-none resize-y"
                  />

                  <input
                    type="text"
                    placeholder={`Audio URL for ${lang.code} (.mp3 / .wav)`}
                    value={ov.audioUrls?.[lang.code] ?? ''}
                    onChange={(e) =>
                      setArtifactOverride(artifact.id, {
                        audioUrls: { [lang.code]: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-[#0A0A09]/60 bg-[#E3DFD4]/50 font-archival text-xs focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
