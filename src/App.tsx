import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CompareMode,
  DEFAULT_CONFIG,
  FPS,
  REFERENCE_VIDEO_URL,
  ReconstructionConfig,
  StudioView,
  TOTAL_DURATION,
  TOTAL_FRAMES,
} from './types/project';
import {
  SCENES,
  clampTime,
  formatSeconds,
  formatTimecode,
  frameToTime,
  getSceneAtTime,
  timeToFrame,
} from './utils/timeline';
import { ReconstructionStage } from './components/ReconstructionStage';
import { CompareViewer } from './components/CompareViewer';
import { TimelinePanel } from './components/TimelinePanel';
import { VideoAnalyzerPanel } from './components/VideoAnalyzerPanel';
import { InspectorPanel } from './components/InspectorPanel';

const NAV_ITEMS: { id: StudioView; label: string }[] = [
  { id: 'reconstruct', label: 'Reconstruct' },
  { id: 'compare', label: 'Compare' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'analyze', label: 'Analyze' },
];

function getInitialTime(): number {
  if (typeof window === 'undefined') return 7.8;
  const raw = new URLSearchParams(window.location.search).get('t');
  if (raw === null || raw.trim() === '') return 7.8;
  const t = Number(raw);
  return Number.isFinite(t) && t >= 0 && t <= TOTAL_DURATION ? clampTime(t) : 7.8;
}

function getInitialView(): StudioView {
  if (typeof window === 'undefined') return 'reconstruct';
  const v = new URLSearchParams(window.location.search).get('view');
  if (v === 'compare' || v === 'timeline' || v === 'analyze' || v === 'reconstruct') {
    return v;
  }
  return 'reconstruct';
}

