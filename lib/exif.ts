import { canvasToBlob, loadImageFromBlob } from './image-utils';

export interface ExifField {
  label: string;
  value: string;
  sensitive?: boolean;
}

export interface ExifReport {
  hasMetadata: boolean;
  hasGps: boolean;
  gpsCoords?: string;
  orientation?: number;
  fields: ExifField[];
  format: 'jpeg' | 'png' | 'webp' | 'other';
  segmentsFound: string[];
}

function readString(view: DataView, offset: number, length: number): string {
  let out = '';
  const end = Math.min(view.byteLength, offset + length);
  for (let i = offset; i < end; i++) {
    const code = view.getUint8(i);
    if (code === 0) break;
    if (code >= 32 && code <= 126) out += String.fromCharCode(code);
  }
  return out.trim();
}

function readRational(view: DataView, offset: number, littleEndian: boolean): number {
  if (offset + 8 > view.byteLength) return 0;
  const num = view.getUint32(offset, littleEndian);
  const den = view.getUint32(offset + 4, littleEndian);
  return den === 0 ? 0 : num / den;
}

function parseIfd(
  view: DataView,
  tiffStart: number,
  ifdOffset: number,
  littleEndian: boolean
): Map<number, { type: number; count: number; valueOffset: number; rawValue: number }> {
  const tags = new Map<number, { type: number; count: number; valueOffset: number; rawValue: number }>();
  const start = tiffStart + ifdOffset;
  if (start + 2 > view.byteLength) return tags;
  const entries = view.getUint16(start, littleEndian);
  for (let i = 0; i < entries; i++) {
    const entryOffset = start + 2 + i * 12;
    if (entryOffset + 12 > view.byteLength) break;
    const tag = view.getUint16(entryOffset, littleEndian);
    const type = view.getUint16(entryOffset + 2, littleEndian);
    const count = view.getUint32(entryOffset + 4, littleEndian);
    const rawValue =
      type === 3 && count === 1
        ? view.getUint16(entryOffset + 8, littleEndian)
        : view.getUint32(entryOffset + 8, littleEndian);
    const typeSize = type === 1 || type === 2 || type === 7 ? 1 : type === 3 ? 2 : type === 4 || type === 9 ? 4 : type === 5 || type === 10 ? 8 : 1;
    const totalBytes = count * typeSize;
    const valueOffset = totalBytes <= 4 ? entryOffset + 8 : tiffStart + view.getUint32(entryOffset + 8, littleEndian);
    tags.set(tag, { type, count, valueOffset, rawValue });
  }
  return tags;
}

