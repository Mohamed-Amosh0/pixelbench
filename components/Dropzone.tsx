'use client';

import { useId, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Upload } from 'lucide-react';
import { fetchSamplePhotoFile } from '@/lib/image-utils';

interface DropzoneProps {
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  accept?: string;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

export function Dropzone({
  onFiles,
  multiple = true,
  accept = 'image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif',
  title = 'Drop images here, or click to select',
  subtitle = 'Supports JPG, PNG, WebP — processed locally in your browser',
  compact = false,
}: DropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);

  const handleFileList = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name));
    if (files.length === 0) return;
    onFiles(multiple ? files : [files[0]]);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSample = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loadingSample) return;
    setLoadingSample(true);
    try {
      const sample = await fetchSamplePhotoFile();
      onFiles([sample]);
    } finally {
      setLoadingSample(false);
    }
  };

  return (
    <div
      role="region"
      aria-label="Image upload dropzone"
      onDragEnter={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!dragging) setDragging(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
        setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFileList(e.dataTransfer.files);
      }}
      className={`rounded-lg border-2 border-dashed transition-colors ${
        dragging
          ? 'border-[#1D4ED8] bg-[#EFF6FF]'
          : 'border-[#D1D5DB] bg-[#F8F9FA] hover:border-[#9CA3AF]'
      } ${compact ? 'p-5' : 'p-8 sm:p-12'}`}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => handleFileList(e.target.files)}
        className="sr-only"
      />

      <div className="flex flex-col items-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#1D4ED8]">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="mt-4 text-base font-semibold text-[#111827]">{title}</p>
        <p className="mt-1 text-sm text-[#4B5563]">{subtitle}</p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <label
            htmlFor={inputId}
            className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-md bg-[#1D4ED8] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF]"
          >
            {multiple ? 'Select Images' : 'Select Image'}
          </label>

          <button
            type="button"
            onClick={handleSample}
            disabled={loadingSample}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F3F4F6] disabled:opacity-60"
          >
            {loadingSample ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#1D4ED8]" aria-hidden="true" />
            ) : (
              <ImageIcon className="h-4 w-4 text-[#4B5563]" aria-hidden="true" />
            )}
            <span>No image handy? Try with a sample photo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
