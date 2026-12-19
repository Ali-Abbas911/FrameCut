import { FPS, SceneId, SceneSpec, TOTAL_DURATION, TOTAL_FRAMES } from '../types/project';

/**
 * Exact frame-measured scene cuts from Ref_Clip_23s_to_34s_0193bf18.mp4 (1280x720 @ 30fps, 330 frames).
 */
export const SCENES: SceneSpec[] = [
  {
    id: 'split-hook',
    index: 1,
    title: 'Split-Screen Hook',
    subtitle: 'Phone feed + DaVinci Resolve 18.5 timeline with whip-blur wipe',
    startFrame: 0,
    endFrame: 46,
    startTime: 0,
    endTime: 46 / FPS, // 1.533s
    jumpTime: 1.0,
    backgroundHex: '#0a0a0c',
    accentHex: '#4ade80',
    typography: 'Archivo Extended Bold + Yellowtail Script',
    notes: 'Horizontal whip motion blur slams at f=009 (0.300s). Block cursor sweeps across ATTENTION from f=018–039 while yellow (f=036) and orange (f=039) film burns flash inside the phone.',
  },
  {
    id: 'attention-title',
    index: 2,
    title: 'Attention Statement',
    subtitle: 'Typed period & cursor blink on scanline paper canvas',
    startFrame: 46,
    endFrame: 117,
    startTime: 46 / FPS, // 1.533s
    endTime: 117 / FPS, // 3.900s
    jumpTime: 2.53,
    backgroundHex: '#f1f0f0',
    accentHex: '#0b0b0b',
    typography: 'Archivo Extended ExtraBold (wdth 125)',
    notes: 'Hard cut at f=046 (1.533s). Brief underscore blink at f=066 (2.200s), period types in with underscore at f=075 (2.500s), cursor clears at f=080 (2.667s).',
  },
  {
    id: 'daily-views',
    index: 3,
    title: 'Daily Views Stack',
    subtitle: 'Staggered TikTok, YouTube Shorts, and Instagram metrics',
    startFrame: 117,
    endFrame: 255,
    startTime: 117 / FPS, // 3.900s
    endTime: 255 / FPS, // 8.500s
    jumpTime: 7.8,
    backgroundHex: '#f1f0f0',
    accentHex: '#d61128',
    typography: 'Archivo Extended + #d61128 black-outlined numerals',
    notes: 'TikTok 1B enters at f=117 (3.900s). 50B text enters at f=146 (4.867s) followed 3 frames later by Shorts icon at f=149 (4.967s). Instagram 200B enters at f=203 (6.767s).',
  },
  {
    id: 'short-form',
    index: 4,
    title: 'Short Form Content',
    subtitle: 'Headline + typewriter hashtag + 1-frame blink-out flash',
    startFrame: 255,
    endFrame: 311,
    startTime: 255 / FPS, // 8.500s
    endTime: 311 / FPS, // 10.367s
    jumpTime: 9.2,
    backgroundHex: '#f1f0f0',
    accentHex: '#0b0b0b',
    typography: 'Archivo Extended + Courier Prime',
    notes: 'Hard cut at f=255 (8.500s). At f=310 (10.333s), headline and hashtag blink out for 1 frame leaving only 2023 before the film gate slams in.',
  },
  {
    id: 'film-gate',
    index: 5,
    title: 'Super 8mm Film Gate',
    subtitle: 'Coastal hillside harbor frame with sprocket halation',
    startFrame: 311,
    endFrame: 330,
    startTime: 311 / FPS, // 10.367s
    endTime: TOTAL_DURATION, // 11.000s
    jumpTime: 10.55,
    backgroundHex: '#09090b',
    accentHex: '#2563eb',
    typography: 'Analog sprocket frame + RGB halation',
    notes: 'Hard cut at f=311 (10.367s) to Super 8mm rounded gate with left perforation notch, cyan/blue chromatic spill, and synced reference footage.',
  },
];

export function clampTime(timeSec: number): number {
  if (!Number.isFinite(timeSec)) return 0;
  return Math.max(0, Math.min(TOTAL_DURATION - 0.001, timeSec));
}

export function timeToFrame(timeSec: number): number {
  const t = clampTime(timeSec);
  return Math.min(TOTAL_FRAMES - 1, Math.floor(t * FPS + 1e-6));
}

export function frameToTime(frame: number): number {
  const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(frame)));
  return clamped / FPS;
}

