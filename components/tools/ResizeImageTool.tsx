'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Archive,
  Download,
  Link2,
  Link2Off,
  Loader2,
  Scaling,
  Trash2,
} from 'lucide-react';
import { Dropzone } from '@/components/Dropzone';
import {
  canvasToBlob,
  downloadAsZip,
  downloadBlob,
  drawResizedImage,
  extensionForMime,
  formatBytes,
  loadImageFromBlob,
  stripExtension,
} from '@/lib/image-utils';

interface ResizeItem {
  id: string;
  file: File;
  previewUrl: string;
  origW: number;
  origH: number;
  resultBlob?: Blob;
  resultName?: string;
  resultW?: number;
  resultH?: number;
}

type ResizeMode = 'pixels' | 'percent' | 'preset';
type FitMode = 'cover' | 'contain' | 'stretch';

const SOCIAL_PRESETS = [
  { id: 'ig-square', label: 'Instagram Square Post', w: 1080, h: 1080 },
  { id: 'ig-portrait', label: 'Instagram Portrait Post (4:5)', w: 1080, h: 1350 },
  { id: 'ig-story', label: 'Instagram Story / Reel (9:16)', w: 1080, h: 1920 },
  { id: 'yt-thumb', label: 'YouTube Thumbnail (16:9)', w: 1280, h: 720 },
  { id: 'x-header', label: 'X (Twitter) Header', w: 1500, h: 500 },
  { id: 'li-banner', label: 'LinkedIn Personal Banner', w: 1584, h: 396 },
  { id: 'fb-cover', label: 'Facebook Cover Photo', w: 820, h: 312 },
  { id: 'pin-standard', label: 'Pinterest Standard Pin', w: 1000, h: 1500 },
] as const;

