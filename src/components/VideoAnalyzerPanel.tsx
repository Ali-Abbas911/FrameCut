import React, { useRef, useState } from 'react';
import { Loader2, Upload, Film } from 'lucide-react';
import { VideoAnalysisResult } from '../types/project';

const MAX_CLIENT_BYTES = 15 * 1024 * 1024;

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const idx = res.indexOf(',');
      resolve(idx >= 0 ? res.slice(idx + 1) : res);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export const VideoAnalyzerPanel: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VideoAnalysisResult | null>(null);

  const runAnalysis = async (useReference: boolean) => {
    setError(null);
    setIsLoading(true);
    try {
      let payload: Record<string, unknown> = {
        useReference,
        prompt: customPrompt.trim(),
      };

      if (!useReference) {
        if (!selectedFile) {
          setError('Choose a video file (MP4, WebM, or MOV) first.');
          setIsLoading(false);
          return;
        }
        if (selectedFile.size > MAX_CLIENT_BYTES) {
          setError('Video file exceeds the 15 MB upload limit.');
          setIsLoading(false);
          return;
        }
        const videoBase64 = await fileToBase64(selectedFile);
        payload = {
          useReference: false,
          videoBase64,
          mimeType: selectedFile.type || 'video/mp4',
          fileName: selectedFile.name,
          prompt: customPrompt.trim(),
        };
      }

      const res = await fetch('/api/analyze-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Analysis failed with status ${res.status}.`);
      }

      setResult(data as VideoAnalysisResult);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to analyze video.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-100">
          Video Content Analyzer
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          Extract scene timecodes, on-screen copy, typography cues, transitions, and color palettes from the reference clip or your own upload.
        </p>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="space-y-1.5">
            <label
              htmlFor="analysis-focus"
              className="block text-xs font-medium text-zinc-300"
            >
              Optional analysis focus
            </label>
            <input
              id="analysis-focus"
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="e.g. Focus on exact transition timings and red accent typography"
              className="w-full rounded-md border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#d61128] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => runAnalysis(true)}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-[#d61128] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#b90e22] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Film className="h-3.5 w-3.5" />
              )}
              Analyze Reference Clip
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              className="sr-only"
              aria-label="Upload custom video file"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setSelectedFile(file);
                setError(null);
              }}
            />

            <button
              type="button"
              disabled={isLoading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md border border-white/15 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              {selectedFile ? 'Replace Video' : 'Upload Video'}
            </button>

            {selectedFile && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => runAnalysis(false)}
                className="whitespace-nowrap shrink-0 rounded-md bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white disabled:opacity-60 cursor-pointer"
              >
                Analyze Upload
              </button>
            )}
          </div>

          {selectedFile && (
            <p className="text-xs text-zinc-400">
              Selected: <span className="text-zinc-200">{selectedFile.name}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-studio-mono">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </span>
            </p>
          )}
        </div>

        <div className="rounded-lg border border-white/10 bg-white/[0.02] p-4 text-xs text-zinc-400 leading-relaxed lg:col-span-5">
          <p className="font-medium text-zinc-200">What gets extracted</p>
          <p className="mt-2">
            Scene-by-scene timecodes, verbatim on-screen titles, visual overlays, transition mechanics, typography characteristics, dominant hex swatches, and pacing guidance.
          </p>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#d61128]/50 bg-[#d61128]/10 px-4 py-3 text-sm text-zinc-100"
        >
          <span className="font-semibold text-[#ff8a96]">Analysis unavailable: </span>
          {error}
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-5 py-6 text-sm text-zinc-300">
          <Loader2 className="h-4 w-4 animate-spin text-[#d61128]" />
          <span>Inspecting frames, motion cues, and typography...</span>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !result && !error && (
        <div className="rounded-lg border border-dashed border-white/15 py-14 text-center">
          <p className="text-sm text-zinc-300">No video breakdown generated yet.</p>
          <p className="mt-1 text-xs text-zinc-500">
            Click Analyze Reference Clip or upload an MP4/WebM/MOV file under 15 MB.
          </p>
        </div>
      )}

      {/* Results */}
      {!isLoading && result && (
        <div className="space-y-8 border-t border-white/10 pt-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-8">
              <h3 className="text-base font-semibold text-zinc-100">Edit Overview</h3>
              <p className="text-sm leading-relaxed text-zinc-300">{result.summary}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-zinc-400">
                <span>Duration: {result.estimatedDuration}</span>
                <span aria-hidden="true">·</span>
                <span>Pacing: {result.pacingStyle}</span>
                <span aria-hidden="true">·</span>
                <span>Model: {result.modelUsed}</span>
              </div>
            </div>
            <div className="space-y-2 lg:col-span-4">
              <h3 className="text-sm font-semibold text-zinc-100">Extracted Palette</h3>
              <div className="flex flex-wrap gap-3">
                {result.colorPalette.map((hex, idx) => (
                  <div key={`${hex}-${idx}`} className="flex items-center gap-1.5 text-xs font-studio-mono text-zinc-300">
                    <span
                      className="inline-block h-3.5 w-3.5 rounded-xs border border-white/25"
                      style={{ backgroundColor: hex }}
                      aria-hidden="true"
                    />
                    {hex}
                  </div>
                ))}
              </div>
              <p className="pt-2 text-xs text-zinc-400">
                <span className="text-zinc-200 font-medium">Typography:</span>{' '}
                {result.typographyStyle}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-semibold text-zinc-100">Detected Scenes</h3>
            <div className="divide-y divide-white/10 border-t border-b border-white/10">
              {result.scenes.map((scene, idx) => (
                <div
                  key={`${scene.timecode}-${idx}`}
                  className="grid grid-cols-1 gap-3 py-4 md:grid-cols-12"
                >
                  <div className="font-studio-mono text-xs text-zinc-400 md:col-span-2">
                    {scene.timecode}
                  </div>
                  <div className="space-y-1 md:col-span-4">
                    <div className="text-sm font-semibold text-zinc-100">{scene.title}</div>
                    <div className="text-xs text-zinc-400">Text: {scene.onScreenText}</div>
                  </div>
                  <div className="space-y-1 text-xs text-zinc-300 md:col-span-4">
                    <p>{scene.visualDescription}</p>
                    <p className="text-zinc-500">Transition: {scene.transition}</p>
                  </div>
                  <div className="flex flex-wrap items-start gap-2 md:col-span-2 md:justify-end">
                    {scene.dominantColors.map((hex, cIdx) => (
                      <span
                        key={`${hex}-${cIdx}`}
                        className="inline-flex items-center gap-1 font-studio-mono text-[11px] text-zinc-400"
                      >
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-xs border border-white/20"
                          style={{ backgroundColor: hex }}
                          aria-hidden="true"
                        />
                        {hex}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {result.keyTakeaways.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-zinc-100">Reconstruction Notes</h3>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-zinc-300">
                {result.keyTakeaways.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
