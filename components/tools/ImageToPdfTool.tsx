'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  FileDown,
  Loader2,
  Trash2,
} from 'lucide-react';
import { Dropzone } from '@/components/Dropzone';
import { formatBytes, loadImageFromBlob } from '@/lib/image-utils';

interface PdfPageItem {
  id: string;
  file: File;
  previewUrl: string;
}

type PageSize = 'a4' | 'letter' | 'legal' | 'a3' | 'a5' | 'fit';
type Orientation = 'auto' | 'portrait' | 'landscape';

const PAGE_MM: Record<Exclude<PageSize, 'fit'>, [number, number]> = {
  a4: [210, 297],
  letter: [215.9, 279.4],
  legal: [215.9, 355.6],
  a3: [297, 420],
  a5: [148, 210],
};

export function ImageToPdfTool() {
  const [pages, setPages] = useState<PdfPageItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSize>('a4');
  const [orientation, setOrientation] = useState<Orientation>('auto');
  const [marginMm, setMarginMm] = useState<number>(10);
  const [quality, setQuality] = useState<number>(85);
  const [filename, setFilename] = useState<string>('pixelbench-document');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const addFiles = (files: File[]) => {
    setError(null);
    const next = files.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      urlsRef.current.push(previewUrl);
      return {
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl,
      };
    });
    setPages((prev) => [...prev, ...next]);
  };

  const movePage = (index: number, delta: -1 | 1) => {
    setPages((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const removePage = (id: string) => {
    setPages((prev) => {
      const found = prev.find((p) => p.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const clearAll = () => {
    pages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPages([]);
    setError(null);
  };

  const generatePdf = async () => {
    if (pages.length === 0 || busy) return;
    setBusy(true);
    setError(null);

    try {
      const { jsPDF } = await import('jspdf');
      let pdf: InstanceType<typeof jsPDF> | null = null;

      for (let i = 0; i < pages.length; i++) {
        const img = await loadImageFromBlob(pages[i].file);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context unavailable.');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', quality / 100);

        const imgW = img.naturalWidth;
        const imgH = img.naturalHeight;
        const isLandscape = imgW > imgH;

        let pageW: number;
        let pageH: number;
        let orient: 'p' | 'l';

        if (pageSize === 'fit') {
          // Convert pixels to mm at 96 DPI (1 px ≈ 0.264583 mm)
          const pxToMm = 25.4 / 96;
          pageW = imgW * pxToMm + marginMm * 2;
          pageH = imgH * pxToMm + marginMm * 2;
          orient = pageW > pageH ? 'l' : 'p';
        } else {
          const [shortSide, longSide] = PAGE_MM[pageSize];
          orient =
            orientation === 'auto'
              ? isLandscape
                ? 'l'
                : 'p'
              : orientation === 'landscape'
                ? 'l'
                : 'p';
          pageW = orient === 'l' ? longSide : shortSide;
          pageH = orient === 'l' ? shortSide : longSide;
        }

        if (!pdf) {
          pdf = new jsPDF({
            orientation: orient,
            unit: 'mm',
            format: [pageW, pageH],
            compress: true,
          });
        } else {
          pdf.addPage([pageW, pageH], orient);
        }

        const availW = Math.max(10, pageW - marginMm * 2);
        const availH = Math.max(10, pageH - marginMm * 2);
        const scale = Math.min(availW / imgW, availH / imgH);
        const drawW = imgW * scale;
        const drawH = imgH * scale;
        const x = (pageW - drawW) / 2;
        const y = (pageH - drawH) / 2;

        pdf.addImage(dataUrl, 'JPEG', x, y, drawW, drawH, undefined, 'FAST');
      }

      if (pdf) {
        const cleanName = (filename.trim() || 'pixelbench-document').replace(/\.pdf$/i, '');
        pdf.save(`${cleanName}.pdf`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Dropzone
        onFiles={addFiles}
        multiple
        compact={pages.length > 0}
        title={pages.length > 0 ? 'Add more pages to your PDF' : 'Drop JPG, PNG or WebP images to combine'}
        subtitle="Each image becomes one page — reorder pages before exporting"
      />

      {/* PDF Options */}
      <div className="grid gap-4 rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="pdf-size" className="block text-sm font-medium text-[#111827]">
            Page Size
          </label>
          <select
            id="pdf-size"
            value={pageSize}
            onChange={(e) => setPageSize(e.target.value as PageSize)}
            className="mt-1.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827]"
          >
            <option value="a4">A4 (210 × 297 mm)</option>
            <option value="letter">US Letter (8.5 × 11 in)</option>
            <option value="legal">US Legal (8.5 × 14 in)</option>
            <option value="a3">A3 (297 × 420 mm)</option>
            <option value="a5">A5 (148 × 210 mm)</option>
            <option value="fit">Fit to each image</option>
          </select>
        </div>

        <div>
          <label htmlFor="pdf-orientation" className="block text-sm font-medium text-[#111827]">
            Orientation
          </label>
          <select
            id="pdf-orientation"
            value={orientation}
            disabled={pageSize === 'fit'}
            onChange={(e) => setOrientation(e.target.value as Orientation)}
            className="mt-1.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827] disabled:opacity-50"
          >
            <option value="auto">Auto (match each photo)</option>
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
        </div>

        <div>
          <label htmlFor="pdf-margin" className="block text-sm font-medium text-[#111827]">
            Page Margin
          </label>
          <select
            id="pdf-margin"
            value={marginMm}
            onChange={(e) => setMarginMm(Number(e.target.value))}
            className="mt-1.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827]"
          >
            <option value={0}>No margin (0 mm)</option>
            <option value={10}>Small (10 mm)</option>
            <option value={15}>Medium (15 mm)</option>
            <option value={25}>Large (25 mm)</option>
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="pdf-quality" className="font-medium text-[#111827]">
              Image Quality
            </label>
            <span className="font-mono text-xs font-semibold text-[#1D4ED8]">{quality}%</span>
          </div>
          <input
            id="pdf-quality"
            type="range"
            min={50}
            max={98}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="mt-2.5 w-full"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {/* Action Bar */}
      {pages.length > 0 && (
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <div className="w-full max-w-xs">
            <label htmlFor="pdf-filename" className="block text-xs font-medium text-[#4B5563]">
              Output Filename
            </label>
            <div className="mt-1 flex items-center rounded-md border border-[#D1D5DB] bg-white">
              <input
                id="pdf-filename"
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full rounded-l-md px-3 py-1.5 text-sm text-[#111827] focus:outline-none"
              />
              <span className="border-l border-[#E5E7EB] bg-[#F8F9FA] px-2.5 py-1.5 text-xs font-medium text-[#4B5563]">
                .pdf
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={generatePdf}
              disabled={busy}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#1D4ED8] px-5 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <FileDown className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Create PDF ({pages.length} {pages.length === 1 ? 'page' : 'pages'})</span>
            </button>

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

      {/* Reorderable Page List */}
      {pages.length > 0 && (
        <ol className="divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB] bg-white">
          {pages.map((page, idx) => (
            <li
              key={page.id}
              className="flex items-center justify-between gap-3 p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#1D4ED8]">
                  {idx + 1}
                </span>
                <img
                  src={page.previewUrl}
                  alt={page.file.name}
                  width={48}
                  height={48}
                  className="h-12 w-12 shrink-0 rounded border border-[#E5E7EB] object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#111827]">{page.file.name}</p>
                  <p className="text-xs text-[#4B5563]">{formatBytes(page.file.size)}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => movePage(idx, -1)}
                  disabled={idx === 0}
                  aria-label={`Move page ${idx + 1} up`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] disabled:opacity-40"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => movePage(idx, 1)}
                  disabled={idx === pages.length - 1}
                  aria-label={`Move page ${idx + 1} down`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] disabled:opacity-40"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => removePage(page.id)}
                  aria-label={`Remove ${page.file.name}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
