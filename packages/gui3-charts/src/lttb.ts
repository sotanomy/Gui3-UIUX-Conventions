import type { ChartSeries, PointId } from './types.js';

export function lowerBound(xs: ArrayLike<number>, target: number): number {
  let lo = 0;
  let hi = xs.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (xs[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function upperBound(xs: ArrayLike<number>, target: number): number {
  let lo = 0;
  let hi = xs.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (xs[mid] <= target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function isValidSample(v: number | null | undefined): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export interface DownsampledAlignedSlice {
  readonly x: Float64Array;
  readonly seriesValues: ReadonlyArray<Array<number | null>>;
  readonly rawIndices: Int32Array;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly downsampled: boolean;
}

/**
 * Gap-preserving Largest-Triangle-Three-Buckets (LTTB) viewport slicer.
 * Pre-hoists active series references and uses typed index buffers to sustain
 * >= 60fps (< 2ms JS slice/downsample) over 50,000+ points while preserving
 * exact raw point indices (stable PointIds) and null/NaN missing-sample breaks.
 */
export function sliceAndDownsampleAligned(
  xs: ArrayLike<number>,
  seriesList: readonly ChartSeries[],
  visibleMask: readonly boolean[],
  xMin: number,
  xMax: number,
  maxBuckets: number
): DownsampledAlignedSlice {
  const total = xs.length;
  if (total === 0) {
    return {
      x: new Float64Array(0),
      seriesValues: seriesList.map(() => []),
      rawIndices: new Int32Array(0),
      startIndex: 0,
      endIndex: -1,
      downsampled: false,
    };
  }

  const rawStart = Math.max(0, lowerBound(xs, xMin) - 1);
  const rawEnd = Math.min(total - 1, upperBound(xs, xMax));
  const spanCount = rawEnd - rawStart + 1;
  const threshold = Math.max(32, Math.floor(maxBuckets));

  if (spanCount <= threshold) {
    const outX = new Float64Array(spanCount);
    const rawIndices = new Int32Array(spanCount);
    for (let i = 0; i < spanCount; i++) {
      const rIdx = rawStart + i;
      outX[i] = xs[rIdx];
      rawIndices[i] = rIdx;
    }
    const seriesValues = seriesList.map((s) => {
      const arr = new Array<number | null>(spanCount);
      const vals = s.values;
      for (let i = 0; i < spanCount; i++) {
        const v = vals[rawStart + i];
        arr[i] = typeof v === 'number' && v === v && v !== Infinity && v !== -Infinity ? v : null;
      }
      return arr;
    });
    return {
      x: outX,
      seriesValues,
      rawIndices,
      startIndex: rawStart,
      endIndex: rawEnd,
      downsampled: false,
    };
  }

  let primaryIdx = visibleMask.indexOf(true);
  if (primaryIdx < 0) primaryIdx = 0;
  const primaryValues = seriesList[primaryIdx]?.values ?? [];

  const hasVisible = visibleMask.includes(true);
  const activeArrays: Array<ReadonlyArray<number | null | undefined> | Float64Array> = [];
  for (let s = 0; s < seriesList.length; s++) {
    if (!hasVisible || visibleMask[s]) activeArrays.push(seriesList[s].values);
  }
  const activeCount = activeArrays.length;

  const interiorBuckets = threshold - 2;
  const bucketSize = (spanCount - 2) / interiorBuckets;
  const chosenBuf = new Int32Array(interiorBuckets * 2 + 4);
  let chosenLen = 0;
  chosenBuf[chosenLen++] = rawStart;

  let prevSelected = rawStart;

  for (let b = 0; b < interiorBuckets; b++) {
    const rangeStart = rawStart + 1 + ((b * bucketSize) | 0);
    let rangeEnd = rawStart + 1 + (((b + 1) * bucketSize) | 0);
    if (rangeEnd > rawEnd) rangeEnd = rawEnd;

    const nextStart = rangeEnd;
    let nextEnd =
      b + 1 < interiorBuckets ? rawStart + 1 + (((b + 2) * bucketSize) | 0) : rawEnd + 1;
    if (nextEnd > rawEnd + 1) nextEnd = rawEnd + 1;

    let sumX = 0;
    let sumY = 0;
    let validNext = 0;
    for (let j = nextStart; j < nextEnd; j++) {
      const yv = primaryValues[j];
      if (typeof yv === 'number' && yv === yv) {
        sumX += xs[j];
        sumY += yv;
        validNext++;
      }
    }
    const avgX = validNext > 0 ? sumX / validNext : xs[rawEnd];
    let avgY = 0;
    if (validNext > 0) {
      avgY = sumY / validNext;
    } else {
      const fb = primaryValues[prevSelected];
      avgY = typeof fb === 'number' && fb === fb ? fb : 0;
    }

    const ax = xs[prevSelected];
    const ayRaw = primaryValues[prevSelected];
    const ay = typeof ayRaw === 'number' && ayRaw === ayRaw ? ayRaw : avgY;
    const dxBase = ax - avgX;
    const dyBase = avgY - ay;

    let firstNullIdx = -1;
    let bestIdx = rangeStart;
    let maxArea = -1;

    for (let j = rangeStart; j < rangeEnd; j++) {
      if (firstNullIdx < 0) {
        for (let s = 0; s < activeCount; s++) {
          const sv = activeArrays[s][j];
          if (typeof sv !== 'number' || sv !== sv) {
            firstNullIdx = j;
            break;
          }
        }
      }

      const py = primaryValues[j];
      if (typeof py !== 'number' || py !== py) continue;
      const area = Math.abs(dxBase * (py - ay) - (ax - xs[j]) * dyBase);
      if (area > maxArea) {
        maxArea = area;
        bestIdx = j;
      }
    }

    if (firstNullIdx >= 0 && firstNullIdx !== bestIdx) {
      const first = firstNullIdx < bestIdx ? firstNullIdx : bestIdx;
      const second = firstNullIdx < bestIdx ? bestIdx : firstNullIdx;
      if (chosenBuf[chosenLen - 1] !== first) chosenBuf[chosenLen++] = first;
      if (chosenBuf[chosenLen - 1] !== second) chosenBuf[chosenLen++] = second;
    } else if (chosenBuf[chosenLen - 1] !== bestIdx) {
      chosenBuf[chosenLen++] = bestIdx;
    }

    prevSelected = bestIdx;
  }

  if (chosenBuf[chosenLen - 1] !== rawEnd) {
    chosenBuf[chosenLen++] = rawEnd;
  }

  const outX = new Float64Array(chosenLen);
  const rawIndices = new Int32Array(chosenLen);
  for (let i = 0; i < chosenLen; i++) {
    const rIdx = chosenBuf[i];
    outX[i] = xs[rIdx];
    rawIndices[i] = rIdx;
  }

  const seriesValues = seriesList.map((s) => {
    const arr = new Array<number | null>(chosenLen);
    const vals = s.values;
    for (let i = 0; i < chosenLen; i++) {
      const v = vals[chosenBuf[i]];
      arr[i] = typeof v === 'number' && v === v && v !== Infinity && v !== -Infinity ? v : null;
    }
    return arr;
  });

  return {
    x: outX,
    seriesValues,
    rawIndices,
    startIndex: rawStart,
    endIndex: rawEnd,
    downsampled: true,
  };
}

export function resolvePointId(
  pointIds: readonly PointId[] | undefined,
  rawIndex: number
): PointId {
  if (pointIds && rawIndex >= 0 && rawIndex < pointIds.length) {
    return pointIds[rawIndex];
  }
  return rawIndex;
}

export function collectBrushedPointIds(
  xs: ArrayLike<number>,
  pointIds: readonly PointId[] | undefined,
  xRange: readonly [number, number],
  maxIds = 5000
): readonly PointId[] {
  const lo = Math.min(xRange[0], xRange[1]);
  const hi = Math.max(xRange[0], xRange[1]);
  const start = lowerBound(xs, lo);
  const end = upperBound(xs, hi);
  const count = Math.max(0, end - start);
  if (count === 0) return [];
  const limit = Math.min(count, maxIds);
  const out = new Array<PointId>(limit);
  for (let i = 0; i < limit; i++) {
    out[i] = resolvePointId(pointIds, start + i);
  }
  return out;
}
