export type SceneId =
  | 'split-hook'
  | 'attention-title'
  | 'daily-views'
  | 'short-form'
  | 'film-gate';

export type StudioView = 'reconstruct' | 'compare' | 'timeline' | 'analyze';

export type CompareMode = 'split' | 'side-by-side' | 'onion' | 'diff';

export interface SceneSpec {
  id: SceneId;
  index: number;
  title: string;
  subtitle: string;
  startFrame: number;
  endFrame: number;
  startTime: number;
  endTime: number;
  jumpTime: number;
  backgroundHex: string;
  accentHex: string;
  typography: string;
  notes: string;
}

export interface ReconstructionConfig {
  attentionWord: string;
  dailyHeading: string;
  metric1Value: string;
  metric1Unit: string;
  metric2Value: string;
  metric2Unit: string;
  metric3Value: string;
  metric3Unit: string;
  shortFormTitle: string;
  shortFormTag: string;
  yearLabel: string;
  scanlineIntensity: number; // 0..1.5
  showWatermark: boolean;
  audioEnabled: boolean;
}

export interface VideoAnalysisScene {
  timecode: string;
  title: string;
  onScreenText: string;
  visualDescription: string;
  transition: string;
  dominantColors: string[];
}

export interface VideoAnalysisResult {
  summary: string;
  estimatedDuration: string;
  pacingStyle: string;
  typographyStyle: string;
  colorPalette: string[];
  scenes: VideoAnalysisScene[];
  keyTakeaways: string[];
  modelUsed: string;
}

export const REFERENCE_VIDEO_URL = '/assets/aistudio/Ref_Clip_23s_to_34s_0193bf18.mp4';
export const FPS = 30;
export const TOTAL_FRAMES = 330;
export const TOTAL_DURATION = TOTAL_FRAMES / FPS; // 11.000s
export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;

export const DEFAULT_CONFIG: ReconstructionConfig = {
  attentionWord: 'ATTENTION',
  dailyHeading: 'Daily Views',
  metric1Value: '1',
  metric1Unit: 'billion/ daily',
  metric2Value: '50',
  metric2Unit: 'billion/ daily',
  metric3Value: '200',
  metric3Unit: 'billion/ daily',
  shortFormTitle: 'Short Form Content.',
  shortFormTag: '#EditShareDominate',
  yearLabel: '2023',
  scanlineIntensity: 1,
  showWatermark: false,
  audioEnabled: true,
};
