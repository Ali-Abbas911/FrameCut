import React, { useEffect, useRef } from 'react';
import { REFERENCE_VIDEO_URL } from '../../types/project';
import { getFilmGateJitter } from '../../utils/timeline';

interface FilmGateSceneProps {
  timeSec: number;
  isPlaying: boolean;
  scanlineIntensity: number;
}

/**
 * Scene 5 (f=311..329, 10.367s..11.000s)
 * Renders the authentic reference coastal harbor Super 8mm footage synced to currentTime,
 * wrapped in a sharp procedural Super 8mm rounded film gate with left sprocket notch,
 * blue/cyan chromatic halation edge bloom, and organic weave jitter.
 */
export const FilmGateScene: React.FC<FilmGateSceneProps> = ({
  timeSec,
  isPlaying,
  scanlineIntensity,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { dx, dy } = getFilmGateJitter(timeSec);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const target = Math.max(10.367, Math.min(10.96, timeSec));
    if (isPlaying) {
      if (Math.abs(video.currentTime - target) > 0.14) {
        video.currentTime = target;
      }
      if (video.paused) {
        video.play().catch(() => {});
      }
    } else {
      if (!video.paused) video.pause();
      if (Math.abs(video.currentTime - target) > 0.02) {
        video.currentTime = target;
      }
    }
  }, [timeSec, isPlaying]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#06070a]">
      {/* Synced footage layer with subtle gate weave */}
      <div
        className="absolute inset-0"
        style={{
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(1.015)`,
        }}
      >
        <video
          ref={videoRef}
          src={REFERENCE_VIDEO_URL}
          muted
          playsInline
          preload="auto"
          className="h-full w-full object-cover"
          style={{
            filter: 'contrast(1.06) saturate(1.12)',
          }}
        />
      </div>

      {/* Subtle chromatic cyan/blue halation on left sprocket edge */}
      <div
        className="pointer-events-none absolute"
        style={{
          left: '74px',
          top: '235px',
          width: '120px',
          height: '240px',
          borderRadius: '30px',
          background:
            'radial-gradient(circle at 20% 50%, rgba(56,189,248,0.42) 0%, rgba(37,99,235,0.22) 45%, rgba(0,0,0,0) 75%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Crisp Super 8mm black gate frame & left perforation cutout */}
      <svg
        viewBox="0 0 1280 720"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <mask id="super8-gate-mask">
            <rect x="0" y="0" width="1280" height="720" fill="white" />
            {/* Inner film frame opening */}
            <rect x="150" y="4" width="1028" height="712" rx="22" ry="22" fill="black" />
          </mask>
          <linearGradient id="sprocket-blue" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#3b82f6" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Left & right black sprocket pillars (subtle transparent blend so real video edge glows through) */}
        <rect x="0" y="0" width="80" height="720" fill="#070709" opacity="0.92" />
        <rect x="1174" y="0" width="106" height="720" fill="#060708" opacity="0.88" />
        <rect x="80" y="0" width="70" height="720" fill="url(#sprocket-blue)" />

        {/* Rounded Super 8 left sprocket perforation */}
        <rect
          x="74"
          y="258"
          width="96"
          height="204"
          rx="20"
          fill="#060607"
          stroke="rgba(147,197,253,0.4)"
          strokeWidth="2"
        />
      </svg>

      {/* Extra warm analog scanline pass over film gate */}
      {scanlineIntensity > 0 && (
        <div
          className="stage-scanlines-strong absolute inset-0"
          style={{ opacity: Math.min(0.65, 0.35 * scanlineIntensity) }}
        />
      )}
    </div>
  );
};
