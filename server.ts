import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const REFERENCE_VIDEO_PATH = path.join(
  __dirname,
  'public',
  'assets',
  'aistudio',
  'Ref_Clip_23s_to_34s_0193bf18.mp4',
);

const ALLOWED_VIDEO_MIMES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const MAX_VIDEO_BYTES = 15 * 1024 * 1024; // 15 MB binary limit

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ANALYSIS_MODEL = 'gemini-helium';

const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string', description: 'Concise 2-3 sentence overview of the video edit and visual concept.' },
    estimatedDuration: { type: 'string', description: 'Estimated duration (e.g., 11.0s).' },
    pacingStyle: { type: 'string', description: 'Editing rhythm, cut speed, and energy.' },
    typographyStyle: { type: 'string', description: 'Font styles, weights, spacing, and animations used.' },
    colorPalette: {
      type: 'array',
      items: { type: 'string' },
      description: 'Key hex color codes visible in the video (e.g., #f1f0f0, #0b0b0b, #d61128).',
    },
    scenes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          timecode: { type: 'string', description: 'Start-end time range (e.g., 00:00 - 00:01.5).' },
          title: { type: 'string', description: 'Short scene name.' },
          onScreenText: { type: 'string', description: 'Exact text visible on screen or "None".' },
          visualDescription: { type: 'string', description: 'Composition, icons, overlays, and motion effects.' },
          transition: { type: 'string', description: 'How the scene enters or exits.' },
          dominantColors: {
            type: 'array',
            items: { type: 'string' },
            description: '2-3 dominant hex codes in this scene.',
          },
        },
        required: ['timecode', 'title', 'onScreenText', 'visualDescription', 'transition', 'dominantColors'],
      },
    },
    keyTakeaways: {
      type: 'array',
      items: { type: 'string' },
      description: '3-5 actionable motion-reconstruction observations.',
    },
  },
  required: [
    'summary',
    'estimatedDuration',
    'pacingStyle',
    'typographyStyle',
    'colorPalette',
    'scenes',
    'keyTakeaways',
  ],
};

function getErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    return err.message;
  }
  return 'Unexpected server error while analyzing video.';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, model: ANALYSIS_MODEL });
  });

  app.post('/api/analyze-video', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Check your Settings > Secrets panel.',
        });
        return;
      }

      const body = req.body ?? {};
      const useReference = Boolean(body.useReference);
      const customPrompt =
        typeof body.prompt === 'string' && body.prompt.trim().length > 0
          ? body.prompt.trim().slice(0, 600)
          : '';

      let videoBase64 = '';
      let mimeType = 'video/mp4';

      if (useReference) {
        if (!fs.existsSync(REFERENCE_VIDEO_PATH)) {
          res.status(404).json({ error: 'Reference video file not found on server.' });
          return;
        }
        const buf = fs.readFileSync(REFERENCE_VIDEO_PATH);
        videoBase64 = buf.toString('base64');
        mimeType = 'video/mp4';
      } else {
        if (typeof body.videoBase64 !== 'string' || typeof body.mimeType !== 'string') {
          res.status(400).json({ error: 'Provide either useReference: true or a valid video file.' });
          return;
        }
        const normalizedMime = body.mimeType.split(';')[0].trim().toLowerCase();
        if (!ALLOWED_VIDEO_MIMES.has(normalizedMime)) {
          res.status(400).json({ error: 'Unsupported video format. Upload MP4, WebM, or MOV.' });
          return;
        }
        const approxBytes = Math.floor((body.videoBase64.length * 3) / 4);
        if (approxBytes === 0 || approxBytes > MAX_VIDEO_BYTES) {
          res.status(413).json({ error: 'Video must be non-empty and under 15 MB.' });
          return;
        }
        videoBase64 = body.videoBase64;
        mimeType = normalizedMime;
      }

      const promptText = [
        'Break down this video shot by shot for a high-accuracy motion graphics reconstruction.',
        'Capture exact on-screen copy, scene timecodes, transitions, typography characteristics, scanlines or film overlays, and approximate hex colors.',
        customPrompt ? `Extra focus requested by user: ${customPrompt}` : '',
      ]
        .filter(Boolean)
        .join(' ');

      const interaction = await ai.interactions.create({
        model: ANALYSIS_MODEL,
        system_instruction:
          'You are a senior motion graphics director and video editor. Return accurate, structured JSON breakdowns strictly matching the requested schema.',
        input: [
          {
            type: 'video',
            mime_type: mimeType,
            data: videoBase64,
          },
          {
            type: 'text',
            text: promptText,
          },
        ],
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ANALYSIS_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'The model returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        ...parsed,
        modelUsed: ANALYSIS_MODEL,
      });
    } catch (err: unknown) {
      const msg = getErrorMessage(err);
      const isQuota = /RESOURCE_EXHAUSTED|429|quota/i.test(msg);
      const isAuth = /PERMISSION_DENIED|API_KEY_INVALID|403/i.test(msg);
      const status = isQuota ? 429 : isAuth ? 403 : 500;
      const friendly = isQuota
        ? 'API quota exceeded. Please try again shortly or verify your key tier in Settings > Secrets.'
        : isAuth
          ? 'API key rejected or invalid. Please check Settings > Secrets.'
          : msg;
      res.status(status).json({ error: friendly });
    }
  });

  // Serve public assets directly in both dev and production
  app.use('/assets', express.static(path.join(__dirname, 'public', 'assets')));

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FrameCut server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