export function ResizeImageTool() {
  const [items, setItems] = useState<ResizeItem[]>([]);
  const [mode, setMode] = useState<ResizeMode>('pixels');
  const [width, setWidth] = useState<number>(1200);
  const [height, setHeight] = useState<number>(800);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [percent, setPercent] = useState<number>(50);
  const [presetId, setPresetId] = useState<string>(SOCIAL_PRESETS[0].id);
  const [fitMode, setFitMode] = useState<FitMode>('cover');
  const [padColor, setPadColor] = useState<string>('#FFFFFF');
  const [outputMime, setOutputMime] = useState<'original' | 'image/jpeg' | 'image/png' | 'image/webp'>('original');
  const [quality, setQuality] = useState<number>(90);
  const [busy, setBusy] = useState(false);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const firstRatio = items[0] ? items[0].origW / items[0].origH : 1.5;

  const addFiles = async (files: File[]) => {
    const loaded: ResizeItem[] = [];
    for (const file of files) {
      try {
        const img = await loadImageFromBlob(file);
        const previewUrl = URL.createObjectURL(file);
        urlsRef.current.push(previewUrl);
        loaded.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          previewUrl,
          origW: img.naturalWidth,
          origH: img.naturalHeight,
        });
      } catch {
        // skip unreadable files
      }
    }
    if (loaded.length === 0) return;
    setItems((prev) => {
      if (prev.length === 0) {
        setWidth(loaded[0].origW);
        setHeight(loaded[0].origH);
      }
      return [...prev, ...loaded];
    });
  };

  const handleWidthChange = (nextW: number) => {
    const safeW = Math.max(1, Math.min(16000, Math.round(nextW || 1)));
    setWidth(safeW);
    if (lockAspect && firstRatio > 0) {
      setHeight(Math.max(1, Math.round(safeW / firstRatio)));
    }
  };

  const handleHeightChange = (nextH: number) => {
    const safeH = Math.max(1, Math.min(16000, Math.round(nextH || 1)));
    setHeight(safeH);
    if (lockAspect && firstRatio > 0) {
      setWidth(Math.max(1, Math.round(safeH * firstRatio)));
    }
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearAll = () => {
    items.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    setItems([]);
  };

  const resizeAll = async () => {
    if (items.length === 0 || busy) return;
    setBusy(true);
    try {
      const preset = SOCIAL_PRESETS.find((p) => p.id === presetId) ?? SOCIAL_PRESETS[0];

      const updated: ResizeItem[] = [];
      for (const item of items) {
        const img = await loadImageFromBlob(item.file);
        let targetW = width;
        let targetH = height;
        let fit: FitMode = 'stretch';

        if (mode === 'percent') {
          targetW = Math.max(1, Math.round((item.origW * percent) / 100));
          targetH = Math.max(1, Math.round((item.origH * percent) / 100));
        } else if (mode === 'preset') {
          targetW = preset.w;
          targetH = preset.h;
          fit = fitMode;
        } else if (lockAspect) {
          targetW = width;
          targetH = Math.max(1, Math.round((width * item.origH) / item.origW));
        }

        const mime =
          outputMime === 'original'
            ? item.file.type === 'image/png' || item.file.type === 'image/webp'
              ? item.file.type
              : 'image/jpeg'
            : outputMime;

        const canvas = drawResizedImage(img, targetW, targetH, {
          fit,
          background: padColor,
          fillBackground: mime === 'image/jpeg' || fit === 'contain',
        });

        const blob = await canvasToBlob(canvas, mime, quality / 100);
        const ext = extensionForMime(mime);
        const resultName = `${stripExtension(item.file.name)}-${targetW}x${targetH}.${ext}`;

        updated.push({
          ...item,
          resultBlob: blob,
          resultName,
          resultW: targetW,
          resultH: targetH,
        });
      }
      setItems(updated);
    } finally {
      setBusy(false);
    }
  };

  const doneItems = items.filter((i) => i.resultBlob && i.resultName);

  return (
    <div className="space-y-6">
      <Dropzone
        onFiles={addFiles}
        multiple
        compact={items.length > 0}
        title={items.length > 0 ? 'Add more images to resize' : 'Drop images to resize by pixels, % or preset'}
        subtitle="Sharp multi-step resampling right inside your browser"
      />

      {/* Mode Tabs */}
      <div className="rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-4">
        <div className="flex flex-wrap gap-2 border-b border-[#E5E7EB] pb-3" role="tablist" aria-label="Resize mode">
          {(
            [
              { id: 'pixels', label: 'Exact Pixels' },
              { id: 'percent', label: 'By Percentage' },
              { id: 'preset', label: 'Social Media Presets' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => setMode(tab.id)}
              className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                mode === tab.id
                  ? 'bg-[#1D4ED8] text-white'
                  : 'border border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-4">
          {mode === 'pixels' && (
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-36">
                <label htmlFor="resize-w" className="block text-xs font-medium text-[#4B5563]">
                  Width (px)
                </label>
                <input
                  id="resize-w"
                  type="number"
                  min={1}
                  max={16000}
                  value={width}
                  onChange={(e) => handleWidthChange(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827]"
                />
              </div>

              <button
                type="button"
                onClick={() => setLockAspect((v) => !v)}
                aria-pressed={lockAspect}
                title={lockAspect ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
                className={`inline-flex h-[38px] items-center gap-1.5 rounded-md border px-3 text-xs font-medium ${
                  lockAspect
                    ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'border-[#D1D5DB] bg-white text-[#4B5563]'
                }`}
              >
                {lockAspect ? <Link2 className="h-4 w-4" aria-hidden="true" /> : <Link2Off className="h-4 w-4" aria-hidden="true" />}
                <span>{lockAspect ? 'Locked' : 'Unlocked'}</span>
              </button>

              <div className="w-36">
                <label htmlFor="resize-h" className="block text-xs font-medium text-[#4B5563]">
                  Height (px)
                </label>
                <input
                  id="resize-h"
                  type="number"
                  min={1}
                  max={16000}
                  value={height}
                  onChange={(e) => handleHeightChange(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827]"
                />
              </div>
            </div>
          )}

          {mode === 'percent' && (
            <div className="max-w-md space-y-3">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="resize-pct" className="font-medium text-[#111827]">
                  Scale Percentage
                </label>
                <span className="font-mono text-xs font-semibold text-[#1D4ED8]">{percent}%</span>
              </div>
              <input
                id="resize-pct"
                type="range"
                min={10}
                max={200}
                step={5}
                value={percent}
                onChange={(e) => setPercent(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex flex-wrap gap-2">
                {[25, 50, 75, 100, 150].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPercent(p)}
                    className={`rounded border px-2.5 py-1 text-xs font-medium ${
                      percent === p
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'border-[#E5E7EB] bg-white text-[#4B5563]'
                    }`}
                  >
                    {p}%
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === 'preset' && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="resize-preset" className="block text-xs font-medium text-[#4B5563]">
                  Platform Preset
                </label>
                <select
                  id="resize-preset"
                  value={presetId}
                  onChange={(e) => setPresetId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827]"
                >
                  {SOCIAL_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label} ({p.w}×{p.h})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="resize-fit" className="block text-xs font-medium text-[#4B5563]">
                  Fit Behavior
                </label>
                <select
                  id="resize-fit"
                  value={fitMode}
                  onChange={(e) => setFitMode(e.target.value as FitMode)}
                  className="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827]"
                >
                  <option value="cover">Crop to fill frame</option>
                  <option value="contain">Fit inside with padding</option>
                  <option value="stretch">Stretch to exact frame</option>
                </select>
              </div>

              {fitMode === 'contain' && (
                <div>
                  <label htmlFor="resize-pad" className="block text-xs font-medium text-[#4B5563]">
                    Padding Color
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      id="resize-pad"
                      type="color"
                      value={padColor}
                      onChange={(e) => setPadColor(e.target.value)}
                      className="h-9 w-12 cursor-pointer rounded border border-[#D1D5DB] bg-white p-0.5"
                    />
                    <span className="font-mono text-xs text-[#4B5563]">{padColor}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Output Format + Quality */}
          <div className="mt-4 grid gap-4 border-t border-[#E5E7EB] pt-4 sm:grid-cols-2">
            <div>
              <label htmlFor="resize-format" className="block text-xs font-medium text-[#4B5563]">
                Output Format
              </label>
              <select
                id="resize-format"
                value={outputMime}
                onChange={(e) => setOutputMime(e.target.value as typeof outputMime)}
                className="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827]"
              >
                <option value="original">Keep original format</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG (lossless)</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-[#4B5563]">
                <label htmlFor="resize-q">Export Quality</label>
                <span className="font-mono font-semibold text-[#1D4ED8]">{quality}%</span>
              </div>
              <input
                id="resize-q"
                type="range"
                min={50}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-2.5 w-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <p className="text-sm text-[#4B5563]">
            <span className="font-semibold text-[#111827]">{items.length}</span>{' '}
            {items.length === 1 ? 'image' : 'images'} loaded
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={resizeAll}
              disabled={busy}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Scaling className="h-4 w-4" aria-hidden="true" />}
              <span>Resize {items.length === 1 ? 'Image' : `All (${items.length})`}</span>
            </button>

            {doneItems.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadAsZip(
                    doneItems.map((i) => ({ blob: i.resultBlob!, filename: i.resultName! })),
                    'pixelbench-resized.zip'
                  )
                }
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#1D4ED8] bg-white px-4 py-2 text-sm font-medium text-[#1D4ED8] hover:bg-[#EFF6FF]"
              >
                <Archive className="h-4 w-4" aria-hidden="true" />
                <span>Download ZIP</span>
              </button>
            )}

            <button
              type="button"
              onClick={clearAll}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#F3F4F6]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      )}

      {/* Results List */}
      {items.length > 0 && (
        <ul className="divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB] bg-white">
          {items.map((item) => (
            <li key={item.id} className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={item.previewUrl}
                  alt={item.file.name}
                  width={52}
                  height={52}
                  className="h-13 w-13 shrink-0 rounded border border-[#E5E7EB] object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#111827]">
                    {item.resultName || item.file.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4B5563]">
                    {item.origW} × {item.origH}px ({formatBytes(item.file.size)})
                    {item.resultW && item.resultH && item.resultBlob && (
                      <span className="ml-1.5 font-semibold text-[#1D4ED8]">
                        → {item.resultW} × {item.resultH}px ({formatBytes(item.resultBlob.size)})
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {item.resultBlob && item.resultName && (
                  <button
                    type="button"
                    onClick={() => downloadBlob(item.resultBlob!, item.resultName!)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#1D4ED8] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E40AF]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.file.name}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
