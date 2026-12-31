import { SAMPLE_PHOTO_URL } from './site';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function formatSavings(original: number, compressed: number): {
  percent: number;
  label: string;
  smaller: boolean;
} {
  if (original <= 0) return { percent: 0, label: '0%', smaller: false };
  const diff = original - compressed;
  const pct = Math.round((diff / original) * 100);
  if (diff > 0) return { percent: pct, label: `-${pct}%`, smaller: true };
  if (diff < 0) return { percent: pct, label: `+${Math.abs(pct)}%`, smaller: false };
  return { percent: 0, label: '0%', smaller: false };
}

export function stripExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '');
}

export function extensionForMime(mime: string): string {
  switch (mime) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return 'jpg';
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadAsZip(
  items: { blob: Blob; filename: string }[],
  zipFilename: string
): Promise<void> {
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();
  const seen = new Map<string, number>();

  for (const item of items) {
    let name = item.filename;
    const count = seen.get(name) ?? 0;
    if (count > 0) {
      const base = stripExtension(name);
      const ext = name.includes('.') ? name.slice(name.lastIndexOf('.')) : '';
      name = `${base}-${count + 1}${ext}`;
    }
    seen.set(item.filename, count + 1);
    zip.file(name, item.blob);
  }

  const content = await zip.generateAsync({ type: 'blob' });
  downloadBlob(content, zipFilename);
}

export function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image file.'));
    };
    img.src = url;
  });
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to export image from canvas.'));
          return;
        }
        resolve(blob);
      },
      mime,
      mime === 'image/png' ? undefined : quality
    );
  });
}

/**
 * Multi-step downsampling for crisp resized images (avoids aliasing when shrinking > 2x).
 */
export function drawResizedImage(
  img: HTMLImageElement,
  targetWidth: number,
  targetHeight: number,
  options?: {
    fit?: 'stretch' | 'cover' | 'contain';
    background?: string;
    fillBackground?: boolean;
  }
): HTMLCanvasElement {
  const fit = options?.fit ?? 'stretch';
  const target = document.createElement('canvas');
  target.width = Math.max(1, Math.round(targetWidth));
  target.height = Math.max(1, Math.round(targetHeight));
  const ctx = target.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  if (options?.fillBackground || options?.background) {
    ctx.fillStyle = options.background || '#FFFFFF';
    ctx.fillRect(0, 0, target.width, target.height);
  }

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  let dx = 0;
  let dy = 0;
  let dw = target.width;
  let dh = target.height;

  if (fit === 'cover') {
    const srcRatio = sw / sh;
    const dstRatio = target.width / target.height;
    if (srcRatio > dstRatio) {
      const newSw = sh * dstRatio;
      sx = (sw - newSw) / 2;
      sw = newSw;
    } else {
      const newSh = sw / dstRatio;
      sy = (sh - newSh) / 2;
      sh = newSh;
    }
  } else if (fit === 'contain') {
    const scale = Math.min(target.width / sw, target.height / sh);
    dw = Math.round(sw * scale);
    dh = Math.round(sh * scale);
    dx = Math.round((target.width - dw) / 2);
    dy = Math.round((target.height - dh) / 2);
  }

  // Step down if shrinking significantly for sharper edges
  let source: HTMLImageElement | HTMLCanvasElement = img;
  let curW = sw;
  let curH = sh;
  let curSx = sx;
  let curSy = sy;

  while (curW * 0.5 > dw && curH * 0.5 > dh) {
    const nextW = Math.max(dw, Math.round(curW * 0.5));
    const nextH = Math.max(dh, Math.round(curH * 0.5));
    const step = document.createElement('canvas');
    step.width = nextW;
    step.height = nextH;
    const sctx = step.getContext('2d');
    if (!sctx) break;
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(source, curSx, curSy, curW, curH, 0, 0, nextW, nextH);
    source = step;
    curW = nextW;
    curH = nextH;
    curSx = 0;
    curSy = 0;
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, curSx, curSy, curW, curH, dx, dy, dw, dh);
  return target;
}

/**
 * Fetches the verified Unsplash sample photo as a File so users can test any tool in 1 click.
 * Falls back to a locally rendered landscape photo canvas if offline or blocked.
 */
export async function fetchSamplePhotoFile(): Promise<File> {
  try {
    const res = await fetch(SAMPLE_PHOTO_URL, { mode: 'cors' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    return new File([blob], 'sample-yosemite-landscape.jpg', {
      type: blob.type || 'image/jpeg',
    });
  } catch {
    // Graceful offline fallback so the button still works even without internet
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const sky = ctx.createLinearGradient(0, 0, 0, 500);
      sky.addColorStop(0, '#1D4ED8');
      sky.addColorStop(1, '#DBEAFE');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 1200, 800);
      ctx.fillStyle = '#374151';
      ctx.beginPath();
      ctx.moveTo(0, 580);
      ctx.lineTo(340, 260);
      ctx.lineTo(680, 520);
      ctx.lineTo(960, 220);
      ctx.lineTo(1200, 480);
      ctx.lineTo(1200, 800);
      ctx.lineTo(0, 800);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1F2937';
      ctx.fillRect(0, 560, 1200, 240);
    }
    const blob = await canvasToBlob(canvas, 'image/jpeg', 0.9);
    return new File([blob], 'sample-landscape.jpg', { type: 'image/jpeg' });
  }
}
