'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Download,
  Loader2,
  MapPin,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Dropzone } from '@/components/Dropzone';
import {
  inspectImageMetadata,
  stripImageMetadata,
  type ExifReport,
} from '@/lib/exif';
import {
  downloadAsZip,
  downloadBlob,
  formatBytes,
  stripExtension,
} from '@/lib/image-utils';

interface ExifItem {
  id: string;
  file: File;
  previewUrl: string;
  report: ExifReport;
  cleanedBlob?: Blob;
  cleanedName?: string;
  lossless?: boolean;
  status: 'inspected' | 'cleaning' | 'cleaned' | 'error';
  error?: string;
}

export function RemoveExifTool() {
  const [items, setItems] = useState<ExifItem[]>([]);
  const [busy, setBusy] = useState(false);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const addFiles = async (files: File[]) => {
    const inspected: ExifItem[] = [];
    for (const file of files) {
      const previewUrl = URL.createObjectURL(file);
      urlsRef.current.push(previewUrl);
      const report = await inspectImageMetadata(file);
      inspected.push({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl,
        report,
        status: 'inspected',
      });
    }
    setItems((prev) => [...prev, ...inspected]);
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

  const stripAll = async () => {
    if (items.length === 0 || busy) return;
    setBusy(true);
    try {
      for (const item of items) {
        setItems((prev) =>
          prev.map((it) => (it.id === item.id ? { ...it, status: 'cleaning' } : it))
        );
        try {
          const { blob, lossless } = await stripImageMetadata(item.file, item.report);
          const ext = item.file.name.includes('.')
            ? item.file.name.slice(item.file.name.lastIndexOf('.') + 1)
            : 'jpg';
          const cleanedName = `${stripExtension(item.file.name)}-clean.${ext}`;
          setItems((prev) =>
            prev.map((it) =>
              it.id === item.id
                ? {
                    ...it,
                    status: 'cleaned',
                    cleanedBlob: blob,
                    cleanedName,
                    lossless,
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
                    error: err instanceof Error ? err.message : 'Failed to clean photo',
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

  const cleanedItems = items.filter((i) => i.status === 'cleaned' && i.cleanedBlob && i.cleanedName);
  const gpsCount = items.filter((i) => i.report.hasGps).length;

  return (
    <div className="space-y-6">
      <Dropzone
        onFiles={addFiles}
        multiple
        compact={items.length > 0}
        title={items.length > 0 ? 'Add more photos to inspect & clean' : 'Drop photos to inspect & remove EXIF metadata'}
        subtitle="Detects GPS location, camera serials, timestamps, XMP and IPTC locally"
      />

      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#4B5563]">
            <span>
              <strong className="text-[#111827]">{items.length}</strong>{' '}
              {items.length === 1 ? 'photo' : 'photos'} scanned
            </span>
            {gpsCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {gpsCount} with GPS location
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={stripAll}
              disabled={busy}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Strip Metadata From All</span>
            </button>

            {cleanedItems.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadAsZip(
                    cleanedItems.map((i) => ({ blob: i.cleanedBlob!, filename: i.cleanedName! })),
                    'pixelbench-clean-photos.zip'
                  )
                }
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#1D4ED8] bg-white px-4 py-2 text-sm font-medium text-[#1D4ED8] hover:bg-[#EFF6FF]"
              >
                <Archive className="h-4 w-4" aria-hidden="true" />
                <span>Download Clean ZIP ({cleanedItems.length})</span>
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

      {/* Inspection Cards */}
      {items.length > 0 && (
        <ul className="space-y-4">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-lg border border-[#E5E7EB] bg-white p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded border border-[#E5E7EB] object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#111827]">
                      {item.cleanedName || item.file.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
                      <span>{formatBytes(item.file.size)}</span>
                      {item.status === 'cleaned' && item.cleanedBlob && (
                        <>
                          <span>→</span>
                          <span className="font-semibold text-[#111827]">
                            {formatBytes(item.cleanedBlob.size)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded bg-[#EFF6FF] px-1.5 py-0.5 font-semibold text-[#1D4ED8]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Cleaned ({item.lossless ? 'lossless' : 're-encoded'})
                          </span>
                        </>
                      )}
                      {item.status === 'inspected' && item.report.hasGps && (
                        <span className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-800">
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          GPS Location Found ({item.report.gpsCoords || 'embedded'})
                        </span>
                      )}
                      {item.status === 'inspected' && !item.report.hasMetadata && (
                        <span className="rounded bg-[#F3F4F6] px-1.5 py-0.5 font-medium text-[#4B5563]">
                          No EXIF / XMP metadata detected
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {item.status === 'cleaned' && item.cleanedBlob && item.cleanedName && (
                    <button
                      type="button"
                      onClick={() => downloadBlob(item.cleanedBlob!, item.cleanedName!)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#1D4ED8] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E40AF]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download Clean</span>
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
              </div>

              {/* Metadata Table */}
              {item.report.fields.length > 0 && (
                <div className="mt-3 rounded-md border border-[#E5E7EB] bg-[#F8F9FA] p-3">
                  <p className="text-xs font-semibold tracking-wide text-[#4B5563] uppercase">
                    {item.status === 'cleaned' ? 'Removed Metadata Fields' : 'Detected Metadata'}
                  </p>
                  <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
                    {item.report.fields.map((f, idx) => (
                      <div key={`${f.label}-${idx}`} className="flex justify-between gap-2 border-b border-[#E5E7EB]/70 pb-1">
                        <dt className="font-medium text-[#4B5563]">{f.label}</dt>
                        <dd
                          className={`truncate font-mono ${
                            f.sensitive && item.status !== 'cleaned'
                              ? 'font-semibold text-amber-800'
                              : 'text-[#111827]'
                          }`}
                        >
                          {f.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
