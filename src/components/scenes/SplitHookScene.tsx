import React, { useMemo } from 'react';
import { ReconstructionConfig } from '../../types/project';
import { getSplitHookState } from '../../utils/timeline';

interface SceneProps {
  timeSec: number;
  config: ReconstructionConfig;
}

interface ClipDef {
  track: number; // 0..11 top-to-bottom
  x: number; // % of track area
  w: number; // % of track area
  color: string;
  border: string;
  label?: string;
}

const VIDEO_CLIPS: ClipDef[] = [
  // V13: long blue Adjustment Clip spanning top
  { track: 0, x: 0, w: 98, color: '#2b77b5', border: '#54a4e2', label: 'Adjustment Clip' },
  // V12-V11
  { track: 1, x: 23, w: 4, color: '#3b82b8', border: '#60a5fa' },
  { track: 2, x: 26, w: 4, color: '#3276ad', border: '#60a5fa', label: 'Adj.' },
  // V10
  { track: 3, x: 28, w: 2.5, color: '#3e84bd', border: '#74b7ed' },
  // V9
  { track: 4, x: 22, w: 3, color: '#347ab2', border: '#60a5fa' },
  { track: 4, x: 28, w: 3, color: '#347ab2', border: '#60a5fa' },
  // V8
  { track: 5, x: 11, w: 2.5, color: '#2c71a8', border: '#58a2dd' },
  { track: 5, x: 16.5, w: 3, color: '#2c71a8', border: '#58a2dd' },
  { track: 5, x: 25.5, w: 4, color: '#2c71a8', border: '#58a2dd' },
  { track: 5, x: 35, w: 2.8, color: '#2c71a8', border: '#58a2dd' },
  { track: 5, x: 46, w: 2.2, color: '#2c71a8', border: '#58a2dd' },
  { track: 5, x: 49, w: 2, color: '#2c71a8', border: '#58a2dd' },
  { track: 5, x: 69, w: 6, color: '#2f78b3', border: '#60a5fa', label: 'Comp' },
  // V7 (includes red highlight clip!)
  { track: 6, x: 11, w: 5, color: '#2e72a8', border: '#549cd6', label: 'Adjust.' },
  { track: 6, x: 17, w: 3, color: '#2e72a8', border: '#549cd6' },
  { track: 6, x: 25.5, w: 4, color: '#337cb6', border: '#5ca9e6' },
  { track: 6, x: 35, w: 5, color: '#b8323d', border: '#e5626d', label: 'Cam' },
  { track: 6, x: 42.5, w: 5, color: '#2e72a8', border: '#549cd6', label: 'Adjust.' },
  { track: 6, x: 58, w: 32, color: '#2b77b5', border: '#57a8e8', label: 'Adjustment Clip' },
  // V6
  { track: 7, x: 11, w: 5, color: '#2f6d9e', border: '#5a99cc', label: 'Adjust.' },
  { track: 7, x: 26, w: 3.5, color: '#2f6d9e', border: '#5a99cc' },
  { track: 7, x: 47, w: 3, color: '#2f6d9e', border: '#5a99cc' },
  { track: 7, x: 59, w: 5, color: '#2f6d9e', border: '#5a99cc', label: 'Adj.' },
  // V5 (beige/cream clips on left, red solid clips on right)
  { track: 8, x: 0, w: 11, color: '#d8cfb8', border: '#ece3cd' },
  { track: 8, x: 16, w: 5, color: '#336e9e', border: '#5c9ad0' },
  { track: 8, x: 34, w: 3, color: '#8f3139', border: '#cf5e66' },
  { track: 8, x: 71, w: 4.5, color: '#8f3038', border: '#ce5a62', label: 'Solid' },
  { track: 8, x: 76.5, w: 9, color: '#a3353e', border: '#dc656e', label: 'Solid...' },
  // V4
  { track: 9, x: 0, w: 11, color: '#cfc4aa', border: '#e5dbc3' },
  { track: 9, x: 21, w: 4, color: '#8e363c', border: '#c95c64' },
  { track: 9, x: 31, w: 8, color: '#2b6b9c', border: '#599bd1', label: 'Adjustm...' },
  { track: 9, x: 44, w: 3, color: '#2b6b9c', border: '#599bd1' },
  { track: 9, x: 58, w: 6, color: '#3e4f68', border: '#6c809e' },
  // V3
  { track: 10, x: 0, w: 11, color: '#884336', border: '#be6c5c' },
  { track: 10, x: 58, w: 19, color: '#3c526e', border: '#6883a6' },
  { track: 10, x: 78, w: 5, color: '#7d3337', border: '#b85b61' },
  // V2
  { track: 11, x: 10.5, w: 32, color: '#375878', border: '#628bb3' },
  { track: 11, x: 50, w: 5, color: '#2c6c9e', border: '#5a9ed4' },
  { track: 11, x: 69, w: 8, color: '#31577a', border: '#5d88b0' },
  { track: 11, x: 91, w: 6, color: '#2e6896', border: '#5a97c7' },
];

