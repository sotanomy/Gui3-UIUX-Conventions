import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';

export const VISUAL_DIFF_MAX_RATIO = 0.001;
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export interface DecodedPng {
  width: number;
  height: number;
  rgba: Uint8Array;
}

export interface VisualDiffOptions {
  maxMismatchRatio?: number;
  channelTolerance?: number;
}

export interface VisualDiffResult {
  ok: boolean;
  identicalBytes?: boolean;
  baselineSha256?: string;
  candidateSha256?: string;
  dimensionMismatch: boolean;
  width: number;
  height: number;
  candidateWidth?: number;
  candidateHeight?: number;
  totalPixels: number;
  mismatchedPixels: number;
  mismatchRatio: number;
  mismatchPercent: number;
  maxChannelDelta: number;
  thresholdRatio: number;
}

export function sha256Hex(input: Buffer | Uint8Array | string): string {
  return createHash('sha256').update(input).digest('hex');
}

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

export function decodePng(buffer: Buffer | Uint8Array): DecodedPng {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  if (buf.length < 33 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error('Invalid PNG signature');
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const idatChunks: Buffer[] = [];

  while (offset + 8 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > buf.length) throw new Error('Truncated PNG chunk: ' + type);
    const chunk = buf.subarray(dataStart, dataEnd);
    if (type === 'IHDR') {
      width = chunk.readUInt32BE(0);
      height = chunk.readUInt32BE(4);
      bitDepth = chunk[8];
      colorType = chunk[9];
      interlace = chunk[12];
    } else if (type === 'IDAT') {
      idatChunks.push(chunk);
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  if (bitDepth !== 8 || interlace !== 0 || ![2, 6].includes(colorType)) {
    throw new Error(`Unsupported PNG format (bitDepth=${bitDepth}, colorType=${colorType}, interlace=${interlace})`);
  }

  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const inflated = inflateSync(Buffer.concat(idatChunks));
  if (inflated.length < height * (stride + 1)) {
    throw new Error('Decompressed PNG data smaller than expected dimensions');
  }

  const rawRows = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const filterType = inflated[y * (stride + 1)];
    const srcRowOffset = y * (stride + 1) + 1;
    const dstRowOffset = y * stride;
    const prevRowOffset = (y - 1) * stride;

    for (let x = 0; x < stride; x++) {
      const raw = inflated[srcRowOffset + x];
      const left = x >= bpp ? rawRows[dstRowOffset + x - bpp] : 0;
      const up = y > 0 ? rawRows[prevRowOffset + x] : 0;
      const upLeft = y > 0 && x >= bpp ? rawRows[prevRowOffset + x - bpp] : 0;
      let val = raw;
      if (filterType === 1) val = (raw + left) & 0xff;
      else if (filterType === 2) val = (raw + up) & 0xff;
      else if (filterType === 3) val = (raw + ((left + up) >> 1)) & 0xff;
      else if (filterType === 4) val = (raw + paethPredictor(left, up, upLeft)) & 0xff;
      else if (filterType !== 0) throw new Error(`Unsupported PNG filter type ${filterType}`);
      rawRows[dstRowOffset + x] = val;
    }
  }

  if (bpp === 4) {
    return { width, height, rgba: rawRows };
  }
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0, j = 0; i < rawRows.length; i += 3, j += 4) {
    rgba[j] = rawRows[i];
    rgba[j + 1] = rawRows[i + 1];
    rgba[j + 2] = rawRows[i + 2];
    rgba[j + 3] = 255;
  }
  return { width, height, rgba };
}

export function diffRgbaFrames(
  baseline: DecodedPng,
  candidate: DecodedPng,
  options: VisualDiffOptions = {}
): VisualDiffResult {
  const maxMismatchRatio = options.maxMismatchRatio ?? VISUAL_DIFF_MAX_RATIO;
  const channelTolerance = options.channelTolerance ?? 2;

  if (baseline.width !== candidate.width || baseline.height !== candidate.height) {
    return {
      ok: false,
      dimensionMismatch: true,
      width: baseline.width,
      height: baseline.height,
      candidateWidth: candidate.width,
      candidateHeight: candidate.height,
      totalPixels: baseline.width * baseline.height,
      mismatchedPixels: baseline.width * baseline.height,
      mismatchRatio: 1,
      mismatchPercent: 100,
      maxChannelDelta: 255,
      thresholdRatio: maxMismatchRatio
    };
  }

  const totalPixels = baseline.width * baseline.height;
  let mismatchedPixels = 0;
  let maxChannelDelta = 0;
  const a = baseline.rgba;
  const b = candidate.rgba;

  for (let i = 0; i < a.length; i += 4) {
    const dr = Math.abs(a[i] - b[i]);
    const dg = Math.abs(a[i + 1] - b[i + 1]);
    const db = Math.abs(a[i + 2] - b[i + 2]);
    const da = Math.abs(a[i + 3] - b[i + 3]);
    const localMax = Math.max(dr, dg, db, da);
    if (localMax > maxChannelDelta) maxChannelDelta = localMax;
    if (localMax > channelTolerance) mismatchedPixels++;
  }

  const mismatchRatio = totalPixels === 0 ? 0 : mismatchedPixels / totalPixels;
  return {
    ok: mismatchRatio < maxMismatchRatio,
    dimensionMismatch: false,
    width: baseline.width,
    height: baseline.height,
    totalPixels,
    mismatchedPixels,
    mismatchRatio: Number(mismatchRatio.toFixed(6)),
    mismatchPercent: Number((mismatchRatio * 100).toFixed(4)),
    maxChannelDelta,
    thresholdRatio: maxMismatchRatio
  };
}

export function diffPngBuffers(
  baselinePng: Buffer | Uint8Array,
  candidatePng: Buffer | Uint8Array,
  options: VisualDiffOptions = {}
): VisualDiffResult {
  const baseSha = sha256Hex(baselinePng);
  const candSha = sha256Hex(candidatePng);
  const decodedBase = decodePng(baselinePng);
  const decodedCand = decodePng(candidatePng);
  if (baseSha === candSha && decodedBase.width === decodedCand.width && decodedBase.height === decodedCand.height) {
    return {
      ok: true,
      identicalBytes: true,
      baselineSha256: baseSha,
      candidateSha256: candSha,
      dimensionMismatch: false,
      width: decodedBase.width,
      height: decodedBase.height,
      totalPixels: decodedBase.width * decodedBase.height,
      mismatchedPixels: 0,
      mismatchRatio: 0,
      mismatchPercent: 0,
      maxChannelDelta: 0,
      thresholdRatio: options.maxMismatchRatio ?? VISUAL_DIFF_MAX_RATIO
    };
  }
  const diff = diffRgbaFrames(decodedBase, decodedCand, options);
  return {
    ...diff,
    identicalBytes: false,
    baselineSha256: baseSha,
    candidateSha256: candSha
  };
}