function parseExifPayload(view: DataView, exifStart: number): {
  fields: ExifField[];
  hasGps: boolean;
  gpsCoords?: string;
  orientation?: number;
} {
  const fields: ExifField[] = [];
  let hasGps = false;
  let gpsCoords: string | undefined;
  let orientation: number | undefined;

  if (exifStart + 14 > view.byteLength) return { fields, hasGps };
  const header = readString(view, exifStart, 4);
  if (header !== 'Exif') return { fields, hasGps };

  const tiffStart = exifStart + 6;
  const byteOrder = view.getUint16(tiffStart, false);
  const littleEndian = byteOrder === 0x4949;
  if (byteOrder !== 0x4949 && byteOrder !== 0x4d4d) return { fields, hasGps };

  const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
  const ifd0 = parseIfd(view, tiffStart, firstIfdOffset, littleEndian);

  const getAscii = (tags: ReturnType<typeof parseIfd>, tag: number) => {
    const entry = tags.get(tag);
    if (!entry) return '';
    return readString(view, entry.valueOffset, entry.count);
  };

  const make = getAscii(ifd0, 0x010f);
  const model = getAscii(ifd0, 0x0110);
  const software = getAscii(ifd0, 0x0131);
  const dateTime = getAscii(ifd0, 0x0132);
  const artist = getAscii(ifd0, 0x013b);
  const copyright = getAscii(ifd0, 0x8298);
  const orientTag = ifd0.get(0x0112);
  if (orientTag) orientation = orientTag.rawValue;

  if (make) fields.push({ label: 'Camera Make', value: make });
  if (model) fields.push({ label: 'Camera Model', value: model });
  if (software) fields.push({ label: 'Software', value: software });
  if (dateTime) fields.push({ label: 'Modified Date', value: dateTime });
  if (artist) fields.push({ label: 'Author / Artist', value: artist, sensitive: true });
  if (copyright) fields.push({ label: 'Copyright', value: copyright });
  if (orientation && orientation > 1) {
    fields.push({ label: 'Orientation Tag', value: `EXIF Orientation ${orientation}` });
  }

  // Exif SubIFD
  const exifPtr = ifd0.get(0x8769);
  if (exifPtr) {
    const subIfd = parseIfd(view, tiffStart, exifPtr.rawValue, littleEndian);
    const dateOrig = getAscii(subIfd, 0x9003);
    const lensModel = getAscii(subIfd, 0xa434);
    const serial = getAscii(subIfd, 0xa431);
    const iso = subIfd.get(0x8827);
    const fNumber = subIfd.get(0x829d);
    const focal = subIfd.get(0x920a);

    if (dateOrig) fields.push({ label: 'Date Taken', value: dateOrig, sensitive: true });
    if (lensModel) fields.push({ label: 'Lens', value: lensModel });
    if (serial) fields.push({ label: 'Camera Serial', value: serial, sensitive: true });
    if (iso) fields.push({ label: 'ISO', value: String(iso.rawValue) });
    if (fNumber) {
      const f = readRational(view, fNumber.valueOffset, littleEndian);
      if (f > 0) fields.push({ label: 'Aperture', value: `f/${f.toFixed(1)}` });
    }
    if (focal) {
      const fl = readRational(view, focal.valueOffset, littleEndian);
      if (fl > 0) fields.push({ label: 'Focal Length', value: `${Math.round(fl)} mm` });
    }
  }

  // GPS IFD
  const gpsPtr = ifd0.get(0x8825);
  if (gpsPtr) {
    const gpsIfd = parseIfd(view, tiffStart, gpsPtr.rawValue, littleEndian);
    const latRef = getAscii(gpsIfd, 0x0001) || 'N';
    const latTag = gpsIfd.get(0x0002);
    const lonRef = getAscii(gpsIfd, 0x0003) || 'E';
    const lonTag = gpsIfd.get(0x0004);

    if (latTag && lonTag && latTag.count >= 3 && lonTag.count >= 3) {
      const latDeg =
        readRational(view, latTag.valueOffset, littleEndian) +
        readRational(view, latTag.valueOffset + 8, littleEndian) / 60 +
        readRational(view, latTag.valueOffset + 16, littleEndian) / 3600;
      const lonDeg =
        readRational(view, lonTag.valueOffset, littleEndian) +
        readRational(view, lonTag.valueOffset + 8, littleEndian) / 60 +
        readRational(view, lonTag.valueOffset + 16, littleEndian) / 3600;

      if (Number.isFinite(latDeg) && Number.isFinite(lonDeg) && (latDeg !== 0 || lonDeg !== 0)) {
        hasGps = true;
        const signedLat = latRef === 'S' ? -latDeg : latDeg;
        const signedLon = lonRef === 'W' ? -lonDeg : lonDeg;
        gpsCoords = `${signedLat.toFixed(5)}, ${signedLon.toFixed(5)}`;
        fields.unshift({
          label: 'GPS Location',
          value: gpsCoords,
          sensitive: true,
        });
      }
    } else if (gpsIfd.size > 0) {
      hasGps = true;
      fields.unshift({
        label: 'GPS Metadata',
        value: 'Location tag block present',
        sensitive: true,
      });
    }
  }

  return { fields, hasGps, gpsCoords, orientation };
}