const AUDIO_CLIPS: ClipDef[] = [
  // A1: long main bed track spanning right
  { track: 0, x: 11, w: 89, color: '#1b6d47', border: '#35a972', label: 'Main_Music_Bed_01.wav' },
  // A2
  { track: 1, x: 0, w: 11, color: '#20734c', border: '#3db37a', label: 'A009_0621...' },
  { track: 1, x: 14, w: 7, color: '#20734c', border: '#3db37a' },
  { track: 1, x: 24, w: 5, color: '#20734c', border: '#3db37a' },
  { track: 1, x: 30, w: 11, color: '#20734c', border: '#3db37a', label: 'Glitch Effect' },
  { track: 1, x: 65, w: 18, color: '#20734c', border: '#3db37a', label: 'SFX_0007.MP4' },
  { track: 1, x: 94, w: 6, color: '#20734c', border: '#3db37a' },
  // A3
  { track: 2, x: 0, w: 11, color: '#1f6e48', border: '#3aac74' },
  { track: 2, x: 14, w: 16, color: '#247b52', border: '#41ba80', label: 'Riser_02' },
  { track: 2, x: 50, w: 11, color: '#1f6e48', border: '#3aac74' },
  { track: 2, x: 65, w: 10, color: '#1f6e48', border: '#3aac74' },
  { track: 2, x: 94, w: 6, color: '#1f6e48', border: '#3aac74' },
  // A4
  { track: 3, x: 0, w: 11, color: '#21754e', border: '#3fb57d', label: 'A009_0625...' },
  { track: 3, x: 14, w: 15, color: '#21754e', border: '#3fb57d', label: 'Whoosh_Big' },
  { track: 3, x: 29.5, w: 10, color: '#21754e', border: '#3fb57d' },
  { track: 3, x: 46, w: 9, color: '#21754e', border: '#3fb57d', label: 'A009_56' },
  { track: 3, x: 57, w: 8, color: '#21754e', border: '#3fb57d', label: 'SFX_0431' },
  { track: 3, x: 94, w: 6, color: '#21754e', border: '#3fb57d' },
  // A5
  { track: 4, x: 0, w: 10, color: '#1f704a', border: '#3aae76' },
  { track: 4, x: 14, w: 18, color: '#278257', border: '#47c488', label: '10 Hit Impact - Sound Effect.mp3' },
  { track: 4, x: 46, w: 10, color: '#1f704a', border: '#3aae76', label: 'Impact_Power' },
  { track: 4, x: 59, w: 6, color: '#1f704a', border: '#3aae76' },
  { track: 4, x: 94, w: 6, color: '#1f704a', border: '#3aae76' },
  // A6
  { track: 5, x: 0, w: 11, color: '#1e6946', border: '#38a370' },
  { track: 5, x: 19, w: 14, color: '#1e6946', border: '#38a370' },
  { track: 5, x: 40, w: 6, color: '#1e6946', border: '#38a370' },
  { track: 5, x: 70, w: 6, color: '#1e6946', border: '#38a370' },
  { track: 5, x: 94, w: 6, color: '#1e6946', border: '#38a370' },
  // A7
  { track: 6, x: 0, w: 10, color: '#22754e', border: '#3fb57c' },
  { track: 6, x: 20, w: 6, color: '#22754e', border: '#3fb57c' },
  { track: 6, x: 32, w: 9, color: '#455159', border: '#75828c', label: 'Sub_Boom' },
  { track: 6, x: 66, w: 6, color: '#22754e', border: '#3fb57c' },
  { track: 6, x: 94, w: 6, color: '#22754e', border: '#3fb57c' },
  // A8
  { track: 7, x: 0, w: 11, color: '#1f6c47', border: '#3ba872', label: 'People_Talking' },
  { track: 7, x: 23, w: 4, color: '#1f6c47', border: '#3ba872' },
  { track: 7, x: 29, w: 3, color: '#1f6c47', border: '#3ba872' },
  { track: 7, x: 70, w: 30, color: '#1f6c47', border: '#3ba872', label: 'Ambience_Bed' },
  // A9
  { track: 8, x: 9, w: 6, color: '#237850', border: '#40b87f' },
  { track: 8, x: 31, w: 11, color: '#237850', border: '#40b87f', label: '10-BASS Impact' },
  { track: 8, x: 46, w: 5, color: '#237850', border: '#40b87f' },
  { track: 8, x: 72, w: 13, color: '#237850', border: '#40b87f', label: 'Walk_Sign' },
  // A10
  { track: 9, x: 18, w: 5, color: '#1d6644', border: '#37a16e' },
  { track: 9, x: 46, w: 54, color: '#1d6644', border: '#37a16e', label: 'Crowd Chatter Exterior Background Ambience' },
  // A11
  { track: 10, x: 11, w: 13, color: '#22774f', border: '#40b87f', label: 'Swoosh_02.wav' },
  { track: 10, x: 61, w: 30, color: '#2c3d34', border: '#557363' },
  // A12
  { track: 11, x: 11, w: 6, color: '#1f6e48', border: '#3aac74' },
];

