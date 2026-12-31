'use client';

import { useEffect, useRef, useState } from 'react';
import { Crop as CropIcon, Download, RotateCcw } from 'lucide-react';
import { Dropzone } from '@/components/Dropzone';
import {
  canvasToBlob,
  downloadBlob,
  extensionForMime,
  loadImageFromBlob,
  stripExtension,
} from '@/lib/image-utils';

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ASPECT_RATIOS: { id: string; label: string; ratio: number | null }[] = [
  { id: 'free', label: 'Free', ratio: null },
  { id: '1:1', label: '1:1 Square', ratio: 1 },
  { id: '4:5', label: '4:5 Portrait', ratio: 4 / 5 },
  { id: '4:3', label: '4:3 Classic', ratio: 4 / 3 },
  { id: '3:2', label: '3:2 Photo', ratio: 3 / 2 },
  { id: '16:9', label: '16:9 Wide', ratio: 16 / 9 },
  { id: '9:16', label: '9:16 Story', ratio: 9 / 16 },
];

type DragMode = 'move' | 'nw' | 'ne' | 'sw' | 'se' | null;

export function CropImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [natW, setNatW] = useState(0);
  const [natH, setNatH] = useState(0);
  const [ratioId, setRatioId] = useState('free');
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 0, h: 0 });
  const [outputMime, setOutputMime] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [quality, setQuality] = useState(92);
  const [busy, setBusy] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    mode: DragMode;
    startX: number;
    startY: number;
    startCrop: CropRect;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const activeRatio = ASPECT_RATIOS.find((r) => r.id === ratioId)?.ratio ?? null;

  const fitCenteredCrop = (w: number, h: number, ratio: number | null): CropRect => {
    if (!ratio) {
      const marginX = Math.round(w * 0.08);
      const marginY = Math.round(h * 0.08);
      return {
        x: marginX,
        y: marginY,
        w: Math.max(10, w - marginX * 2),
        h: Math.max(10, h - marginY * 2),
      };
    }
    let cw = w * 0.85;
    let ch = cw / ratio;
    if (ch > h * 0.85) {
      ch = h * 0.85;
      cw = ch * ratio;
    }
    cw = Math.round(cw);
    ch = Math.round(ch);
    return {
      x: Math.round((w - cw) / 2),
      y: Math.round((h - ch) / 2),
      w: Math.max(10, cw),
      h: Math.max(10, ch),
    };
  };

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const img = await loadImageFromBlob(f);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(f);
    setFile(f);
    setPreviewUrl(url);
    setNatW(img.naturalWidth);
    setNatH(img.naturalHeight);
    setCrop(fitCenteredCrop(img.naturalWidth, img.naturalHeight, activeRatio));
    if (f.type === 'image/png' || f.type === 'image/webp' || f.type === 'image/jpeg') {
      setOutputMime(f.type);
    }
  };

  const selectRatio = (id: string) => {
    setRatioId(id);
    const r = ASPECT_RATIOS.find((a) => a.id === id)?.ratio ?? null;
    if (natW > 0 && natH > 0) {
      setCrop(fitCenteredCrop(natW, natH, r));
    }
  };

  const startDrag = (e: React.PointerEvent, mode: DragMode) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      startCrop: { ...crop },
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    const stage = stageRef.current;
    if (!drag || !stage || natW === 0 || natH === 0) return;

    const rect = stage.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const scaleX = natW / rect.width;
    const scaleY = natH / rect.height;
    const dx = Math.round((e.clientX - drag.startX) * scaleX);
    const dy = Math.round((e.clientY - drag.startY) * scaleY);
    const s = drag.startCrop;
    const minSize = Math.min(40, natW, natH);

    if (drag.mode === 'move') {
      const nx = Math.max(0, Math.min(natW - s.w, s.x + dx));
      const ny = Math.max(0, Math.min(natH - s.h, s.y + dy));
      setCrop({ ...s, x: nx, y: ny });
      return;
    }

    let x = s.x;
    let y = s.y;
    let w = s.w;
    let h = s.h;

    if (drag.mode === 'se') {
      w = Math.max(minSize, Math.min(natW - s.x, s.w + dx));
      h = activeRatio ? Math.round(w / activeRatio) : Math.max(minSize, Math.min(natH - s.y, s.h + dy));
      if (y + h > natH) {
        h = natH - y;
        if (activeRatio) w = Math.round(h * activeRatio);
      }
    } else if (drag.mode === 'sw') {
      const maxLeft = s.x + s.w - minSize;
      x = Math.max(0, Math.min(maxLeft, s.x + dx));
      w = s.x + s.w - x;
      h = activeRatio ? Math.round(w / activeRatio) : Math.max(minSize, Math.min(natH - s.y, s.h + dy));
      if (y + h > natH) {
        h = natH - y;
        if (activeRatio) {
          w = Math.round(h * activeRatio);
          x = s.x + s.w - w;
        }
      }
    } else if (drag.mode === 'ne') {
      w = Math.max(minSize, Math.min(natW - s.x, s.w + dx));
      if (activeRatio) {
        h = Math.round(w / activeRatio);
        y = s.y + s.h - h;
        if (y < 0) {
          y = 0;
          h = s.y + s.h;
          w = Math.round(h * activeRatio);
        }
      } else {
        const maxTop = s.y + s.h - minSize;
        y = Math.max(0, Math.min(maxTop, s.y + dy));
        h = s.y + s.h - y;
      }
    } else if (drag.mode === 'nw') {
      const maxLeft = s.x + s.w - minSize;
      x = Math.max(0, Math.min(maxLeft, s.x + dx));
      w = s.x + s.w - x;
      if (activeRatio) {
        h = Math.round(w / activeRatio);
        y = s.y + s.h - h;
        if (y < 0) {
          y = 0;
          h = s.y + s.h;
          w = Math.round(h * activeRatio);
          x = s.x + s.w - w;
        }
      } else {
        const maxTop = s.y + s.h - minSize;
        y = Math.max(0, Math.min(maxTop, s.y + dy));
        h = s.y + s.h - y;
      }
    }

    setCrop({
      x: Math.max(0, Math.round(x)),
      y: Math.max(0, Math.round(y)),
      w: Math.max(minSize, Math.round(w)),
      h: Math.max(minSize, Math.round(h)),
    });
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const updateNumeric = (field: keyof CropRect, val: number) => {
    const num = Math.max(0, Math.round(val || 0));
    setCrop((prev) => {
      const next = { ...prev, [field]: num };
      if (field === 'w' && activeRatio) {
        next.h = Math.max(1, Math.round(next.w / activeRatio));
      } else if (field === 'h' && activeRatio) {
        next.w = Math.max(1, Math.round(next.h * activeRatio));
      }
      next.w = Math.max(1, Math.min(natW, next.w));
      next.h = Math.max(1, Math.min(natH, next.h));
      next.x = Math.max(0, Math.min(natW - next.w, next.x));
      next.y = Math.max(0, Math.min(natH - next.h, next.y));
      return next;
    });
  };

  const downloadCropped = async () => {
    if (!file || busy) return;
    setBusy(true);
    try {
      const img = await loadImageFromBlob(file);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, crop.w);
      canvas.height = Math.max(1, crop.h);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable.');
      if (outputMime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height);
      const blob = await canvasToBlob(canvas, outputMime, quality / 100);
      const ext = extensionForMime(outputMime);
      downloadBlob(blob, `${stripExtension(file.name)}-cropped-${crop.w}x${crop.h}.${ext}`);
    } finally {
      setBusy(false);
    }
  };

  if (!file || !previewUrl) {
    return (
      <Dropzone
        onFiles={handleFiles}
        multiple={false}
        title="Drop a photo here to crop"
        subtitle="Freeform or fixed aspect ratios — exported at full original resolution"
      />
    );
  }

  const leftPct = (crop.x / natW) * 100;
  const topPct = (crop.y / natH) * 100;
  const widthPct = (crop.w / natW) * 100;
  const heightPct = (crop.h / natH) * 100;

  return (
    <div className="space-y-5">
      {/* Aspect Ratio Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Aspect ratio presets">
          {ASPECT_RATIOS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => selectRatio(r.id)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                ratioId === r.id
                  ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                  : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            setFile(null);
            setPreviewUrl(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-[#F3F4F6]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Choose another photo</span>
        </button>
      </div>

      {/* Interactive Crop Stage */}
      <div className="flex justify-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#111827] p-3 sm:p-5">
        <div
          ref={stageRef}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className="relative inline-block max-h-[540px] max-w-full touch-none select-none"
        >
          <img
            src={previewUrl}
            alt="Image to crop"
            draggable={false}
            className="block max-h-[520px] max-w-full object-contain"
          />

          {/* Dimmed outside mask */}
          <div className="pointer-events-none absolute inset-0 bg-black/50" />

          {/* Active crop frame */}
          <div
            onPointerDown={(e) => startDrag(e, 'move')}
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: `${widthPct}%`,
              height: `${heightPct}%`,
            }}
            className="absolute cursor-move border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
          >
            {/* Rule of thirds grid */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              <div className="border-r border-b border-white/35" />
              <div className="border-r border-b border-white/35" />
              <div className="border-b border-white/35" />
              <div className="border-r border-b border-white/35" />
              <div className="border-r border-b border-white/35" />
              <div className="border-b border-white/35" />
              <div className="border-r border-white/35" />
              <div className="border-r border-white/35" />
              <div />
            </div>

            {/* Corner Drag Handles (large touch targets) */}
            {(
              [
                { mode: 'nw', pos: '-left-2.5 -top-2.5 cursor-nwse-resize' },
                { mode: 'ne', pos: '-right-2.5 -top-2.5 cursor-nesw-resize' },
                { mode: 'sw', pos: '-left-2.5 -bottom-2.5 cursor-nesw-resize' },
                { mode: 'se', pos: '-right-2.5 -bottom-2.5 cursor-nwse-resize' },
              ] as const
            ).map((h) => (
              <div
                key={h.mode}
                onPointerDown={(e) => startDrag(e, h.mode)}
                className={`absolute h-5 w-5 rounded-sm border-2 border-[#1D4ED8] bg-white ${h.pos}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Numeric Precision Inputs + Export */}
      <div className="grid gap-4 rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-4 sm:grid-cols-2 lg:grid-cols-6">
        {(
          [
            { key: 'x', label: 'X (px)' },
            { key: 'y', label: 'Y (px)' },
            { key: 'w', label: 'Width (px)' },
            { key: 'h', label: 'Height (px)' },
          ] as const
        ).map((f) => (
          <div key={f.key}>
            <label htmlFor={`crop-${f.key}`} className="block text-xs font-medium text-[#4B5563]">
              {f.label}
            </label>
            <input
              id={`crop-${f.key}`}
              type="number"
              value={crop[f.key]}
              onChange={(e) => updateNumeric(f.key, Number(e.target.value))}
              className="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-sm text-[#111827]"
            />
          </div>
        ))}

        <div>
          <label htmlFor="crop-format" className="block text-xs font-medium text-[#4B5563]">
            Format
          </label>
          <select
            id="crop-format"
            value={outputMime}
            onChange={(e) => setOutputMime(e.target.value as typeof outputMime)}
            className="mt-1 w-full rounded-md border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-sm text-[#111827]"
          >
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG (lossless)</option>
            <option value="image/webp">WebP</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={downloadCropped}
            disabled={busy}
            className="inline-flex h-[36px] w-full items-center justify-center gap-1.5 rounded-md bg-[#1D4ED8] px-4 text-sm font-medium text-white hover:bg-[#1E40AF] disabled:opacity-60"
          >
            {busy ? (
              <CropIcon className="h-4 w-4 animate-pulse" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Crop &amp; Save</span>
          </button>
        </div>
      </div>

      {outputMime !== 'image/png' && (
        <div className="flex items-center justify-between gap-4 text-xs text-[#4B5563]">
          <span>
            Original: <strong className="text-[#111827]">{natW} × {natH} px</strong> · Selection:{' '}
            <strong className="text-[#1D4ED8]">{crop.w} × {crop.h} px</strong>
          </span>
          <div className="flex items-center gap-2">
            <label htmlFor="crop-q">Quality: {quality}%</label>
            <input
              id="crop-q"
              type="range"
              min={60}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-28"
            />
          </div>
        </div>
      )}
    </div>
  );
}