export async function inspectImageMetadata(file: File): Promise<ExifReport> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);

  // JPEG: starts with FF D8
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    const fields: ExifField[] = [];
    const segmentsFound: string[] = [];
    let hasGps = false;
    let gpsCoords: string | undefined;
    let orientation: number | undefined;

    while (offset + 4 < bytes.length) {
      if (bytes[offset] !== 0xff) break;
      const marker = bytes[offset + 1];
      if (marker === 0xda || marker === 0xd9) break; // SOS or EOI
      const segLength = view.getUint16(offset + 2, false);
      if (segLength < 2 || offset + 2 + segLength > bytes.length) break;

      const dataStart = offset + 4;
      if (marker === 0xe1) {
        const sig = readString(view, dataStart, 28);
        if (sig.startsWith('Exif')) {
          segmentsFound.push('EXIF');
          const parsed = parseExifPayload(view, dataStart);
          fields.push(...parsed.fields);
          if (parsed.hasGps) {
            hasGps = true;
            gpsCoords = parsed.gpsCoords;
          }
          if (parsed.orientation) orientation = parsed.orientation;
        } else if (sig.includes('adobe.com/xap')) {
          segmentsFound.push('XMP');
          fields.push({ label: 'XMP Packet', value: `${segLength} bytes of XML metadata` });
        }
      } else if (marker === 0xed) {
        segmentsFound.push('IPTC / Photoshop');
        fields.push({ label: 'IPTC / Photoshop', value: `${segLength} bytes` });
      } else if (marker === 0xfe) {
        segmentsFound.push('Comment');
        const comment = readString(view, dataStart, Math.min(80, segLength - 2));
        fields.push({ label: 'JPEG Comment', value: comment || `${segLength} bytes` });
      }

      offset += 2 + segLength;
    }

    return {
      hasMetadata: segmentsFound.length > 0 || fields.length > 0,
      hasGps,
      gpsCoords,
      orientation,
      fields,
      format: 'jpeg',
      segmentsFound,
    };
  }

  // PNG: starts with 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length > 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    let offset = 8;
    const fields: ExifField[] = [];
    const segmentsFound: string[] = [];
    let hasGps = false;
    let gpsCoords: string | undefined;

    while (offset + 12 <= bytes.length) {
      const length = view.getUint32(offset, false);
      const type = readString(view, offset + 4, 4);
      const dataStart = offset + 8;
      if (dataStart + length + 4 > bytes.length) break;

      if (type === 'eXIf') {
        segmentsFound.push('eXIf');
        // PNG eXIf starts directly at TIFF header; wrap with synthetic check
        const byteOrder = view.getUint16(dataStart, false);
        if (byteOrder === 0x4949 || byteOrder === 0x4d4d) {
          const fake = new Uint8Array(length + 6);
          fake.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 0);
          fake.set(bytes.slice(dataStart, dataStart + length), 6);
          const parsed = parseExifPayload(new DataView(fake.buffer), 0);
          fields.push(...parsed.fields);
          if (parsed.hasGps) {
            hasGps = true;
            gpsCoords = parsed.gpsCoords;
          }
        }
      } else if (type === 'tEXt' || type === 'iTXt' || type === 'zTXt') {
        segmentsFound.push(type);
        const raw = readString(view, dataStart, Math.min(length, 80));
        fields.push({ label: `PNG ${type}`, value: raw || `${length} bytes` });
      } else if (type === 'tIME') {
        segmentsFound.push('tIME');
        fields.push({ label: 'PNG Timestamp', value: 'Last-modified timestamp chunk' });
      }

      offset += 12 + length;
      if (type === 'IEND') break;
    }

    return {
      hasMetadata: segmentsFound.length > 0,
      hasGps,
      gpsCoords,
      fields,
      format: 'png',
      segmentsFound,
    };
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length > 12 &&
    readString(view, 0, 4) === 'RIFF' &&
    readString(view, 8, 4) === 'WEBP'
  ) {
    let offset = 12;
    const fields: ExifField[] = [];
    const segmentsFound: string[] = [];
    let hasGps = false;
    let gpsCoords: string | undefined;

    while (offset + 8 <= bytes.length) {
      const fourcc = readString(view, offset, 4);
      const size = view.getUint32(offset + 4, true);
      const dataStart = offset + 8;
      if (fourcc === 'EXIF') {
        segmentsFound.push('EXIF');
        const parsed = parseExifPayload(view, dataStart);
        if (parsed.fields.length > 0) {
          fields.push(...parsed.fields);
        } else {
          fields.push({ label: 'EXIF Chunk', value: `${size} bytes` });
        }
        if (parsed.hasGps) {
          hasGps = true;
          gpsCoords = parsed.gpsCoords;
        }
      } else if (fourcc === 'XMP ') {
        segmentsFound.push('XMP');
        fields.push({ label: 'XMP Chunk', value: `${size} bytes` });
      }
      offset += 8 + size + (size % 2);
    }

    return {
      hasMetadata: segmentsFound.length > 0,
      hasGps,
      gpsCoords,
      fields,
      format: 'webp',
      segmentsFound,
    };
  }

  return {
    hasMetadata: false,
    hasGps: false,
    fields: [],
    format: 'other',
    segmentsFound: [],
  };
}