function WaveformSvg({ seed }: { seed: number }) {
  const bars = useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i < 40; i++) {
      const v = Math.abs(Math.sin((i + seed * 3.1) * 1.47) * Math.cos((i + seed) * 0.63));
      out.push(Math.max(12, Math.round(v * 92)));
    }
    return out;
  }, [seed]);

  return (
    <svg
      viewBox="0 0 120 20"
      preserveAspectRatio="none"
      className="h-full w-full opacity-75"
      aria-hidden="true"
    >
      {bars.map((h, idx) => (
        <rect
          key={idx}
          x={idx * 3}
          y={10 - h * 0.08}
          width="1.8"
          height={h * 0.16}
          fill="#d1fae5"
          opacity={0.75}
        />
      ))}
    </svg>
  );
}

/**
 * Scene 1 (f=000..045, 0.000s..1.533s)
 * Split-screen TikTok phone mockup + DaVinci Resolve Studio 18.5 timeline
 * overlaid with directional whip motion blur, kinetic ATTENTION slam, and block cursor wipe.
 */
export const SplitHookScene: React.FC<SceneProps> = ({ timeSec, config }) => {
  const state = getSplitHookState(timeSec);
  const word = config.attentionWord.toUpperCase();
  const cursorLeftPct = Math.min(92, state.cursorProgress * 92);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#161311]">
      {/* SVG horizontal motion blur filter for whip slam */}
      <svg className="absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="whip-blur-filter" x="-25%" y="-10%" width="150%" height="120%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${state.whipBlurPx.toFixed(2)} 0.6`}
            />
          </filter>
        </defs>
      </svg>

      {/* Main split-screen stage subjected to whip blur */}
      <div
        className="relative h-full w-full"
        style={{
          filter: state.whipBlurPx > 0.5 ? 'url(#whip-blur-filter)' : 'none',
          transform: `scale(${state.whipBlurPx > 4 ? 1.04 : 1})`,
        }}
      >
        {/* Warm studio edge left */}
        <div
          className="absolute inset-y-0 left-0"
          style={{
            width: '90px',
            background:
              'linear-gradient(90deg, #b89474 0%, #68503c 38%, #d2c8be 52%, #29221d 84%, #101012 100%)',
          }}
        >
          <div className="absolute top-[100px] left-[10px] h-[55px] w-[42px] rounded-sm bg-black/55" />
          <div className="absolute top-[300px] left-[6px] h-[28px] w-[70px] border-t-4 border-b-2 border-[#d6cdc2]/50" />
        </div>

        {/* Warm wooden studio vertical rack edge right */}
        <div
          className="absolute inset-y-0 right-0"
          style={{
            width: '98px',
            background:
              'linear-gradient(90deg, #1b1714 0%, #7f634a 14%, #c2a585 32%, #523d2c 54%, #a88766 76%, #3f2d20 100%)',
          }}
        />

        {/* LEFT HALF: Vertical Smartphone Bezel (x=86..492) */}
        <div
          className="absolute bg-[#070709]"
          style={{
            left: '86px',
            top: '-10px',
            width: '406px',
            height: '740px',
            borderRadius: '34px',
            border: '6px solid #2b2b30',
            boxShadow: 'inset 0 0 0 2px #8e8e93, 0 0 28px rgba(0,0,0,0.8)',
            overflow: 'hidden',
          }}
        >
          {/* Status bar */}
          <div className="flex h-[34px] items-center justify-between px-7 pt-2 text-[14px] font-semibold text-white">
            <span className="font-studio-mono">23:17</span>
            <div className="flex items-center gap-1.5">
              <div className="flex items-end gap-[2px]">
                <span className="h-[5px] w-[3px] rounded-xs bg-white" />
                <span className="h-[8px] w-[3px] rounded-xs bg-white" />
                <span className="h-[11px] w-[3px] rounded-xs bg-white" />
                <span className="h-[13px] w-[3px] rounded-xs bg-white/40" />
              </div>
              <div className="h-[10px] w-[20px] rounded-[2px] border border-white/80 p-[1px]">
                <div className="h-full w-[78%] rounded-[1px] bg-white" />
              </div>
            </div>
          </div>

          {/* TikTok header chrome */}
          <div className="flex h-[46px] items-center justify-between px-5 text-white">
            <div className="rounded border border-white/80 px-1 py-[1px] text-[9px] font-bold tracking-wider">
              LIVE
            </div>
            <div className="flex items-center gap-4 text-[15px] font-medium">
              <span className="text-white/75">Explore</span>
              <span className="relative text-white/75">
                Following
                <span className="absolute -top-0.5 -right-2 h-2 w-2 rounded-full bg-[#e11d48]" />
              </span>
              <span className="relative font-bold text-white">
                For You
                <span className="absolute -bottom-1.5 left-1/2 h-[3px] w-7 -translate-x-1/2 rounded-full bg-white" />
              </span>
            </div>
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.4">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </div>

          {/* Phone video canvas */}
          <div className="relative h-[590px] w-full overflow-hidden bg-[#040404]">
            {/* Subtle vintage film speckle grain */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 18% 24%, #fff 1px, transparent 1.5px), radial-gradient(circle at 76% 62%, #d4d4d8 1px, transparent 1.5px), radial-gradient(circle at 42% 80%, #a1a1aa 1px, transparent 1.5px), radial-gradient(circle at 86% 18%, #fff 1px, transparent 1.5px)',
                backgroundSize: '90px 110px',
              }}
            />

            {/* Kinetic feed copy inside phone */}
            <div className="relative flex h-full w-full flex-col justify-center px-6">
              {/* Slanted metallic EVER SEE */}
              <div
                className="font-stage-wide italic font-black tracking-tight uppercase"
                style={{
                  fontSize: '42px',
                  lineHeight: 0.95,
                  color: '#f4f4f5',
                  textShadow: '0 2px 10px rgba(255,255,255,0.45)',
                  transform: 'skewX(-6deg) translateY(-28px)',
                  paddingLeft: '14px',
                }}
              >
                {state.everText}
              </div>

              {/* Neon green cursive script Videos */}
              <div
                className="font-stage-script neon-green-script select-none"
                style={{
                  fontSize: '112px',
                  lineHeight: 0.92,
                  paddingLeft: '44px',
                  marginTop: '-16px',
                  opacity: state.videosOpacity,
                  transform: `scale(${state.showVideosScript ? 1 : 0.92}) rotate(-4deg)`,
                }}
              >
                Videos
              </div>

              {/* Slanted metallic LIKE THESE? */}
              <div
                className="font-stage-wide italic font-black tracking-tight uppercase"
                style={{
                  fontSize: '39px',
                  lineHeight: 1,
                  color: '#f4f4f5',
                  textShadow: '0 2px 10px rgba(255,255,255,0.45)',
                  transform: 'skewX(-6deg) translateY(22px)',
                  paddingLeft: '4px',
                  minHeight: '42px',
                }}
              >
                {state.likeText}
              </div>
            </div>

            {/* Yellow/Gold & Orange-Red vertical film burn wipe (f=036..045) */}
            {state.burnPhase !== 'none' && (
              <div
                className="absolute inset-0"
                style={{
                  opacity: state.burnOpacity,
                  background:
                    state.burnPhase === 'yellow'
                      ? 'linear-gradient(180deg, #facc15 0%, #eab308 42%, #f59e0b 100%)'
                      : 'radial-gradient(ellipse at 25% 40%, #fb923c 0%, #ea580c 52%, #9a3412 84%, #1c1917 100%)',
                  mixBlendMode: 'normal',
                }}
              />
            )}
          </div>

          {/* Bottom phone scrubber bar */}
          <div className="flex h-[54px] items-center justify-between border-t border-white/15 bg-[#0e0e11] px-5 text-white/75">
            <div className="flex items-center gap-3 text-[11px]">
              <span className="h-2.5 w-2.5 border border-white/70" />
              <span className="font-studio-mono">‹ ›</span>
            </div>
            <div className="flex items-center gap-4 text-[12px]">
              <span>|◄</span>
              <span className="h-2.5 w-2.5 rounded-xs bg-[#d61128]" />
              <span>►|</span>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span>↻</span>
              <span>≡</span>
            </div>
          </div>
        </div>

        {/* RIGHT HALF: DaVinci Resolve Studio 18.5 Timeline (x=492..1182) */}
        <div
          className="absolute overflow-hidden bg-[#1b1b22]"
          style={{
            left: '492px',
            top: '0px',
            width: '690px',
            height: '720px',
            transform: `scale(${state.timelineZoom})`,
            transformOrigin: 'left center',
          }}
        >
          {/* Ruler header */}
          <div className="flex h-[46px] items-center border-b border-white/10 bg-[#23232b] px-3 text-[11px] text-white/70">
            <span className="font-studio-mono w-[108px] font-semibold text-white/95">
              01:00:07:14
            </span>
            <div className="flex flex-1 justify-between font-studio-mono text-[9px] text-white/55">
              <span>01:00:00:00</span>
              <span>01:00:04:00</span>
              <span>01:00:08:00</span>
              <span>01:00:12:00</span>
              <span>01:00:16:00</span>
            </div>
          </div>

          {/* Tracks Container */}
          <div className="relative h-[646px] w-full">
            {/* Video Tracks V13..V2 */}
            <div className="relative h-[264px] w-full border-b border-white/15">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={`vh-${i}`}
                  className="flex h-[22px] items-center border-b border-white/[0.06]"
                >
                  <div className="flex h-full w-[112px] shrink-0 items-center justify-between border-r border-white/12 bg-[#1f2027] px-2 text-[9px] text-white/70">
                    <span className="font-studio-mono font-semibold">V{13 - i}</span>
                    <div className="flex items-center gap-1 opacity-60">
                      <span className="h-2.5 w-3 rounded-[1px] border border-white/60" />
                      <span className="h-2.5 w-2.5 rounded-[1px] bg-white/30" />
                    </div>
                  </div>
                  <div className="h-full flex-1 bg-[#181920]" />
                </div>
              ))}
              {/* Positioned Video Clips */}
              <div className="pointer-events-none absolute top-0 right-0 bottom-0 left-[112px]">
                {VIDEO_CLIPS.map((clip, idx) => (
                  <div
                    key={idx}
                    className="absolute overflow-hidden rounded-[2px] px-1 text-[7px] font-medium text-white/90"
                    style={{
                      top: `${clip.track * 22 + 2}px`,
                      left: `${clip.x}%`,
                      width: `${clip.w}%`,
                      height: '18px',
                      backgroundColor: clip.color,
                      borderTop: `1.5px solid ${clip.border}`,
                      borderLeft: '1px solid rgba(255,255,255,0.2)',
                    }}
                  >
                    {clip.label && <span className="truncate">{clip.label}</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Audio Tracks Audio 1..Audio 12 */}
            <div className="relative h-[382px] w-full">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={`ah-${i}`}
                  className="flex h-[31.8px] items-center border-b border-white/[0.06]"
                >
                  <div className="flex h-full w-[112px] shrink-0 items-center justify-between border-r border-white/12 bg-[#1e1f26] px-2 text-[9px] text-white/70">
                    <div>
                      <div className="font-studio-mono text-[8.5px] font-semibold text-white/85">
                        Audio {i + 1}
                      </div>
                      <div className="text-[7px] text-white/45">M &nbsp; S</div>
                    </div>
                    <span className="font-studio-mono text-[7.5px] text-white/45">2.0</span>
                  </div>
                  <div className="h-full flex-1 bg-[#16171d]" />
                </div>
              ))}

              {/* Positioned Green Waveform Clips */}
              <div className="pointer-events-none absolute top-0 right-0 bottom-0 left-[112px]">
                {AUDIO_CLIPS.map((clip, idx) => (
                  <div
                    key={idx}
                    className="absolute flex flex-col justify-between overflow-hidden rounded-[2px]"
                    style={{
                      top: `${clip.track * 31.8 + 2}px`,
                      left: `${clip.x}%`,
                      width: `${clip.w}%`,
                      height: '27px',
                      backgroundColor: clip.color,
                      borderTop: `1.5px solid ${clip.border}`,
                      borderLeft: '1px solid rgba(255,255,255,0.2)',
                    }}
                  >
                    {clip.label && (
                      <div className="truncate bg-black/25 px-1 text-[7px] text-white/90">
                        {clip.label}
                      </div>
                    )}
                    <div className="flex-1">
                      <WaveformSvg seed={idx + 1} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bright Red Vertical Playhead */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-[#ef4444]"
              style={{
                left: `calc(112px + ${state.playheadPct}% * 0.83)`,
                boxShadow: '0 0 8px rgba(239,68,68,0.65)',
              }}
            >
              <div className="absolute -top-1 -left-[5px] h-0 w-0 border-x-[6px] border-t-[9px] border-x-transparent border-t-[#ef4444]" />
            </div>
          </div>

          {/* Bottom DaVinci Resolve status strip */}
          <div className="flex h-[28px] items-center justify-between border-t border-white/10 bg-[#14141a] px-3 text-[9px] text-white/75">
            <div className="flex items-center gap-2">
              <span className="font-semibold">DaVinci Resolve Studio 18.5</span>
              <span className="bg-[#dc2626] px-1.5 py-[1px] text-[8px] font-bold tracking-wider text-white">
                PUBLIC BETA
              </span>
            </div>
            <div className="flex items-center gap-4 text-white/50">
              <span>Cut</span>
              <span className="font-semibold text-white">Edit</span>
              <span>Fusion</span>
              <span>Color</span>
              <span>Fairlight</span>
            </div>
          </div>
        </div>
      </div>

      {/* FOREGROUND KINETIC ATTENTION SLAM + SWEEPING BLOCK CURSOR */}
      {state.showAttention && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {/* Ghost blurred echo behind foreground ATTENTION */}
          <div
            className="font-stage-wide absolute font-extrabold uppercase text-white select-none"
            style={{
              fontSize: '78px',
              letterSpacing: '0.03em',
              opacity: state.attentionGhostOpacity,
              filter: 'blur(9px)',
              transform: `scale(${state.attentionScale * 1.12}) translateY(10px)`,
            }}
          >
            {word}
          </div>

          {/* Crisp white ATTENTION with sweeping block cursor */}
          <div
            className="relative inline-flex items-center"
            style={{
              transform: `scale(${state.attentionScale})`,
            }}
          >
            <span
              className="font-stage-wide font-extrabold uppercase text-white select-none"
              style={{
                fontSize: '58px',
                lineHeight: 1,
                letterSpacing: '0.03em',
                transform: 'scaleX(1.07)',
                transformOrigin: 'center center',
                textShadow: '0 4px 18px rgba(0,0,0,0.85), 0 0 3px rgba(255,255,255,0.7)',
              }}
            >
              {word}
            </span>

            {/* Sweeping white block cursor (f=018..041) */}
            {state.showBlockCursor && (
              <div
                aria-hidden="true"
                className="absolute bg-[#f8fafc]"
                style={{
                  top: '-4px',
                  bottom: '-4px',
                  width: '32px',
                  left: `${cursorLeftPct}%`,
                  boxShadow: '0 0 14px rgba(255,255,255,0.85)',
                  opacity: 0.92,
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