export function formatTimecode(timeSec: number): string {
  const t = clampTime(timeSec);
  const totalFrames = Math.floor(t * FPS + 1e-6);
  const secs = Math.floor(totalFrames / FPS);
  const frames = totalFrames % FPS;
  const mins = Math.floor(secs / 60);
  const remSecs = secs % 60;
  return `${String(mins).padStart(2, '0')}:${String(remSecs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
}

export function formatSeconds(timeSec: number): string {
  return `${clampTime(timeSec).toFixed(2)}s`;
}

export function getSceneAtTime(timeSec: number): SceneSpec {
  const frame = timeToFrame(timeSec);
  for (const scene of SCENES) {
    if (frame >= scene.startFrame && frame < scene.endFrame) {
      return scene;
    }
  }
  return SCENES[SCENES.length - 1];
}

export function getSceneById(id: SceneId): SceneSpec {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}

/**
 * Scene 1 micro-choreography state (f=000..045 / 0.000s..1.533s).
 */
export interface SplitHookState {
  frame: number;
  everText: string;
  showVideosScript: boolean;
  videosOpacity: number;
  likeText: string;
  whipBlurPx: number; // Horizontal motion blur strength
  showAttention: boolean;
  attentionScale: number;
  attentionGhostOpacity: number;
  cursorProgress: number; // 0..1 block cursor sweeping across ATTENTION
  showBlockCursor: boolean;
  burnPhase: 'none' | 'yellow' | 'orange';
  burnOpacity: number;
  timelineZoom: number;
  playheadPct: number;
}

export function getSplitHookState(timeSec: number): SplitHookState {
  const f = timeToFrame(timeSec);

  // "EVER" -> "EVER S" -> "EVER SE" -> "EVER SEE"
  let everText = 'EVER';
  if (f >= 2 && f < 5) everText = 'EVER S';
  else if (f >= 5 && f < 8) everText = 'EVER SE';
  else if (f >= 8) everText = 'EVER SEE';

  const showVideosScript = f >= 18;
  const videosOpacity = f < 18 ? 0 : Math.min(1, (f - 17) / 4);

  // "LIKE TH" -> "LIKE THES" -> "LIKE THESE?"
  let likeText = '';
  if (f >= 24 && f < 27) likeText = 'LI';
  else if (f >= 27 && f < 30) likeText = 'LIKE ';
  else if (f >= 30 && f < 33) likeText = 'LIKE TH';
  else if (f >= 33 && f < 36) likeText = 'LIKE THES';
  else if (f >= 36) likeText = 'LIKE THESE?';

  // Horizontal whip-blur envelope peaks at f=009..015 (0.300s..0.500s)
  let whipBlurPx = 0;
  if (f >= 8 && f <= 17) {
    const peak = 1 - Math.abs(f - 11.5) / 5.5;
    whipBlurPx = Math.max(0, peak * 18);
  } else if (f === 6 || f === 7) {
    whipBlurPx = 4;
  }

  const showAttention = f >= 8;
  const attentionScale = f < 9 ? 1.18 : f <= 16 ? 1.0 + (16 - f) * 0.015 : 1.0;
  const attentionGhostOpacity = f >= 8 && f <= 17 ? 0.65 : f <= 38 ? 0.28 : 0.14;

  // Block cursor sweeps across ATTENTION from f=018 (0.600s) to f=042 (1.400s)
  const showBlockCursor = f >= 18 && f <= 41;
  const cursorProgress = showBlockCursor ? Math.max(0, Math.min(1, (f - 18) / 22)) : 0;

  // Yellow flash f=036..038, orange-red film burn f=039..045
  let burnPhase: 'none' | 'yellow' | 'orange' = 'none';
  let burnOpacity = 0;
  if (f >= 36 && f <= 38) {
    burnPhase = 'yellow';
    burnOpacity = 0.88 - (f - 36) * 0.06;
  } else if (f >= 39 && f <= 45) {
    burnPhase = 'orange';
    burnOpacity = 0.92;
  }

  // Slight camera push-in on DaVinci timeline
  const timelineZoom = 1 + Math.min(1, f / 45) * 0.03;
  const playheadPct = 42 + (f / 45) * 6;

  return {
    frame: f,
    everText,
    showVideosScript,
    videosOpacity,
    likeText,
    whipBlurPx,
    showAttention,
    attentionScale,
    attentionGhostOpacity,
    cursorProgress,
    showBlockCursor,
    burnPhase,
    burnOpacity,
    timelineZoom,
    playheadPct,
  };
}

/**
 * Scene 2 micro-choreography state (f=046..116 / 1.533s..3.900s).
 */
export interface AttentionTitleState {
  showDot: boolean;
  showCursor: boolean;
  entryOffsetY: number;
  entryScale: number;
}

export function getAttentionTitleState(timeSec: number): AttentionTitleState {
  const f = timeToFrame(timeSec);
  const localF = Math.max(0, f - 46);
  // Subtle crisp settle in first 3 frames
  const entryScale = localF < 3 ? 1.018 - localF * 0.006 : 1.0;
  const entryOffsetY = localF < 2 ? -2 + localF : 0;

  // Measured exact states:
  // f=065..067 (2.167s..2.233s): brief underscore blink before dot
  // f=075..079 (2.500s..2.633s): period typed + underscore cursor
  // f=080..116 (2.667s..3.867s): clean "ATTENTION."
  const showDot = f >= 75;
  const showCursor = (f >= 65 && f <= 67) || (f >= 75 && f <= 79);

  return {
    showDot,
    showCursor,
    entryOffsetY,
    entryScale,
  };
}

/**
 * Scene 3 micro-choreography state (f=117..254 / 3.900s..8.500s).
 */
export interface DailyViewsState {
  row1Visible: boolean;
  row1TiltDeg: number;
  row1IconScale: number;
  row2TextVisible: boolean;
  row2IconVisible: boolean;
  row2OffsetX: number;
  row3Visible: boolean;
  row3OffsetY: number;
  row3IconScale: number;
  headingSettle: number;
}

export function getDailyViewsState(timeSec: number): DailyViewsState {
  const f = timeToFrame(timeSec);

  const row1Visible = f >= 117;
  // Crisp micro-settle tilt on entry (like f=117 frame in cut_daily_10fps)
  const r1Local = Math.max(0, f - 117);
  const row1TiltDeg = r1Local === 0 ? -4 : r1Local === 1 ? -1.5 : 0;
  const row1IconScale = r1Local === 0 ? 0.88 : r1Local === 1 ? 1.05 : 1;

  // Measured: text appears f=146 (4.867s), YouTube Shorts icon pops f=149 (4.967s)
  const row2TextVisible = f >= 146;
  const row2IconVisible = f >= 149;
  const r2Local = Math.max(0, f - 146);
  const row2OffsetX = r2Local === 0 ? 10 : r2Local === 1 ? 3 : 0;

  // Measured: Instagram icon + 200 billion enters f=203 (6.767s)
  const row3Visible = f >= 203;
  const r3Local = Math.max(0, f - 203);
  const row3OffsetY = r3Local === 0 ? 6 : r3Local === 1 ? 2 : 0;
  const row3IconScale = r3Local === 0 ? 0.86 : r3Local === 1 ? 1.04 : 1;

  const headingSettle = r1Local < 2 ? 1.02 - r1Local * 0.01 : 1;

  return {
    row1Visible,
    row1TiltDeg,
    row1IconScale,
    row2TextVisible,
    row2IconVisible,
    row2OffsetX,
    row3Visible,
    row3OffsetY,
    row3IconScale,
    headingSettle,
  };
}

/**
 * Scene 4 micro-choreography state (f=255..310 / 8.500s..10.367s).
 */
export interface ShortFormState {
  showHeadline: boolean;
  showTag: boolean;
  showYear: boolean;
  settleScale: number;
}

export function getShortFormState(timeSec: number): ShortFormState {
  const f = timeToFrame(timeSec);
  const local = Math.max(0, f - 255);
  // Measured exact 1-frame blink-out at f=310 (10.333s) leaving only 2023
  const isBlinkFrame = f === 310;
  return {
    showHeadline: !isBlinkFrame,
    showTag: !isBlinkFrame,
    showYear: true,
    settleScale: local === 0 ? 1.02 : 1,
  };
}

/**
 * Scene 5 organic Super 8mm film gate jitter (f=311..329 / 10.367s..11.000s).
 */
export function getFilmGateJitter(timeSec: number): { dx: number; dy: number } {
  const f = timeToFrame(timeSec);
  // Deterministic subtle 8mm gate weave
  const dx = Math.sin(f * 2.1) * 1.4;
  const dy = Math.cos(f * 3.7) * 1.2;
  return { dx, dy };
}