export default function App() {
  const [view, setView] = useState<StudioView>(getInitialView);
  const [compareMode, setCompareMode] = useState<CompareMode>('split');
  const [timeSec, setTimeSec] = useState<number>(getInitialTime);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [config, setConfig] = useState<ReconstructionConfig>(DEFAULT_CONFIG);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const audioRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  const currentFrame = timeToFrame(timeSec);
  const activeScene = getSceneAtTime(timeSec);

  const seekTo = useCallback((nextTime: number) => {
    const clamped = clampTime(nextTime);
    setTimeSec(clamped);
    if (audioRef.current) {
      audioRef.current.currentTime = clamped;
    }
  }, []);

  const stepFrames = useCallback(
    (delta: number) => {
      setIsPlaying(false);
      setTimeSec((prev) => {
        const nextF = Math.max(0, Math.min(TOTAL_FRAMES - 1, timeToFrame(prev) + delta));
        const t = frameToTime(nextF);
        if (audioRef.current) audioRef.current.currentTime = t;
        return t;
      });
    },
    [],
  );

  // Playback loop locked cleanly to 11.000s loop duration
  useEffect(() => {
    if (!isPlaying) {
      lastTsRef.current = null;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
      return;
    }

    const tick = (ts: number) => {
      if (lastTsRef.current === null) {
        lastTsRef.current = ts;
      }
      const dt = (ts - lastTsRef.current) / 1000;
      lastTsRef.current = ts;

      setTimeSec((prev) => {
        let next = prev + dt;
        if (next >= TOTAL_DURATION) {
          next = next % TOTAL_DURATION;
          if (audioRef.current) {
            audioRef.current.currentTime = next;
          }
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying]);

  // Keep reference audio track synchronized with playback
  useEffect(() => {
    const media = audioRef.current;
    if (!media) return;
    media.muted = !config.audioEnabled;
    if (isPlaying && config.audioEnabled) {
      if (Math.abs(media.currentTime - timeSec) > 0.2) {
        media.currentTime = timeSec;
      }
      if (media.paused) {
        media.play().catch(() => {});
      }
    } else if (!media.paused) {
      media.pause();
    }
  }, [isPlaying, config.audioEnabled, timeSec]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (isTyping) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        stepFrames(e.shiftKey ? -10 : -1);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        stepFrames(e.shiftKey ? 10 : 1);
      } else if (e.key === 'c' || e.key === 'C') {
        setView((v) => (v === 'compare' ? 'reconstruct' : 'compare'));
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const scene = SCENES[Number(e.key) - 1];
        if (scene) {
          setIsPlaying(false);
          seekTo(scene.jumpTime);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepFrames, seekTo]);

  const handleExportJson = () => {
    const payload = {
      project: 'FrameCut Reconstruction',
      sourceClip: 'Ref_Clip_23s_to_34s_0193bf18.mp4',
      resolution: '1280x720',
      fps: FPS,
      totalFrames: TOTAL_FRAMES,
      durationSec: TOTAL_DURATION,
      config,
      scenes: SCENES,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'framecut-spec.json';
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice('Exported framecut-spec.json');
    window.setTimeout(() => setExportNotice(null), 2400);
  };

  const handleJumpAndShow = (t: number) => {
    setIsPlaying(false);
    seekTo(t);
    setView('reconstruct');
  };

  const showTransportBar = view === 'reconstruct' || view === 'compare';

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-[#f4f4f5] flex flex-col">
      {/* Hidden audio carrier synced to real reference soundtrack */}
      <video
        ref={audioRef}
        src={REFERENCE_VIDEO_URL}
        playsInline
        preload="auto"
        className="hidden"
        aria-hidden="true"
      />

      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0c0c0e]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setView('reconstruct')}
            className="font-stage-wide whitespace-nowrap shrink-0 text-base font-extrabold tracking-tight text-white cursor-pointer"
          >
            FrameCut
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Studio workspace views"
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto"
          >
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`relative whitespace-nowrap shrink-0 py-4 text-sm font-medium transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#d61128]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export Spec</span>
            <span className="sm:hidden">Export</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {exportNotice && (
          <div
            role="status"
            className="mb-4 text-right text-xs text-zinc-300"
          >
            {exportNotice}
          </div>
        )}

        {view === 'reconstruct' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Primary 16:9 Reconstruction Stage */}
            <div className="space-y-4 lg:col-span-9">
              <div className="overflow-hidden rounded-lg border border-white/10 bg-black shadow-2xl">
                <ReconstructionStage
                  timeSec={timeSec}
                  isPlaying={isPlaying}
                  config={config}
                />
              </div>

              {/* Clean metadata line directly under stage (no pills) */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-zinc-100">
                    Scene 0{activeScene.index}: {activeScene.title}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeScene.subtitle}</span>
                </div>
                <div className="font-studio-mono flex items-center gap-2 text-zinc-400">
                  <span>1280 × 720</span>
                  <span aria-hidden="true">·</span>
                  <span>30 fps</span>
                </div>
              </div>
            </div>

            {/* Right Inspector Column */}
            <div className="lg:col-span-3">
              <InspectorPanel
                config={config}
                onChange={setConfig}
                onReset={() => setConfig(DEFAULT_CONFIG)}
              />
            </div>
          </div>
        )}

        {view === 'compare' && (
          <CompareViewer
            timeSec={timeSec}
            isPlaying={isPlaying}
            config={config}
            compareMode={compareMode}
            onCompareModeChange={setCompareMode}
          />
        )}

        {view === 'timeline' && (
          <TimelinePanel
            timeSec={timeSec}
            onJumpToTime={handleJumpAndShow}
          />
        )}

        {view === 'analyze' && <VideoAnalyzerPanel />}

        {/* Shared Frame-Accurate Transport & Scene Scrubber */}
        {showTransportBar && (
          <section
            aria-label="Timeline playback controls"
            className="mt-6 space-y-4 border-t border-white/10 pt-5"
          >
            {/* Transport row */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (timeSec >= TOTAL_DURATION - 0.05) seekTo(0);
                    setIsPlaying((p) => !p);
                  }}
                  aria-label={isPlaying ? 'Pause playback' : 'Play reconstruction'}
                  className="inline-flex h-9 items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-[#d61128] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#b90e22] cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      Play
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => stepFrames(-1)}
                  aria-label="Previous frame"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-zinc-200 transition-colors hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => stepFrames(1)}
                  aria-label="Next frame"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-zinc-200 transition-colors hover:bg-white/10 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    seekTo(0);
                  }}
                  aria-label="Restart from frame 0"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-zinc-200 transition-colors hover:bg-white/10 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setConfig((prev) => ({ ...prev, audioEnabled: !prev.audioEnabled }))
                  }
                  aria-label={config.audioEnabled ? 'Mute audio' : 'Unmute audio'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-zinc-200 transition-colors hover:bg-white/10 cursor-pointer"
                >
                  {config.audioEnabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-zinc-500" />
                  )}
                </button>
              </div>

              <div className="font-studio-mono flex items-center gap-3 text-xs text-zinc-300">
                <span data-testid="timecode-readout" className="text-sm font-semibold text-white">
                  {formatTimecode(timeSec)}
                </span>
                <span aria-hidden="true" className="text-zinc-600">
                  /
                </span>
                <span className="text-zinc-400">00:11:00</span>
                <span aria-hidden="true" className="text-zinc-600">
                  ·
                </span>
                <span data-testid="frame-readout" className="text-zinc-400">
                  Frame {String(currentFrame).padStart(3, '0')} / {TOTAL_FRAMES}
                </span>
              </div>
            </div>

            {/* Frame scrubber slider */}
            <div className="space-y-2">
              <input
                type="range"
                min={0}
                max={TOTAL_FRAMES - 1}
                step={1}
                value={currentFrame}
                onChange={(e) => {
                  setIsPlaying(false);
                  seekTo(frameToTime(Number(e.target.value)));
                }}
                aria-label="Timeline frame scrubber"
                className="studio-range w-full"
              />

              {/* Interactive proportional scene jump bar */}
              <div className="grid grid-cols-2 gap-1.5 sm:flex sm:w-full sm:gap-1">
                {SCENES.map((scene) => {
                  const isActive = scene.id === activeScene.id;
                  const widthPct = ((scene.endFrame - scene.startFrame) / TOTAL_FRAMES) * 100;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        seekTo(scene.jumpTime);
                      }}
                      style={{ flexGrow: Math.max(1, Math.round(widthPct)) }}
                      className={`min-w-0 whitespace-nowrap rounded-md px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-zinc-950 font-semibold'
                          : 'bg-white/[0.05] text-zinc-300 hover:bg-white/[0.11]'
                      }`}
                    >
                      <div className="font-studio-mono text-[10px] opacity-65">
                        0{scene.index} · {formatSeconds(scene.startTime)}
                      </div>
                      <div className="truncate">{scene.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
