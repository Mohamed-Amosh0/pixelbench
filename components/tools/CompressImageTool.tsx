'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { Dropzone } from '@/components/Dropzone';
import {
  downloadAsZip,
  downloadBlob,
  extensionForMime,
  formatBytes,
  formatSavings,
  stripExtension,
} from '@/lib/image-utils';

interface CompressItem {
  id: string;
  file: File;
  previewUrl: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  resultBlob?: Blob;
  resultName?: string;
  keptOriginal?: boolean;
  error?: string;
}

type OutputFormat = 'original' | 'image/jpeg' | 'image/webp' | 'image/png';

export function CompressImageTool() {
  const [items, setItems] = useState<CompressItem[]>([]);
  const [quality, setQuality] = useState(75);
  const [maxDimension, setMaxDimension] = useState<string>('');
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('original');
  const [busy, setBusy] = useState(false);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const addFiles = (files: File[]) => {
    const next: CompressItem[] = files.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      urlsRef.current.push(previewUrl);
      return {
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl,
        status: 'pending',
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

  const compressAll = async () => {
    if (items.length === 0 || busy) return;
    setBusy(true);
    try {
      const imageCompression = (await import('browser-image-compression')).default;
      const parsedMax = parseInt(maxDimension, 10);
      const maxWidthOrHeight =
        Number.isFinite(parsedMax) && parsedMax >= 64 ? parsedMax : undefined;

      for (const item of items) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id ? { ...it, status: 'processing', error: undefined } : it
          )
        );

        try {
          const targetType =
            outputFormat === 'original'
              ? item.file.type || 'image/jpeg'
              : outputFormat;

          const compressedFile = await imageCompression(item.file, {
            initialQuality: quality / 100,
            maxWidthOrHeight,
            useWebWorker: true,
            fileType: targetType,
            preserveExif: false,
            alwaysKeepResolution: !maxWidthOrHeight,
          });

          // Smart output: if format didn't change and no downscaling was requested and result is larger, keep original
          const keepOrig =
            outputFormat === 'original' &&
            !maxWidthOrHeight &&
            compressedFile.size >= item.file.size;

          const finalBlob: Blob = keepOrig ? item.file : compressedFile;
          const finalExt = keepOrig
            ? item.file.name.includes('.')
              ? item.file.name.slice(item.file.name.lastIndexOf('.') + 1)
              : extensionForMime(targetType)
            : extensionForMime(targetType);

          const resultName = `${stripExtension(item.file.name)}-compressed.${finalExt}`;

          setItems((prev) =>
            prev.map((it) =>
              it.id === item.id
                ? {
                    ...it,
                    status: 'done',
                    resultBlob: finalBlob,
                    resultName,
                    keptOriginal: keepOrig,
                  }
                : it
            )
          );
        } catch (err) {
          setItems((prev) =>
            prev.map((it) =>
              it.id === item.id
                ? {
                    ...it,
                    status: 'error',
                    error: err instanceof Error ? err.message : 'Compression failed',
                  }
                : it
            )
          );
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const doneItems = items.filter((i) => i.status === 'done' && i.resultBlob && i.resultName);
  const totalOriginal = doneItems.reduce((sum, i) => sum + i.file.size, 0);
  const totalCompressed = doneItems.reduce((sum, i) => sum + (i.resultBlob?.size ?? 0), 0);
  const totalSavings = formatSavings(totalOriginal, totalCompressed);

  return (
    <div className="space-y-6">
      <Dropzone
        onFiles={addFiles}
        multiple
        compact={items.length > 0}
        title={items.length > 0 ? 'Add more images to the queue' : 'Drop JPG, PNG or WebP images here'}
        subtitle="Compress one image or dozens in bulk — nothing is uploaded"
      />

      {/* Settings Bar */}
      <div className="grid gap-4 rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-4 sm:grid-cols-3">
        <div>
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="compress-quality" className="font-medium text-[#111827]">
              Quality
            </label>
            <span className="font-mono text-xs font-semibold text-[#1D4ED8]">{quality}%</span>
          </div>
          <input
            id="compress-quality"
            type="range"
            min={15}
            max={95}
            step={1}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="mt-2 w-full"
          />
          <p className="mt-1 text-xs text-[#4B5563]">75% balances sharp detail with small files.</p>
        </div>

        <div>
          <label htmlFor="compress-format" className="block text-sm font-medium text-[#111827]">
            Output Format
          </label>
          <select
            id="compress-format"
            value={outputFormat}
            onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
            className="mt-1.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827]"
          >
            <option value="original">Keep original format</option>
            <option value="image/jpeg">JPG (smallest for photos)</option>
            <option value="image/webp">WebP (modern web format)</option>
            <option value="image/png">PNG (keeps transparency)</option>
          </select>
        </div>

        <div>
          <label htmlFor="compress-maxdim" className="block text-sm font-medium text-[#111827]">
            Max Width / Height (px)
          </label>
          <input
            id="compress-maxdim"
            type="number"
            min={64}
            max={12000}
            placeholder="Optional (e.g. 1920)"
            value={maxDimension}
            onChange={(e) => setMaxDimension(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF]"
          />
        </div>
      </div>

      {/* Action Bar */}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <div className="text-sm text-[#4B5563]">
            <span className="font-semibold text-[#111827]">{items.length}</span>{' '}
            {items.length === 1 ? 'image' : 'images'} queued
            {doneItems.length > 0 && (
              <span className="ml-2 rounded bg-[#EFF6FF] px-2 py-0.5 text-xs font-semibold text-[#1D4ED8]">
                Saved {formatBytes(Math.max(0, totalOriginal - totalCompressed))} ({totalSavings.label})
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={compressAll}
              disabled={busy}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{doneItems.length > 0 ? 'Re-compress All' : 'Compress Images'}</span>
            </button>

            {doneItems.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadAsZip(
                    doneItems.map((i) => ({ blob: i.resultBlob!, filename: i.resultName! })),
                    'pixelbench-compressed.zip'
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
              disabled={busy}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      )}

      {/* File List */}
      {items.length > 0 && (
        <ul className="divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB] bg-white">
          {items.map((item) => {
            const savings = item.resultBlob
              ? formatSavings(item.file.size, item.resultBlob.size)
              : null;
            return (
              <li
                key={item.id}
                className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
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
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
                      <span>{formatBytes(item.file.size)}</span>
                      {item.status === 'done' && item.resultBlob && (
                        <>
                          <span>→</span>
                          <span className="font-semibold text-[#111827]">
                            {formatBytes(item.resultBlob.size)}
                          </span>
                          {savings && (
                            <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 font-semibold text-[#1D4ED8]">
                              {item.keptOriginal ? 'Already optimal' : savings.label}
                            </span>
                          )}
                        </>
                      )}
                      {item.status === 'processing' && (
                        <span className="inline-flex items-center gap-1 text-[#1D4ED8]">
                          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                          Compressing…
                        </span>
                      )}
                      {item.status === 'error' && (
                        <span className="text-red-700">{item.error}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {item.status === 'done' && item.resultBlob && item.resultName && (
                    <button
                      type="button"
                      onClick={() => downloadBlob(item.resultBlob!, item.resultName!)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#1D4ED8] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E40AF]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </button>
                  )}
                  {item.status === 'done' && (
                    <CheckCircle2 className="h-4 w-4 text-[#1D4ED8]" aria-label="Done" />
                  )}
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