/**
 * Strips metadata cleanly:
 * - JPEG: lossless binary segment stripping (keeps ICC profile APP2, removes EXIF/XMP/IPTC/COM).
 *   If orientation > 1, re-encodes at 0.96 quality via Canvas so orientation is baked upright.
 * - PNG: lossless chunk stripping (removes eXIf, tEXt, iTXt, zTXt, tIME).
 * - WebP / Other: clean canvas re-encode.
 */
export async function stripImageMetadata(
  file: File,
  report: ExifReport
): Promise<{ blob: Blob; lossless: boolean }> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);

  // JPEG lossless path (unless rotated)
  if (report.format === 'jpeg' && (!report.orientation || report.orientation === 1)) {
    const chunks: Uint8Array[] = [bytes.slice(0, 2)]; // SOI
    let offset = 2;

    while (offset + 4 < bytes.length) {
      if (bytes[offset] !== 0xff) {
        chunks.push(bytes.slice(offset));
        break;
      }
      const marker = bytes[offset + 1];
      if (marker === 0xda) {
        // Start of Scan: copy rest of image entropy data verbatim
        chunks.push(bytes.slice(offset));
        break;
      }
      if (marker === 0xd9) {
        chunks.push(bytes.slice(offset, offset + 2));
        break;
      }
      const segLength = view.getUint16(offset + 2, false);
      const segEnd = offset + 2 + segLength;
      if (segLength < 2 || segEnd > bytes.length) {
        chunks.push(bytes.slice(offset));
        break;
      }

      // Drop APP1 (EXIF/XMP), APP13 (IPTC/Photoshop), COM (comments)
      // Keep APP0 (JFIF), APP2 (ICC color profile), DQT, DHT, SOF, DRI, etc.
      const shouldDrop = marker === 0xe1 || marker === 0xed || marker === 0xfe;
      if (!shouldDrop) {
        chunks.push(bytes.slice(offset, segEnd));
      }
      offset = segEnd;
    }

    const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (const c of chunks) {
      out.set(c, pos);
      pos += c.length;
    }
    return { blob: new Blob([out], { type: 'image/jpeg' }), lossless: true };
  }

  // PNG lossless chunk stripping
  if (report.format === 'png') {
    const chunks: Uint8Array[] = [bytes.slice(0, 8)]; // PNG signature
    let offset = 8;
    const dropTypes = new Set(['eXIf', 'tEXt', 'iTXt', 'zTXt', 'tIME']);

    while (offset + 12 <= bytes.length) {
      const length = view.getUint32(offset, false);
      const type = readString(view, offset + 4, 4);
      const chunkEnd = offset + 12 + length;
      if (chunkEnd > bytes.length) break;

      if (!dropTypes.has(type)) {
        chunks.push(bytes.slice(offset, chunkEnd));
      }
      offset = chunkEnd;
      if (type === 'IEND') break;
    }

    const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (const c of chunks) {
      out.set(c, pos);
      pos += c.length;
    }
    return { blob: new Blob([out], { type: 'image/png' }), lossless: true };
  }

  // Fallback / rotated JPEG / WebP: re-encode via canvas (automatically strips all metadata and bakes orientation)
  const img = await loadImageFromBlob(file);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable.');
  ctx.drawImage(img, 0, 0);
  const mime =
    file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg';
  const blob = await canvasToBlob(canvas, mime, 0.95);
  return { blob, lossless: false };
}
