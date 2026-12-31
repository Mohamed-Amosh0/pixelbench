'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Archive,
  Download,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { Dropzone } from '@/components/Dropzone';
import {
  canvasToBlob,
  downloadAsZip,
  downloadBlob,
  extensionForMime,
  formatBytes,
  loadImageFromBlob,
  stripExtension,
} from '@/lib/image-utils';

interface ConvertItem {
  id: string;
  file: File;
  previewUrl: string;
  resultBlob?: Blob;
  resultName?: string;
  error?: string;
}

type TargetMime = 'image/jpeg' | 'image/png' | 'image/webp';

export function ConvertImageTool() {
  const [items, setItems] = useState<ConvertItem[]>([]);
  const [targetMime, setTargetMime] = useState<TargetMime>('image/jpeg');
  const [quality, setQuality] = useState<number>(90);
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [busy, setBusy] = useState(false);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const addFiles = (files: File[]) => {
    const next = files.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      urlsRef.current.push(previewUrl);
      return {
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl,
      };
    });
    setItems((prev) => [...prev, ...next]);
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

  const convertAll = async () => {
    if (items.length === 0 || busy) return;
    setBusy(true);
    try {
      const ext = extensionForMime(targetMime);
      const updated: ConvertItem[] = [];

      for (const item of items) {
        try {
          const img = await loadImageFromBlob(item.file);
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas context unavailable.');

          if (targetMime === 'image/jpeg') {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);

          const blob = await canvasToBlob(canvas, targetMime, quality / 100);
          updated.push({
            ...item,
            resultBlob: blob,
            resultName: `${stripExtension(item.file.name)}.${ext}`,
            error: undefined,
          });
        } catch (err) {
          updated.push({
            ...item,
            error: err instanceof Error ? err.message : 'Conversion failed',
          });
        }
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
        title={items.length > 0 ? 'Add more images to convert' : 'Drop WebP, PNG, JPG, GIF or AVIF images here'}
        subtitle="Convert formats in bulk locally inside your browser"
      />

      {/* Quick Format Presets & Settings */}
      <div className="rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="convert-format" className="block text-sm font-medium text-[#111827]">
              Convert To
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(
                [
                  { mime: 'image/jpeg', label: 'JPG' },
                  { mime: 'image/png', label: 'PNG' },
                  { mime: 'image/webp', label: 'WebP' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.mime}
                  type="button"
                  onClick={() => setTargetMime(opt.mime)}
                  className={`rounded-md border py-2 text-sm font-medium transition-colors ${
                    targetMime === opt.mime
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                      : 'border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F3F4F6]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="convert-quality" className="font-medium text-[#111827]">
                Quality
              </label>
              <span className="font-mono text-xs font-semibold text-[#1D4ED8]">
                {targetMime === 'image/png' ? 'Lossless' : `${quality}%`}
              </span>
            </div>
            <input
              id="convert-quality"
              type="range"
              min={40}
              max={100}
              disabled={targetMime === 'image/png'}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-2.5 w-full disabled:opacity-40"
            />
          </div>

          <div>
            <label htmlFor="convert-bg" className="block text-sm font-medium text-[#111827]">
              Transparency Fill (JPG)
            </label>
            <div className="mt-1.5 flex items-center gap-2.5">
              <input
                id="convert-bg"
                type="color"
                value={bgColor}
                disabled={targetMime !== 'image/jpeg'}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded border border-[#D1D5DB] bg-white p-0.5 disabled:opacity-40"
              />
              <span className="text-xs text-[#4B5563]">
                {targetMime === 'image/jpeg'
                  ? `Fills transparent pixels (${bgColor})`
                  : 'Transparency preserved'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <p className="text-sm text-[#4B5563]">
            <span className="font-semibold text-[#111827]">{items.length}</span>{' '}
            {items.length === 1 ? 'file' : 'files'} ready
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={convertAll}
              disabled={busy}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
              <span>Convert to {extensionForMime(targetMime).toUpperCase()}</span>
            </button>

            {doneItems.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadAsZip(
                    doneItems.map((i) => ({ blob: i.resultBlob!, filename: i.resultName! })),
                    `pixelbench-converted-${extensionForMime(targetMime)}.zip`
                  )
                }
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#1D4ED8] bg-white px-4 py-2 text-sm font-medium text-[#1D4ED8] hover:bg-[#EFF6FF]"
              >
                <Archive className="h-4 w-4" aria-hidden="true" />
                <span>Download ZIP ({doneItems.length})</span>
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

      {/* List */}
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
                  className="checkerboard h-13 w-13 shrink-0 rounded border border-[#E5E7EB] object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#111827]">
                    {item.resultName || item.file.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4B5563]">
                    {formatBytes(item.file.size)}
                    {item.resultBlob && (
                      <span className="ml-1.5 font-semibold text-[#1D4ED8]">
                        → {formatBytes(item.resultBlob.size)}
                      </span>
                    )}
                    {item.error && <span className="ml-2 text-red-700">{item.error}</span>}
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
