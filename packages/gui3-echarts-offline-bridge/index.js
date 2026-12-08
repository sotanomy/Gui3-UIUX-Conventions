/**
 * @gui3/echarts-offline-bridge v5.6.1
 * Air-gapped test & preview runtime implementing the Apache ECharts (echarts) init/instance API
 * across both 'canvas' and 'svg' renderers. Automatically delegates to upstream globalThis.echarts
 * whenever present in the host environment.
 */

let instanceSeq = 1;
const domInstances = new WeakMap();

function lowerBound(arr, target) {
  let lo = 0, hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const isValidY = v => v != null && Number.isFinite(v);

/**
 * Gap-preserving LTTB index selection over n samples. Besides the usual one-per-bucket pick it keeps the first
 * gap (null) of each bucket and every bucket's first isolated valid sample together with its two gap
 * neighbours (F-1c), so a downsampled series still shows the isolated point as an isolated point.
 * xAt/yAt read sample i (0..n-1); returns strictly ascending indices.
 */
function lttbIndices(n, xAt, yAt, threshold) {
  const out = [0];
  const every = (n - 2) / (threshold - 2);
  let a = 0;
  const yOrNull = i => (i < 0 || i >= n ? null : yAt(i));
  const push = (idx) => { if (idx > out[out.length - 1]) out.push(idx); };
  for (let i = 0; i < threshold - 2; i++) {
    const avgStart = Math.min(n - 1, Math.floor((i + 1) * every) + 1);
    const avgEnd = Math.min(n, Math.floor((i + 2) * every) + 1);
    let avgX = 0, avgY = 0, cnt = 0;
    for (let j = avgStart; j < avgEnd; j++) {
      const py = yAt(j);
      if (isValidY(py)) { avgX += xAt(j); avgY += py; cnt++; }
    }
    if (cnt > 0) { avgX /= cnt; avgY /= cnt; }
    const lo = Math.min(n - 1, Math.floor(i * every) + 1);
    const hi = Math.min(n - 1, Math.floor((i + 1) * every) + 1);
    const ax = xAt(a);
    const rawAy = yAt(a);
    const ay = isValidY(rawAy) ? rawAy : 0;
    let best = -1, maxArea = -1, firstNull = -1, iso = -1;
    for (let j = lo; j < hi; j++) {
      const py = yAt(j);
      if (!isValidY(py)) { if (firstNull < 0) firstNull = j; continue; }
      if (iso < 0 && !isValidY(yOrNull(j - 1)) && !isValidY(yOrNull(j + 1))) iso = j;
      const area = Math.abs((ax - avgX) * (py - ay) - (ax - xAt(j)) * (avgY - ay));
      if (area > maxArea) { maxArea = area; best = j; }
    }
    const picks = new Set();
    if (firstNull >= 0) picks.add(firstNull);
    if (best >= 0) picks.add(best);
    if (iso >= 0) { picks.add(iso); if (iso > 0) picks.add(iso - 1); if (iso + 1 < n) picks.add(iso + 1); }
    if (picks.size === 0) picks.add(lo);
    for (const idx of [...picks].sort((p, q) => p - q)) push(idx);
    a = best >= 0 ? best : out[out.length - 1];
  }
  push(n - 1);
  return out;
}

function lttbPairs(points, threshold) {
  const n = points.length;
  if (threshold >= n || threshold < 3) return points;
  return lttbIndices(n, i => points[i][0], i => points[i][1], threshold).map(i => points[i]);
}

const lttbSliceCache = new WeakMap();

function extractDataXY(item, fallbackIdx) {
  const v = item && typeof item === 'object' && !Array.isArray(item) && 'value' in item ? item.value : item;
  if (Array.isArray(v)) return [v[0], v[1]];
  return [fallbackIdx, v];
}

function sampleSeriesDirect(data, startIdx, endIdx, threshold, defaultBase) {
  const count = endIdx - startIdx + 1;
  if (count <= 0) return [];
  let cacheEntry = lttbSliceCache.get(data);
  const key = startIdx + ':' + endIdx + ':' + threshold;
  if (cacheEntry && cacheEntry.key === key) {
    const pts = cacheEntry.pts;
    if (cacheEntry.base !== defaultBase) {
      for (let i = 0; i < pts.length; i++) pts[i][2] = defaultBase;
      cacheEntry.base = defaultBase;
    }
    return pts;
  }
  let out;
  if (count <= threshold || threshold < 3) {
    out = new Array(count);
    for (let i = 0; i < count; i++) {
      const [vx, vy] = extractDataXY(data[startIdx + i], startIdx + i);
      out[i] = [vx, vy != null && Number.isFinite(vy) ? vy : null, defaultBase];
    }
  } else {
    const xy = i => extractDataXY(data[startIdx + i], startIdx + i);
    out = lttbIndices(count, i => xy(i)[0], i => xy(i)[1], threshold).map((i) => {
      const [vx, vy] = xy(i);
      return [vx, isValidY(vy) ? vy : null, defaultBase];
    });
  }
  lttbSliceCache.set(data, { key, base: defaultBase, pts: out });
  return out;
}

function parseHexOrRgb(color) {
  if (!color || typeof color !== 'string') return [9, 105, 218];
  const s = color.trim();
  if (s.startsWith('#')) {
    const hex = s.slice(1);
    if (hex.length === 3) {
      return [parseInt(hex[0]+hex[0],16), parseInt(hex[1]+hex[1],16), parseInt(hex[2]+hex[2],16)];
    }
    if (hex.length >= 6) {
      return [parseInt(hex.slice(0,2),16), parseInt(hex.slice(2,4),16), parseInt(hex.slice(4,6),16)];
    }
  }
  const m = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return [9, 105, 218];
}

function lerpColorStops(stops, t) {
  if (!Array.isArray(stops) || stops.length === 0) return '#0969da';
  if (stops.length === 1) return stops[0];
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const c0 = parseHexOrRgb(stops[idx]);
  const c1 = parseHexOrRgb(stops[idx + 1]);
  const r = Math.round(c0[0] + (c1[0] - c0[0]) * frac);
  const g = Math.round(c0[1] + (c1[1] - c0[1]) * frac);
  const b = Math.round(c0[2] + (c1[2] - c0[2]) * frac);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function withAlpha(color, alpha) {
  const [r, g, b] = parseHexOrRgb(color);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
}

function formatTick(v) {
  if (!Number.isFinite(v)) return '';
  const abs = Math.abs(v);
  if (abs >= 10000) return Math.round(v).toLocaleString('en-US');
  if (abs >= 100) return (Math.round(v * 10) / 10).toString();
  if (abs >= 1) return (Math.round(v * 100) / 100).toString();
  if (abs === 0) return '0';
  return v.toPrecision(3);
}

class OfflineEChartsInstance {
  constructor(dom, _theme, opts = {}) {
    this._dom = dom;
    this._doc = dom.ownerDocument;
    this._win = this._doc.defaultView || globalThis;
    this._renderer = opts.renderer === 'svg' ? 'svg' : 'canvas';
    this._dpr = opts.devicePixelRatio || this._win.devicePixelRatio || 1;
    this._id = 'ec_' + (instanceSeq++);
    this._disposed = false;
    this._option = {};
    this._handlers = new Map();
    this._legendSelected = {};
    this._zoom = { start: 0, end: 100, startValue: undefined, endValue: undefined };
    this._brushAreas = [];
    this._hoverCoord = null;
    this._dragState = null;
    this._brushModeActive = false;
    this._layout = { left: 48, right: 16, top: 14, bottom: 26, plotW: 200, plotH: 120, xMin: 0, xMax: 1, yMin: 0, yMax: 1, xType: 'value', categories: [], yCategories: [] };
    this._patternCache = new Map();

    dom.setAttribute('_echarts_instance_', this._id);
    this._root = this._doc.createElement('div');
    this._root.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;user-select:none;touch-action:none;';
    dom.innerHTML = '';
    dom.appendChild(this._root);

    this._width = opts.width || dom.clientWidth || 320;
    this._height = opts.height || dom.clientHeight || 200;

    if (this._renderer === 'svg') {
      this._svg = this._doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      this._svg.setAttribute('data-zr-dom-id', 'zr_svg_0');
      this._svg.setAttribute('aria-hidden', 'true');
      this._svg.style.cssText = 'display:block;width:100%;height:100%;';
      this._root.appendChild(this._svg);
    } else {
      this._canvas = this._doc.createElement('canvas');
      this._canvas.setAttribute('data-zr-dom-id', 'zr_0');
      this._canvas.setAttribute('aria-hidden', 'true');
      this._canvas.style.cssText = 'display:block;width:100%;height:100%;';
      this._root.appendChild(this._canvas);
      this._hoverCanvas = this._doc.createElement('canvas');
      this._hoverCanvas.setAttribute('data-zr-dom-id', 'zr_hover');
      this._hoverCanvas.setAttribute('aria-hidden', 'true');
      this._hoverCanvas.style.cssText = 'position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none;';
      this._root.appendChild(this._hoverCanvas);
    }

    this._bindPointerEvents();
  }

  getId() { return this._id; }
  getDom() { return this._dom; }
  getWidth() { return this._width; }
  getHeight() { return this._height; }
  isDisposed() { return this._disposed; }
  getOption() { return this._option; }
  /** Offline instrumentation: canvas markers painted by the last render ({seriesIndex,x,y,radius,isolated}). */
  getRenderedMarkers() { return this._canvasMarkers ? this._canvasMarkers.slice() : []; }

  on(eventName, handler) {
    if (!this._handlers.has(eventName)) this._handlers.set(eventName, new Set());
    this._handlers.get(eventName).add(handler);
  }

  off(eventName, handler) {
    if (!handler) { this._handlers.delete(eventName); return; }
    this._handlers.get(eventName)?.delete(handler);
  }

  _emit(eventName, payload) {
    const set = this._handlers.get(eventName);
    if (!set) return;
    for (const fn of set) {
      try { fn(payload); } catch {}
    }
  }

  resize(opts = {}) {
    if (this._disposed) return;
    const w = opts.width || this._dom.clientWidth || this._width || 320;
    const h = opts.height || this._dom.clientHeight || this._height || 200;
    this._width = Math.max(16, w);
    this._height = Math.max(12, h);
    this._render();
  }

  setOption(option, opts = false) {
    if (this._disposed || !option) return;
    const notMerge = typeof opts === 'boolean' ? opts : Boolean(opts?.notMerge);
    if (notMerge) {
      this._option = { ...option };
    } else {
      this._option = { ...this._option, ...option };
    }
    if (option.legend && option.legend.selected) {
      this._legendSelected = { ...this._legendSelected, ...option.legend.selected };
    }
    const dz = Array.isArray(this._option.dataZoom) ? this._option.dataZoom[0] : this._option.dataZoom;
    if (dz) {
      if (typeof dz.start === 'number') this._zoom.start = dz.start;
      if (typeof dz.end === 'number') this._zoom.end = dz.end;
      if (dz.startValue !== undefined) this._zoom.startValue = dz.startValue;
      if (dz.endValue !== undefined) this._zoom.endValue = dz.endValue;
    }
    this._width = this._dom.clientWidth || this._width || 320;
    this._height = this._dom.clientHeight || this._height || 200;
    this._render();
  }

  dispatchAction(payload) {
    if (this._disposed || !payload) return;
    if (payload.type === 'dataZoom') {
      if (typeof payload.start === 'number') this._zoom.start = Math.max(0, Math.min(100, payload.start));
      if (typeof payload.end === 'number') this._zoom.end = Math.max(this._zoom.start + 0.05, Math.min(100, payload.end));
      this._zoom.startValue = payload.startValue;
      this._zoom.endValue = payload.endValue;
      this._render();
      this._emit('datazoom', {
        type: 'datazoom',
        start: this._zoom.start,
        end: this._zoom.end,
        startValue: this._layout.xMin,
        endValue: this._layout.xMax,
      });
    } else if (payload.type === 'brush') {
      const nextAreas = Array.isArray(payload.areas) ? payload.areas : [];
      const prevJson = JSON.stringify(this._brushAreas);
      const nextJson = JSON.stringify(nextAreas);
      this._brushAreas = nextAreas;
      if (prevJson !== nextJson) {
        this._render();
      }
      if (!payload.silent) {
        this._emit('brushSelected', {
          type: 'brushSelected',
          batch: [{ brushId: '0', areas: this._brushAreas }],
        });
      }
    } else if (payload.type === 'takeGlobalCursor') {
      this._brushModeActive = Boolean(payload.key === 'brush' && payload.brushOption?.brushType);
    } else if (payload.type === 'legendToggleSelect' && payload.name != null) {
      const cur = this._legendSelected[payload.name] !== false;
      this._legendSelected[payload.name] = !cur;
      this._render();
      this._emit('legendselectchanged', {
        type: 'legendselectchanged',
        name: payload.name,
        selected: { ...this._legendSelected },
      });
    } else if (payload.type === 'showTip' && typeof payload.dataIndex === 'number') {
      const L = this._layout;
      const seriesArr = Array.isArray(this._option.series) ? this._option.series : [];
      const sIdx = payload.seriesIndex ?? 0;
      const s = seriesArr[sIdx];
      if (s && Array.isArray(s.data) && s.data[payload.dataIndex] !== undefined) {
        const pt = this.convertToPixel({ seriesIndex: sIdx }, this._extractCoord(s, payload.dataIndex, L));
        if (pt) {
          this._hoverCoord = { px: pt[0], py: pt[1] };
          if (this._renderer === 'canvas') this._renderHoverCanvas(this._layout); else this._render();
        }
      }
    } else if (payload.type === 'hideTip') {
      this._hoverCoord = null;
      if (this._renderer === 'canvas') this._renderHoverCanvas(this._layout); else this._render();
    }
  }

  _extractCoord(series, idx, L) {
    const item = series.data[idx];
    const val = item && typeof item === 'object' && !Array.isArray(item) && 'value' in item ? item.value : item;
    if (Array.isArray(val)) return [val[0], val[1]];
    return [idx, val];
  }

  convertToPixel(_finder, value) {
    const L = this._layout;
    if (!Array.isArray(value) || value.length < 2) return [L.left, L.top];
    const vx = Number(value[0]);
    const vy = Number(value[1]);
    let px = L.left;
    if (L.xType === 'category') {
      const count = Math.max(1, L.categories.length);
      px = L.left + ((vx + 0.5) / count) * L.plotW;
    } else {
      const spanX = L.xMax - L.xMin || 1;
      px = L.left + ((vx - L.xMin) / spanX) * L.plotW;
    }
    let py = L.top + L.plotH / 2;
    if (L.yType === 'category') {
      const countY = Math.max(1, L.yCategories.length);
      py = L.top + L.plotH - ((vy + 0.5) / countY) * L.plotH;
    } else {
      const spanY = L.yMax - L.yMin || 1;
      py = L.top + L.plotH - ((vy - L.yMin) / spanY) * L.plotH;
    }
    return [px, py];
  }

  convertFromPixel(_finder, pixel) {
    const L = this._layout;
    const px = pixel[0];
    const py = pixel[1];
    const tx = Math.max(0, Math.min(1, (px - L.left) / Math.max(1, L.plotW)));
    const ty = Math.max(0, Math.min(1, 1 - (py - L.top) / Math.max(1, L.plotH)));
    const xVal = L.xType === 'category'
      ? Math.min(Math.max(0, L.categories.length - 1), Math.floor(tx * Math.max(1, L.categories.length)))
      : L.xMin + tx * (L.xMax - L.xMin);
    const yVal = L.yType === 'category'
      ? Math.min(Math.max(0, L.yCategories.length - 1), Math.floor(ty * Math.max(1, L.yCategories.length)))
      : L.yMin + ty * (L.yMax - L.yMin);
    return [xVal, yVal];
  }

  containPixel(_finder, pixel) {
    const L = this._layout;
    return pixel[0] >= L.left && pixel[0] <= L.left + L.plotW && pixel[1] >= L.top && pixel[1] <= L.top + L.plotH;
  }

  _bindPointerEvents() {
    const getOffset = (ev) => {
      const rect = this._root.getBoundingClientRect();
      return [ev.clientX - rect.left, ev.clientY - rect.top];
    };

    this._onPointerDown = (ev) => {
      if (this._disposed || ev.button !== 0) return;
      const [ox, oy] = getOffset(ev);
      if (!this.containPixel('grid', [ox, oy])) return;
      const useBrush = ev.shiftKey || this._brushModeActive || Boolean(this._option.brush && !this._enablePanDrag());
      this._dragState = {
        mode: useBrush ? 'brush' : 'pan',
        startX: ox,
        startY: oy,
        curX: ox,
        curY: oy,
        origStart: this._zoom.start,
        origEnd: this._zoom.end,
        origXMin: this._layout.xMin,
        origXMax: this._layout.xMax,
      };
      this._root.setPointerCapture?.(ev.pointerId);
    };

    this._onPointerMove = (ev) => {
      if (this._disposed) return;
      const [ox, oy] = getOffset(ev);
      if (this._dragState) {
        this._dragState.curX = ox;
        this._dragState.curY = oy;
        const dx = ox - this._dragState.startX;
        if (this._dragState.mode === 'pan' && Math.abs(dx) > 1 && this._enablePanDrag()) {
          const spanPct = this._dragState.origEnd - this._dragState.origStart;
          const deltaPct = (-dx / Math.max(1, this._layout.plotW)) * spanPct;
          let nextStart = this._dragState.origStart + deltaPct;
          let nextEnd = nextStart + spanPct;
          if (nextStart < 0) { nextStart = 0; nextEnd = spanPct; }
          if (nextEnd > 100) { nextEnd = 100; nextStart = 100 - spanPct; }
          this._zoom.start = nextStart;
          this._zoom.end = nextEnd;
          this._zoom.startValue = undefined;
          this._zoom.endValue = undefined;
          this._render();
          this._emit('datazoom', {
            type: 'datazoom',
            start: this._zoom.start,
            end: this._zoom.end,
            startValue: this._layout.xMin,
            endValue: this._layout.xMax,
          });
          return;
        }
        if (this._dragState.mode === 'brush' && Math.abs(dx) > 2) {
          const c0 = this.convertFromPixel('grid', [Math.min(this._dragState.startX, ox), Math.max(this._dragState.startY, oy)]);
          const c1 = this.convertFromPixel('grid', [Math.max(this._dragState.startX, ox), Math.min(this._dragState.startY, oy)]);
          const brushType = this._option.brush?.brushType || 'lineX';
          this._brushAreas = [{
            brushType,
            coordRange: brushType === 'rect' ? [[c0[0], c1[0]], [c0[1], c1[1]]] : [c0[0], c1[0]],
          }];
          this._render();
          this._emit('brushSelected', {
            type: 'brushSelected',
            batch: [{ brushId: '0', areas: this._brushAreas }],
          });
          return;
        }
      }

      if (this.containPixel('grid', [ox, oy])) {
        this._hoverCoord = { px: ox, py: oy };
        if (this._renderer === 'canvas') this._renderHoverCanvas(this._layout);
        else this._render();
        const hit = this._hitNearest(ox, oy);
        if (hit) {
          this._emit('mouseover', {
            ...hit,
            event: { offsetX: ox, offsetY: oy, event: ev },
          });
        }
      } else if (this._hoverCoord) {
        this._hoverCoord = null;
        if (this._renderer === 'canvas') this._renderHoverCanvas(this._layout);
        else this._render();
        this._emit('globalout', { type: 'globalout' });
      }
    };

    this._onPointerUp = (ev) => {
      if (this._disposed) return;
      const [ox, oy] = getOffset(ev);
      const moved = this._dragState ? Math.hypot(ox - this._dragState.startX, oy - this._dragState.startY) : 0;
      if (this._dragState?.mode === 'brush' && moved > 2) {
        this._emit('brushEnd', { areas: this._brushAreas });
      } else if (moved <= 3 && this.containPixel('grid', [ox, oy])) {
        const hit = this._hitNearest(ox, oy);
        if (hit) {
          this._emit('click', {
            ...hit,
            event: { offsetX: ox, offsetY: oy, event: ev },
          });
        }
      }
      this._dragState = null;
    };

    this._onPointerLeave = () => {
      if (this._disposed) return;
      this._hoverCoord = null;
      this._dragState = null;
      this._render();
      this._emit('globalout', { type: 'globalout' });
    };

    this._onWheel = (ev) => {
      if (this._disposed) return;
      const dz = Array.isArray(this._option.dataZoom) ? this._option.dataZoom[0] : this._option.dataZoom;
      if (!dz || dz.zoomOnMouseWheel === false) return;
      const [ox, oy] = getOffset(ev);
      if (!this.containPixel('grid', [ox, oy])) return;
      ev.preventDefault();
      const factor = ev.deltaY < 0 ? 0.8 : 1.25;
      const anchorFrac = (ox - this._layout.left) / Math.max(1, this._layout.plotW);
      const span = this._zoom.end - this._zoom.start;
      const nextSpan = Math.max(0.2, Math.min(100, span * factor));
      const anchorPct = this._zoom.start + anchorFrac * span;
      let nextStart = anchorPct - anchorFrac * nextSpan;
      let nextEnd = nextStart + nextSpan;
      if (nextStart < 0) { nextStart = 0; nextEnd = nextSpan; }
      if (nextEnd > 100) { nextEnd = 100; nextStart = Math.max(0, 100 - nextSpan); }
      this._zoom.start = nextStart;
      this._zoom.end = nextEnd;
      this._zoom.startValue = undefined;
      this._zoom.endValue = undefined;
      this._render();
      this._emit('datazoom', {
        type: 'datazoom',
        start: this._zoom.start,
        end: this._zoom.end,
        startValue: this._layout.xMin,
        endValue: this._layout.xMax,
      });
    };

    this._root.addEventListener('pointerdown', this._onPointerDown);
    this._root.addEventListener('pointermove', this._onPointerMove);
    this._root.addEventListener('pointerup', this._onPointerUp);
    this._root.addEventListener('pointerleave', this._onPointerLeave);
    this._root.addEventListener('wheel', this._onWheel, { passive: false });
  }

  _enablePanDrag() {
    const dz = Array.isArray(this._option.dataZoom) ? this._option.dataZoom[0] : this._option.dataZoom;
    return Boolean(dz && dz.moveOnMouseMove !== false);
  }

  _hitNearest(ox, oy) {
    const L = this._layout;
    const seriesArr = Array.isArray(this._option.series) ? this._option.series : [];
    let best = null;
    let bestDist = Infinity;
    for (let sIdx = 0; sIdx < seriesArr.length; sIdx++) {
      const s = seriesArr[sIdx];
      if (!s || this._legendSelected[s.name] === false) continue;
      const data = Array.isArray(s.data) ? s.data : [];
      if (data.length === 0) continue;

      if (s.type === 'heatmap') {
        const coord = this.convertFromPixel('grid', [ox, oy]);
        const col = Math.round(coord[0]);
        const row = Math.round(coord[1]);
        for (let i = 0; i < data.length; i++) {
          const item = data[i];
          const v = item?.value ?? item;
          if (Array.isArray(v) && v[0] === col && v[1] === row) {
            return {
              componentType: 'series',
              seriesType: 'heatmap',
              seriesIndex: sIdx,
              seriesId: s.id,
              seriesName: s.name,
              dataIndex: i,
              data: item,
              value: v,
            };
          }
        }
        continue;
      }

      if (s.type === 'scatter') {
        for (let i = 0; i < data.length; i++) {
          const item = data[i];
          const v = item?.value ?? item;
          if (!Array.isArray(v) || v[1] == null) continue;
          const [px, py] = this.convertToPixel({ seriesIndex: sIdx }, v);
          const d = Math.hypot(px - ox, py - oy);
          if (d < bestDist) {
            bestDist = d;
            best = {
              componentType: 'series',
              seriesType: s.type,
              seriesIndex: sIdx,
              seriesId: s.id,
              seriesName: s.name,
              dataIndex: i,
              data: item,
              value: v,
            };
          }
        }
        continue;
      }

      // Aligned line / area / bar: O(log N) lookup by X!
      const coord = this.convertFromPixel('grid', [ox, oy]);
      let idx = 0;
      if (L.xType === 'category') {
        idx = Math.max(0, Math.min(data.length - 1, Math.round(coord[0])));
      } else if (s._xs) {
        const pos = lowerBound(s._xs, coord[0]);
        if (pos <= 0) idx = 0;
        else if (pos >= s._xs.length) idx = s._xs.length - 1;
        else idx = Math.abs(s._xs[pos] - coord[0]) < Math.abs(s._xs[pos - 1] - coord[0]) ? pos : pos - 1;
      } else {
        // Binary search on data[i][0]
        let lo = 0, hi = data.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >>> 1;
          const mx = Array.isArray(data[mid]) ? data[mid][0] : (data[mid]?.value?.[0] ?? mid);
          if (mx < coord[0]) lo = mid + 1;
          else hi = mid;
        }
        idx = lo;
        if (idx > 0) {
          const x1 = Array.isArray(data[idx]) ? data[idx][0] : (data[idx]?.value?.[0] ?? idx);
          const x0 = Array.isArray(data[idx - 1]) ? data[idx - 1][0] : (data[idx - 1]?.value?.[0] ?? (idx - 1));
          if (Math.abs(x0 - coord[0]) <= Math.abs(x1 - coord[0])) idx = idx - 1;
        }
      }
      const item = data[idx];
      const v = item && typeof item === 'object' && !Array.isArray(item) && 'value' in item ? item.value : item;
      const vy = Array.isArray(v) ? v[1] : v;
      const vx = Array.isArray(v) ? v[0] : idx;
      const [px, py] = vy != null ? this.convertToPixel({ seriesIndex: sIdx }, [vx, vy]) : [ox, oy];
      const d = Math.abs(px - ox) + (vy != null ? Math.abs(py - oy) * 0.25 : 50);
      if (d < bestDist) {
        bestDist = d;
        best = {
          componentType: 'series',
          seriesType: s.type,
          seriesIndex: sIdx,
          seriesId: s.id,
          seriesName: s.name,
          dataIndex: idx,
          data: item,
          value: v,
        };
      }
    }
    return best;
  }

  _computeLayout() {
    const opt = this._option || {};
    const grid = (Array.isArray(opt.grid) ? opt.grid[0] : opt.grid) || {};
    const xAxis = (Array.isArray(opt.xAxis) ? opt.xAxis[0] : opt.xAxis) || {};
    const yAxis = (Array.isArray(opt.yAxis) ? opt.yAxis[0] : opt.yAxis) || {};
    const showAxes = xAxis.show !== false && yAxis.show !== false;

    const left = typeof grid.left === 'number' ? grid.left : (showAxes ? 50 : 2);
    const right = typeof grid.right === 'number' ? grid.right : (showAxes ? 16 : 2);
    const top = typeof grid.top === 'number' ? grid.top : (showAxes ? 14 : 2);
    const bottom = typeof grid.bottom === 'number' ? grid.bottom : (showAxes ? 24 : 2);
    const plotW = Math.max(4, this._width - left - right);
    const plotH = Math.max(4, this._height - top - bottom);

    const xType = xAxis.type || (Array.isArray(xAxis.data) ? 'category' : 'value');
    const yType = yAxis.type || (Array.isArray(yAxis.data) ? 'category' : 'value');
    const categories = Array.isArray(xAxis.data) ? xAxis.data : [];
    const yCategories = Array.isArray(yAxis.data) ? yAxis.data : [];

    const seriesArr = Array.isArray(opt.series) ? opt.series : [];
    let fullXMin = Infinity, fullXMax = -Infinity;
    let yMin = Infinity, yMax = -Infinity;

    if (xType === 'category') {
      fullXMin = 0;
      fullXMax = Math.max(1, categories.length);
    }
    if (yType === 'category') {
      yMin = 0;
      yMax = Math.max(1, yCategories.length);
    }

    // First determine full X domain
    if (xType !== 'category') {
      for (const s of seriesArr) {
        if (!s || this._legendSelected[s.name] === false) continue;
        const data = Array.isArray(s.data) ? s.data : [];
        if (data.length === 0) continue;
        const first = data[0];
        const last = data[data.length - 1];
        const fv = Array.isArray(first) ? first[0] : (first?.value?.[0] ?? 0);
        const lv = Array.isArray(last) ? last[0] : (last?.value?.[0] ?? (data.length - 1));
        if (s.type === 'scatter') {
          for (let i = 0; i < data.length; i++) {
            const v = Array.isArray(data[i]) ? data[i] : data[i]?.value;
            if (Array.isArray(v) && Number.isFinite(v[0])) {
              if (v[0] < fullXMin) fullXMin = v[0];
              if (v[0] > fullXMax) fullXMax = v[0];
            }
          }
        } else {
          if (Number.isFinite(fv) && fv < fullXMin) fullXMin = fv;
          if (Number.isFinite(lv) && lv > fullXMax) fullXMax = lv;
        }
      }
      if (!Number.isFinite(fullXMin) || !Number.isFinite(fullXMax)) { fullXMin = 0; fullXMax = 1; }
      if (fullXMin === fullXMax) { fullXMin -= 1; fullXMax += 1; }
    }

    let xMin = fullXMin;
    let xMax = fullXMax;
    if (typeof xAxis.min === 'number' && Number.isFinite(xAxis.min)) xMin = xAxis.min;
    else if (this._zoom.startValue !== undefined && Number.isFinite(Number(this._zoom.startValue))) xMin = Number(this._zoom.startValue);
    else if (xType !== 'category' && (this._zoom.start > 0 || this._zoom.end < 100)) {
      xMin = fullXMin + (this._zoom.start / 100) * (fullXMax - fullXMin);
    }

    if (typeof xAxis.max === 'number' && Number.isFinite(xAxis.max)) xMax = xAxis.max;
    else if (this._zoom.endValue !== undefined && Number.isFinite(Number(this._zoom.endValue))) xMax = Number(this._zoom.endValue);
    else if (xType !== 'category' && (this._zoom.start > 0 || this._zoom.end < 100)) {
      xMax = fullXMin + (this._zoom.end / 100) * (fullXMax - fullXMin);
    }
    if (xMax <= xMin) xMax = xMin + 1e-6;

    // Determine Y domain over visible X window (accounting for stacking!)
    if (yType !== 'category') {
      const stackSums = new Map();
      for (const s of seriesArr) {
        if (!s || this._legendSelected[s.name] === false || s.type === 'heatmap') continue;
        const data = Array.isArray(s.data) ? s.data : [];
        const step = data.length > 4000 ? Math.max(1, Math.floor(data.length / 2000)) : 1;
        for (let i = 0; i < data.length; i += step) {
          const raw = data[i];
          const v = raw && typeof raw === 'object' && !Array.isArray(raw) && 'value' in raw ? raw.value : raw;
          const vx = Array.isArray(v) ? v[0] : i;
          const vy = Array.isArray(v) ? v[1] : v;
          if (xType !== 'category' && (vx < xMin || vx > xMax)) continue;
          if (vy == null || !Number.isFinite(vy)) continue;
          if (s.stack) {
            const key = s.stack + ':' + i;
            const next = (stackSums.get(key) || 0) + vy;
            stackSums.set(key, next);
            if (next > yMax) yMax = next;
            if (Math.min(0, next) < yMin) yMin = Math.min(0, next);
          } else {
            if (vy < yMin) yMin = vy;
            if (vy > yMax) yMax = vy;
          }
        }
      }
      if (seriesArr.some(s => s && (s.type === 'bar' || s.areaStyle))) {
        if (yMin > 0) yMin = 0;
        if (yMax < 0) yMax = 0;
      }
      if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) { yMin = 0; yMax = 1; }
      if (yMin === yMax) { yMin -= 1; yMax += 1; }
      else if (showAxes) {
        const pad = (yMax - yMin) * 0.06;
        if (!(yMin === 0 && seriesArr.some(s => s && (s.type === 'bar' || s.areaStyle)))) yMin -= pad;
        yMax += pad;
      }
      if (typeof yAxis.min === 'number' && Number.isFinite(yAxis.min)) yMin = yAxis.min;
      if (typeof yAxis.max === 'number' && Number.isFinite(yAxis.max)) yMax = yAxis.max;
    }

    this._layout = { left, right, top, bottom, plotW, plotH, xMin, xMax, fullXMin, fullXMax, yMin, yMax, xType, yType, categories, yCategories, showAxes };
    return this._layout;
  }

  _render() {
    if (this._disposed) return;
    const L = this._computeLayout();
    if (this._renderer === 'svg') this._renderSvg(L);
    else this._renderCanvas(L);
  }

  _getDecalCanvasPattern(ctx, color, decal) {
    if (!decal) return withAlpha(color, 0.24);
    const key = color + '|' + JSON.stringify(decal);
    if (this._patternCache.has(key)) return this._patternCache.get(key);
    const tile = this._doc.createElement('canvas');
    tile.width = 8;
    tile.height = 8;
    const pctx = tile.getContext('2d');
    if (!pctx) return color;
    pctx.fillStyle = withAlpha(color, 0.24);
    pctx.fillRect(0, 0, 8, 8);
    pctx.strokeStyle = color;
    pctx.fillStyle = color;
    pctx.lineWidth = 1.25;
    const sym = decal.symbol || 'rect';
    if (decal.rotation) {
      pctx.beginPath();
      pctx.moveTo(0, 8);
      pctx.lineTo(8, 0);
      pctx.stroke();
    } else if (sym === 'circle') {
      pctx.beginPath();
      pctx.arc(4, 4, 1.5, 0, Math.PI * 2);
      pctx.fill();
    } else if (decal.dashArrayY) {
      pctx.beginPath();
      pctx.moveTo(0, 4);
      pctx.lineTo(8, 4);
      pctx.stroke();
    } else {
      pctx.beginPath();
      pctx.moveTo(4, 0);
      pctx.lineTo(4, 8);
      pctx.stroke();
    }
    const pat = ctx.createPattern(tile, 'repeat') || color;
    this._patternCache.set(key, pat);
    return pat;
  }

  _drawCanvasSymbol(ctx, sym, cx, cy, r, color, bg) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = bg || color;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    if (sym === 'rect' || sym === 'roundRect') {
      ctx.rect(cx - r, cy - r, r * 2, r * 2);
    } else if (sym === 'diamond') {
      ctx.moveTo(cx, cy - r * 1.2);
      ctx.lineTo(cx + r * 1.2, cy);
      ctx.lineTo(cx, cy + r * 1.2);
      ctx.lineTo(cx - r * 1.2, cy);
      ctx.closePath();
    } else if (sym === 'triangle') {
      ctx.moveTo(cx, cy - r * 1.2);
      ctx.lineTo(cx + r * 1.15, cy + r);
      ctx.lineTo(cx - r * 1.15, cy + r);
      ctx.closePath();
    } else {
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderCanvas(L) {
    const canvas = this._canvas;
    if (!canvas) return;
    const dpr = this._dpr;
    const targetW = Math.round(this._width * dpr);
    const targetH = Math.round(this._height * dpr);
    if (canvas.width !== targetW) canvas.width = targetW;
    if (canvas.height !== targetH) canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this._width, this._height);

    const opt = this._option || {};
    if (opt.backgroundColor && opt.backgroundColor !== 'transparent') {
      ctx.fillStyle = opt.backgroundColor;
      ctx.fillRect(0, 0, this._width, this._height);
    }

    const xAxis = (Array.isArray(opt.xAxis) ? opt.xAxis[0] : opt.xAxis) || {};
    const yAxis = (Array.isArray(opt.yAxis) ? opt.yAxis[0] : opt.yAxis) || {};
    const axisStroke = xAxis.axisLine?.lineStyle?.color || '#8b9095';
    const labelColor = xAxis.axisLabel?.color || '#1f2328';
    const splitColor = yAxis.splitLine?.lineStyle?.color || axisStroke;
    const splitOpacity = yAxis.splitLine?.lineStyle?.opacity ?? 0.35;
    const fontMono = xAxis.axisLabel?.fontFamily || 'monospace';
    const fontSize = xAxis.axisLabel?.fontSize || 11;

    // Gridlines & axes
    if (L.showAxes) {
      ctx.font = fontSize + 'px ' + fontMono;
      ctx.lineWidth = 1;

      if (L.yType !== 'category') {
        const yTicks = 4;
        for (let t = 0; t <= yTicks; t++) {
          const frac = t / yTicks;
          const py = Math.round(L.top + L.plotH - frac * L.plotH) + 0.5;
          const val = L.yMin + frac * (L.yMax - L.yMin);
          ctx.save();
          ctx.strokeStyle = withAlpha(splitColor, splitOpacity);
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(L.left, py);
          ctx.lineTo(L.left + L.plotW, py);
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = labelColor;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText(formatTick(val), L.left - 6, py);
        }
      } else {
        for (let r = 0; r < L.yCategories.length; r++) {
          const [, py] = this.convertToPixel('grid', [0, r]);
          ctx.fillStyle = labelColor;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(L.yCategories[r]), L.left - 6, py);
        }
      }

      if (L.xType === 'category') {
        const step = Math.max(1, Math.ceil(L.categories.length / Math.max(2, Math.floor(L.plotW / 72))));
        for (let c = 0; c < L.categories.length; c += step) {
          const [px] = this.convertToPixel('grid', [c, 0]);
          ctx.fillStyle = labelColor;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(String(L.categories[c]), px, L.top + L.plotH + 5);
        }
      } else {
        const xTicks = Math.max(2, Math.min(6, Math.floor(L.plotW / 95)));
        for (let t = 0; t <= xTicks; t++) {
          const frac = t / xTicks;
          const px = Math.round(L.left + frac * L.plotW) + 0.5;
          const val = L.xMin + frac * (L.xMax - L.xMin);
          ctx.fillStyle = labelColor;
          ctx.textAlign = t === 0 ? 'left' : t === xTicks ? 'right' : 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(formatTick(val), px, L.top + L.plotH + 5);
        }
      }

      ctx.strokeStyle = axisStroke;
      ctx.beginPath();
      ctx.moveTo(L.left + 0.5, L.top);
      ctx.lineTo(L.left + 0.5, L.top + L.plotH + 0.5);
      ctx.lineTo(L.left + L.plotW, L.top + L.plotH + 0.5);
      ctx.stroke();
    }

    // Clip to plot region
    ctx.save();
    ctx.beginPath();
    ctx.rect(L.left, L.top, L.plotW, L.plotH);
    ctx.clip();

    const seriesArr = Array.isArray(opt.series) ? opt.series : [];
    const barSeries = seriesArr.filter(s => s && s.type === 'bar' && this._legendSelected[s.name] !== false);
    const barGroups = barSeries.some(s => s.stack) ? 1 : Math.max(1, barSeries.length);
    let barGroupCursor = 0;
    const stackAccum = new Map();
    const symbolQueue = [];

    for (let sIdx = 0; sIdx < seriesArr.length; sIdx++) {
      const s = seriesArr[sIdx];
      if (!s || this._legendSelected[s.name] === false) continue;
      const color = s.lineStyle?.color || s.itemStyle?.color || '#0969da';
      const data = Array.isArray(s.data) ? s.data : [];
      if (data.length === 0) continue;

      if (s.type === 'heatmap') {
        const vm = (Array.isArray(opt.visualMap) ? opt.visualMap[0] : opt.visualMap) || {};
        const vMin = typeof vm.min === 'number' ? vm.min : 0;
        const vMax = typeof vm.max === 'number' ? vm.max : 100;
        const stops = vm.inRange?.color || ['#dbeafe', '#0969da', '#0a3069'];
        const cellW = L.plotW / Math.max(1, L.categories.length);
        const cellH = L.plotH / Math.max(1, L.yCategories.length);
        for (let i = 0; i < data.length; i++) {
          const raw = data[i];
          const v = raw?.value ?? raw;
          if (!Array.isArray(v) || v[2] == null) continue;
          const col = v[0], row = v[1], val = v[2];
          const norm = vMax === vMin ? 0.5 : (val - vMin) / (vMax - vMin);
          const fill = lerpColorStops(stops, norm);
          const x = L.left + col * cellW;
          const y = L.top + L.plotH - (row + 1) * cellH;
          ctx.fillStyle = fill;
          ctx.fillRect(x + 0.5, y + 0.5, Math.max(1, cellW - 1), Math.max(1, cellH - 1));
          ctx.strokeStyle = s.itemStyle?.borderColor || axisStroke;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, Math.max(1, cellW - 1), Math.max(1, cellH - 1));
          if (s.label?.show && cellW >= 28 && cellH >= 16) {
            const [r, g, b] = parseHexOrRgb(fill);
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            ctx.fillStyle = lum > 0.54 ? '#1f2328' : '#ffffff';
            ctx.font = Math.max(10, fontSize - 1) + 'px ' + fontMono;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(formatTick(val), x + cellW / 2, y + cellH / 2);
          }
        }
        continue;
      }

      if (s.type === 'bar') {
        const count = Math.max(1, L.xType === 'category' ? L.categories.length : data.length);
        const slotW = L.plotW / count;
        const groupBand = slotW * 0.72;
        const barW = Math.min(s.barMaxWidth || 36, Math.max(2, groupBand / barGroups - (barGroups > 1 ? 2 : 0)));
        const gIdx = s.stack ? 0 : barGroupCursor++;
        const [, zeroPy] = this.convertToPixel('grid', [0, Math.max(0, L.yMin)]);
        const fillStyle = s.itemStyle?.decal ? this._getDecalCanvasPattern(ctx, color, s.itemStyle.decal) : withAlpha(color, 0.82);

        for (let i = 0; i < data.length; i++) {
          const raw = data[i];
          const v = raw && typeof raw === 'object' && !Array.isArray(raw) && 'value' in raw ? raw.value : raw;
          const vy = Array.isArray(v) ? v[1] : v;
          if (vy == null || !Number.isFinite(vy)) continue;
          const baseVal = s.stack ? (stackAccum.get(s.stack + ':' + i) || 0) : 0;
          const topVal = baseVal + vy;
          if (s.stack) stackAccum.set(s.stack + ':' + i, topVal);
          const [cx, topPy] = this.convertToPixel('grid', [i, topVal]);
          const [, botPy] = s.stack ? this.convertToPixel('grid', [i, baseVal]) : [cx, zeroPy];
          const x = cx - groupBand / 2 + gIdx * (barW + (barGroups > 1 ? 2 : 0));
          const y = Math.min(topPy, botPy);
          const h = Math.max(1.5, Math.abs(botPy - topPy));
          ctx.fillStyle = fillStyle;
          ctx.fillRect(x, y, barW, h);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.25;
          ctx.strokeRect(x, y, barW, h);
        }
        continue;
      }

      if (s.type === 'scatter') {
        const sym = s.symbol || 'circle';
        const r = Math.max(2.5, (typeof s.symbolSize === 'number' ? s.symbolSize : 7) / 2);
        for (let i = 0; i < data.length; i++) {
          const raw = data[i];
          const v = raw?.value ?? raw;
          if (!Array.isArray(v) || v[1] == null || !Number.isFinite(v[1])) continue;
          if (v[0] < L.xMin || v[0] > L.xMax) continue;
          const [px, py] = this.convertToPixel('grid', v);
          this._drawCanvasSymbol(ctx, sym, px, py, r, color, withAlpha(color, 0.35));
        }
        continue;
      }

      // Line / Area (with binary-search slice + LTTB when sampling === 'lttb'!)
      let pairs = [];
      let startIdx = 0, endIdx = data.length - 1;
      if (L.xType !== 'category' && data.length > 64) {
        let lo = 0, hi = data.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >>> 1;
          const mx = Array.isArray(data[mid]) ? data[mid][0] : (data[mid]?.value?.[0] ?? mid);
          if (mx < L.xMin) lo = mid + 1;
          else hi = mid;
        }
        startIdx = Math.max(0, lo - 1);
        lo = startIdx; hi = data.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >>> 1;
          const mx = Array.isArray(data[mid]) ? data[mid][0] : (data[mid]?.value?.[0] ?? mid);
          if (mx <= L.xMax) lo = mid + 1;
          else hi = mid;
        }
        endIdx = Math.min(data.length - 1, lo + 1);
      }

      const defaultBase = Math.max(0, L.yMin);
      const targetThreshold = s.sampling === 'lttb' ? Math.max(600, Math.floor(L.plotW * 1.6)) : Infinity;
      if (!s.stack && Number.isFinite(targetThreshold)) {
        pairs = sampleSeriesDirect(data, startIdx, endIdx, targetThreshold, defaultBase);
      } else {
        for (let i = startIdx; i <= endIdx; i++) {
          const [vx, vy] = extractDataXY(data[i], i);
          if (vy == null || !Number.isFinite(vy)) {
            pairs.push([vx, null, 0]);
          } else if (s.stack) {
            const base = stackAccum.get(s.stack + ':' + i) || 0;
            const top = base + vy;
            stackAccum.set(s.stack + ':' + i, top);
            pairs.push([vx, top, base]);
          } else {
            pairs.push([vx, vy, defaultBase]);
          }
        }
        if (s.sampling === 'lttb' && pairs.length > Math.max(600, L.plotW * 2)) {
          pairs = lttbPairs(pairs, Math.max(600, Math.floor(L.plotW * 1.6)));
        }
      }

      const connectNulls = Boolean(s.connectNulls);
      // Area fill first if areaStyle
      if (s.areaStyle) {
        const fill = s.itemStyle?.decal
          ? this._getDecalCanvasPattern(ctx, color, s.itemStyle.decal)
          : withAlpha(color, s.areaStyle.opacity ?? 0.22);
        let seg = [];
        const flushArea = () => {
          if (seg.length < 2) { seg = []; return; }
          ctx.save();
          ctx.fillStyle = fill;
          ctx.beginPath();
          for (let k = 0; k < seg.length; k++) {
            const [px, py] = this.convertToPixel('grid', [seg[k][0], seg[k][1]]);
            if (k === 0) ctx.moveTo(px, py);
            else if (s.step) {
              const [prevPx] = this.convertToPixel('grid', [seg[k - 1][0], seg[k - 1][1]]);
              ctx.lineTo(px, this.convertToPixel('grid', [prevPx, seg[k - 1][1]])[1]);
              ctx.lineTo(px, py);
            } else ctx.lineTo(px, py);
          }
          for (let k = seg.length - 1; k >= 0; k--) {
            const [px, basePy] = this.convertToPixel('grid', [seg[k][0], seg[k][2] ?? 0]);
            ctx.lineTo(px, basePy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          seg = [];
        };
        for (let k = 0; k < pairs.length; k++) {
          if (pairs[k][1] == null) {
            if (!connectNulls) flushArea();
          } else {
            seg.push(pairs[k]);
          }
        }
        flushArea();
      }

      // Stroke line
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = s.lineStyle?.width ?? 2;
      const dashType = s.lineStyle?.type;
      if (Array.isArray(dashType)) ctx.setLineDash(dashType);
      else if (dashType === 'dashed') ctx.setLineDash([6, 4]);
      else if (dashType === 'dotted') ctx.setLineDash([2, 3]);
      ctx.beginPath();
      let penDown = false;
      let prevPy = 0;
      for (let k = 0; k < pairs.length; k++) {
        const [vx, vy] = pairs[k];
        if (vy == null) {
          if (!connectNulls) penDown = false;
          continue;
        }
        const [px, py] = this.convertToPixel('grid', [vx, vy]);
        if (!penDown) {
          ctx.moveTo(px, py);
          penDown = true;
        } else if (s.step) {
          ctx.lineTo(px, prevPy);
          ctx.lineTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
        prevPy = py;
      }
      ctx.stroke();
      ctx.restore();

      // F-1c: an isolated valid sample (null/gap on both sides, value 0 and the leading/terminal sample
      // included) always gets an explicit marker, even with showSymbol=false or more than 300 points,
      // exactly as the SVG renderer does. Markers are queued and painted after the plot clip is released
      // so a marker on the plot edge is not cut in half.
      const showAllSymbols = Boolean(s.showSymbol) && pairs.length <= 300;
      let validCount = 0;
      for (let k = 0; k < pairs.length; k++) if (pairs[k][1] != null) validCount++;
      if (validCount > 0) {
        const sym = s.symbol || 'circle';
        const r = Math.max(2.5, (s.symbolSize || 6) / 2);
        for (let k = 0; k < pairs.length; k++) {
          if (pairs[k][1] == null) continue;
          const hasLeft = k > 0 && pairs[k - 1][1] != null;
          const hasRight = k + 1 < pairs.length && pairs[k + 1][1] != null;
          const isIsolated = connectNulls ? validCount === 1 : !hasLeft && !hasRight;
          if (!showAllSymbols && !isIsolated) continue;
          const [px, py] = this.convertToPixel('grid', [pairs[k][0], pairs[k][1]]);
          symbolQueue.push({ sym, px, py, r, color, bg: opt.backgroundColor || '#ffffff', seriesIndex: sIdx, isolated: isIsolated });
        }
      }
    }

    // Brush overlay
    for (const area of this._brushAreas) {
      if (!area?.coordRange) continue;
      const bColor = opt.brush?.brushStyle?.borderColor || '#0969da';
      ctx.save();
      ctx.fillStyle = withAlpha(bColor, 0.16);
      ctx.strokeStyle = bColor;
      ctx.lineWidth = 1.5;
      if (area.brushType === 'rect' && Array.isArray(area.coordRange[0])) {
        const [x0, y0] = this.convertToPixel('grid', [area.coordRange[0][0], area.coordRange[1][1]]);
        const [x1, y1] = this.convertToPixel('grid', [area.coordRange[0][1], area.coordRange[1][0]]);
        ctx.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
        ctx.strokeRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
      } else {
        const [x0] = this.convertToPixel('grid', [area.coordRange[0], L.yMin]);
        const [x1] = this.convertToPixel('grid', [area.coordRange[1], L.yMin]);
        ctx.fillRect(Math.min(x0, x1), L.top, Math.abs(x1 - x0), L.plotH);
        ctx.strokeRect(Math.min(x0, x1), L.top, Math.abs(x1 - x0), L.plotH);
      }
      ctx.restore();
    }

    ctx.restore(); // end clip

    const symPad = 5;
    ctx.save();
    ctx.beginPath();
    ctx.rect(Math.max(0, L.left - symPad), Math.max(0, L.top - symPad), L.plotW + symPad * 2, L.plotH + symPad * 2);
    ctx.clip();
    for (const m of symbolQueue) this._drawCanvasSymbol(ctx, m.sym, m.px, m.py, m.r, m.color, m.bg);
    ctx.restore();
    this._canvasMarkers = symbolQueue.map(m => ({ seriesIndex: m.seriesIndex, x: m.px, y: m.py, radius: m.r, isolated: m.isolated }));
    canvas.setAttribute('data-gui3-markers', String(symbolQueue.length));
    canvas.setAttribute('data-gui3-isolated-markers', String(symbolQueue.filter(m => m.isolated).length));

    ctx.restore(); // end dpr
    this._renderHoverCanvas(L);
  }

  _renderHoverCanvas(L) {
    const hc = this._hoverCanvas;
    if (!hc || !L) return;
    const dpr = this._dpr;
    const targetW = Math.round(this._width * dpr);
    const targetH = Math.round(this._height * dpr);
    if (hc.width !== targetW) hc.width = targetW;
    if (hc.height !== targetH) hc.height = targetH;
    const ctx = hc.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this._width, this._height);
    const opt = this._option || {};
    if (this._hoverCoord && opt.tooltip?.show !== false) {
      const crossColor = opt.tooltip?.axisPointer?.lineStyle?.color || '#0969da';
      ctx.strokeStyle = crossColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(Math.round(this._hoverCoord.px) + 0.5, L.top);
      ctx.lineTo(Math.round(this._hoverCoord.px) + 0.5, L.top + L.plotH);
      ctx.moveTo(L.left, Math.round(this._hoverCoord.py) + 0.5);
      ctx.lineTo(L.left + L.plotW, Math.round(this._hoverCoord.py) + 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawSvgSymbol(sym, px, py, r, color, bg, extraAttrs = '') {
    const pxs = px.toFixed(1);
    const pys = py.toFixed(1);
    const rs = Number(r.toFixed(2));
    const fill = bg && bg !== 'transparent' && bg !== 'none' ? bg : color;
    if (sym === 'rect') {
      return '<rect transform="translate(' + pxs + ' ' + pys + ')" x="' + (-rs) + '" y="' + (-rs) + '" width="' + (rs * 2) + '" height="' + (rs * 2) + '" fill="' + fill + '" stroke="' + color + '" stroke-width="1.75"' + extraAttrs + '/>';
    }
    if (sym === 'roundRect') {
      const rx = Number((rs * 0.45).toFixed(2));
      return '<rect transform="translate(' + pxs + ' ' + pys + ')" x="' + (-rs) + '" y="' + (-rs) + '" width="' + (rs * 2) + '" height="' + (rs * 2) + '" rx="' + rx + '" fill="' + fill + '" stroke="' + color + '" stroke-width="1.75"' + extraAttrs + '/>';
    }
    if (sym === 'diamond') {
      const d = Number((rs * 1.2).toFixed(2));
      return '<path transform="translate(' + pxs + ' ' + pys + ')" d="M0 ' + (-d) + 'L' + d + ' 0L0 ' + d + 'L' + (-d) + ' 0Z" fill="' + fill + '" stroke="' + color + '" stroke-width="1.75"' + extraAttrs + '/>';
    }
    if (sym === 'triangle') {
      const top = Number((rs * 1.2).toFixed(2));
      const dx = Number((rs * 1.15).toFixed(2));
      return '<path transform="translate(' + pxs + ' ' + pys + ')" d="M0 ' + (-top) + 'L' + dx + ' ' + rs + 'L' + (-dx) + ' ' + rs + 'Z" fill="' + fill + '" stroke="' + color + '" stroke-width="1.75"' + extraAttrs + '/>';
    }
    return '<circle cx="' + pxs + '" cy="' + pys + '" r="' + rs + '" fill="' + fill + '" stroke="' + color + '" stroke-width="1.75"' + extraAttrs + '/>';
  }

  _renderSvg(L) {
    const svg = this._svg;
    if (!svg) return;
    svg.setAttribute('viewBox', '0 0 ' + this._width + ' ' + this._height);
    svg.setAttribute('width', String(this._width));
    svg.setAttribute('height', String(this._height));

    const opt = this._option || {};
    const xAxis = (Array.isArray(opt.xAxis) ? opt.xAxis[0] : opt.xAxis) || {};
    const yAxis = (Array.isArray(opt.yAxis) ? opt.yAxis[0] : opt.yAxis) || {};
    const axisStroke = xAxis.axisLine?.lineStyle?.color || '#8b9095';
    const labelColor = xAxis.axisLabel?.color || '#1f2328';
    const splitColor = yAxis.splitLine?.lineStyle?.color || axisStroke;
    const splitOpacity = yAxis.splitLine?.lineStyle?.opacity ?? 0.35;
    const fontMono = (xAxis.axisLabel?.fontFamily || 'monospace').replace(/"/g, "'");
    const fontSize = xAxis.axisLabel?.fontSize || 11;

    const parts = [];
    const symPad = 5;
    const defs = [
      '<clipPath id="' + this._id + '_clip"><rect x="' + L.left + '" y="' + L.top + '" width="' + L.plotW + '" height="' + L.plotH + '"/></clipPath>',
      '<clipPath id="' + this._id + '_sym_clip"><rect x="' + Math.max(0, L.left - symPad) + '" y="' + Math.max(0, L.top - symPad) + '" width="' + (L.plotW + symPad * 2) + '" height="' + (L.plotH + symPad * 2) + '"/></clipPath>',
    ];

    if (L.showAxes) {
      if (L.yType !== 'category') {
        for (let t = 0; t <= 4; t++) {
          const frac = t / 4;
          const py = (L.top + L.plotH - frac * L.plotH).toFixed(1);
          const val = L.yMin + frac * (L.yMax - L.yMin);
          parts.push('<line x1="' + L.left + '" y1="' + py + '" x2="' + (L.left + L.plotW) + '" y2="' + py + '" stroke="' + splitColor + '" stroke-opacity="' + splitOpacity + '" stroke-dasharray="3 3"/>');
          parts.push('<text x="' + (L.left - 6) + '" y="' + py + '" fill="' + labelColor + '" font-family="' + fontMono + '" font-size="' + fontSize + '" text-anchor="end" dominant-baseline="middle">' + formatTick(val) + '</text>');
        }
      } else {
        for (let r = 0; r < L.yCategories.length; r++) {
          const [, py] = this.convertToPixel('grid', [0, r]);
          parts.push('<text x="' + (L.left - 6) + '" y="' + py.toFixed(1) + '" fill="' + labelColor + '" font-family="' + fontMono + '" font-size="' + fontSize + '" text-anchor="end" dominant-baseline="middle">' + String(L.yCategories[r]) + '</text>');
        }
      }
      if (L.xType === 'category') {
        const step = Math.max(1, Math.ceil(L.categories.length / Math.max(2, Math.floor(L.plotW / 72))));
        for (let c = 0; c < L.categories.length; c += step) {
          const [px] = this.convertToPixel('grid', [c, 0]);
          parts.push('<text x="' + px.toFixed(1) + '" y="' + (L.top + L.plotH + 14) + '" fill="' + labelColor + '" font-family="' + fontMono + '" font-size="' + fontSize + '" text-anchor="middle">' + String(L.categories[c]) + '</text>');
        }
      } else {
        const xTicks = Math.max(2, Math.min(6, Math.floor(L.plotW / 95)));
        for (let t = 0; t <= xTicks; t++) {
          const frac = t / xTicks;
          const px = (L.left + frac * L.plotW).toFixed(1);
          const val = L.xMin + frac * (L.xMax - L.xMin);
          const anchor = t === 0 ? 'start' : t === xTicks ? 'end' : 'middle';
          parts.push('<text x="' + px + '" y="' + (L.top + L.plotH + 14) + '" fill="' + labelColor + '" font-family="' + fontMono + '" font-size="' + fontSize + '" text-anchor="' + anchor + '">' + formatTick(val) + '</text>');
        }
      }
      parts.push('<path d="M' + L.left + ' ' + L.top + 'V' + (L.top + L.plotH) + 'H' + (L.left + L.plotW) + '" fill="none" stroke="' + axisStroke + '" stroke-width="1"/>');
    }

    const plotParts = [];
    const symbolParts = [];
    const seriesArr = Array.isArray(opt.series) ? opt.series : [];
    const barSeries = seriesArr.filter(s => s && s.type === 'bar' && this._legendSelected[s.name] !== false);
    const barGroups = barSeries.some(s => s.stack) ? 1 : Math.max(1, barSeries.length);
    let barGroupCursor = 0;
    const stackAccum = new Map();

    for (let sIdx = 0; sIdx < seriesArr.length; sIdx++) {
      const s = seriesArr[sIdx];
      if (!s || this._legendSelected[s.name] === false) continue;
      const color = s.lineStyle?.color || s.itemStyle?.color || '#0969da';
      const data = Array.isArray(s.data) ? s.data : [];
      if (data.length === 0) continue;

      const patId = this._id + '_pat_' + sIdx;
      if (s.itemStyle?.decal) {
        defs.push(
          '<pattern id="' + patId + '" width="8" height="8" patternUnits="userSpaceOnUse">' +
          '<rect width="8" height="8" fill="' + color + '" fill-opacity="0.22"/>' +
          '<path d="M0 8L8 0" stroke="' + color + '" stroke-width="1.25"/>' +
          '</pattern>'
        );
      }

      if (s.type === 'heatmap') {
        const vm = (Array.isArray(opt.visualMap) ? opt.visualMap[0] : opt.visualMap) || {};
        const vMin = typeof vm.min === 'number' ? vm.min : 0;
        const vMax = typeof vm.max === 'number' ? vm.max : 100;
        const stops = vm.inRange?.color || ['#dbeafe', '#0969da', '#0a3069'];
        const cellW = L.plotW / Math.max(1, L.categories.length);
        const cellH = L.plotH / Math.max(1, L.yCategories.length);
        for (let i = 0; i < data.length; i++) {
          const v = data[i]?.value ?? data[i];
          if (!Array.isArray(v) || v[2] == null) continue;
          const norm = vMax === vMin ? 0.5 : (v[2] - vMin) / (vMax - vMin);
          const fill = lerpColorStops(stops, norm);
          const x = (L.left + v[0] * cellW).toFixed(1);
          const y = (L.top + L.plotH - (v[1] + 1) * cellH).toFixed(1);
          plotParts.push('<rect x="' + x + '" y="' + y + '" width="' + Math.max(1, cellW - 1).toFixed(1) + '" height="' + Math.max(1, cellH - 1).toFixed(1) + '" fill="' + fill + '" stroke="' + (s.itemStyle?.borderColor || axisStroke) + '" stroke-width="1"/>');
        }
        continue;
      }

      if (s.type === 'bar') {
        const count = Math.max(1, L.xType === 'category' ? L.categories.length : data.length);
        const slotW = L.plotW / count;
        const groupBand = slotW * 0.72;
        const barW = Math.min(s.barMaxWidth || 36, Math.max(2, groupBand / barGroups - (barGroups > 1 ? 2 : 0)));
        const gIdx = s.stack ? 0 : barGroupCursor++;
        const [, zeroPy] = this.convertToPixel('grid', [0, Math.max(0, L.yMin)]);
        const fillAttr = s.itemStyle?.decal ? 'url(#' + patId + ')' : withAlpha(color, 0.82);
        for (let i = 0; i < data.length; i++) {
          const raw = data[i];
          const v = raw && typeof raw === 'object' && !Array.isArray(raw) && 'value' in raw ? raw.value : raw;
          const vy = Array.isArray(v) ? v[1] : v;
          if (vy == null || !Number.isFinite(vy)) continue;
          const baseVal = s.stack ? (stackAccum.get(s.stack + ':' + i) || 0) : 0;
          const topVal = baseVal + vy;
          if (s.stack) stackAccum.set(s.stack + ':' + i, topVal);
          const [cx, topPy] = this.convertToPixel('grid', [i, topVal]);
          const [, botPy] = s.stack ? this.convertToPixel('grid', [i, baseVal]) : [cx, zeroPy];
          const x = (cx - groupBand / 2 + gIdx * (barW + (barGroups > 1 ? 2 : 0))).toFixed(1);
          const y = Math.min(topPy, botPy).toFixed(1);
          const h = Math.max(1.5, Math.abs(botPy - topPy)).toFixed(1);
          plotParts.push('<rect x="' + x + '" y="' + y + '" width="' + barW.toFixed(1) + '" height="' + h + '" fill="' + fillAttr + '" stroke="' + color + '" stroke-width="1.25"/>');
        }
        continue;
      }

      if (s.type === 'scatter') {
        const r = Math.max(2.5, (typeof s.symbolSize === 'number' ? s.symbolSize : 7) / 2);
        for (let i = 0; i < data.length; i++) {
          const v = data[i]?.value ?? data[i];
          if (!Array.isArray(v) || v[1] == null || !Number.isFinite(v[1]) || v[0] < L.xMin || v[0] > L.xMax) continue;
          const [px, py] = this.convertToPixel('grid', v);
          plotParts.push('<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + r + '" fill="' + withAlpha(color, 0.38) + '" stroke="' + color + '" stroke-width="1.5"/>');
        }
        continue;
      }

      // Line / Area in SVG (LTTB capped for DOM responsiveness; preserves isolated samples & IDs)
      let pairs = [];
      for (let i = 0; i < data.length; i++) {
        const raw = data[i];
        const isObj = raw && typeof raw === 'object' && !Array.isArray(raw);
        const v = isObj && 'value' in raw ? raw.value : raw;
        const pointId = isObj ? (raw.pointId ?? raw.id ?? i) : i;
        const vx = Array.isArray(v) ? v[0] : i;
        const vy = Array.isArray(v) ? v[1] : v;
        if (L.xType !== 'category' && (vx < L.xMin || vx > L.xMax)) continue;
        if (vy == null || !Number.isFinite(vy)) pairs.push([vx, null, 0, i, pointId]);
        else if (s.stack) {
          const base = stackAccum.get(s.stack + ':' + i) || 0;
          const top = base + vy;
          stackAccum.set(s.stack + ':' + i, top);
          pairs.push([vx, top, base, i, pointId]);
        } else pairs.push([vx, vy, Math.max(0, L.yMin), i, pointId]);
      }
      if (pairs.length > Math.max(450, L.plotW * 1.5)) {
        pairs = lttbPairs(pairs, Math.max(450, Math.floor(L.plotW * 1.25)));
      }
      const dashVal = Array.isArray(s.lineStyle?.type)
        ? s.lineStyle.type.join(' ')
        : s.lineStyle?.type === 'dashed'
          ? '6 4'
          : s.lineStyle?.type === 'dotted'
            ? '2 3'
            : '';
      const dashAttr = dashVal ? ' stroke-dasharray="' + dashVal + '"' : '';
      let d = '';
      let pen = false;
      let prevPy = 0;
      let validCount = 0;
      for (let k = 0; k < pairs.length; k++) {
        if (pairs[k][1] == null) { if (!s.connectNulls) pen = false; continue; }
        validCount++;
        const [px, py] = this.convertToPixel('grid', [pairs[k][0], pairs[k][1]]);
        if (!pen) {
          d += 'M' + px.toFixed(1) + ' ' + py.toFixed(1);
          pen = true;
        } else if (s.step) {
          d += 'L' + px.toFixed(1) + ' ' + prevPy.toFixed(1) + 'L' + px.toFixed(1) + ' ' + py.toFixed(1);
        } else {
          d += 'L' + px.toFixed(1) + ' ' + py.toFixed(1);
        }
        prevPy = py;
      }
      if (s.areaStyle && pairs.length >= 2) {
        const fillAttr = s.itemStyle?.decal ? 'url(#' + patId + ')' : withAlpha(color, s.areaStyle.opacity ?? 0.22);
        let seg = [];
        const flushSvgArea = () => {
          if (seg.length < 2) { seg = []; return; }
          let ad = '';
          let prevAreaPy = 0;
          for (let k = 0; k < seg.length; k++) {
            const [px, py] = this.convertToPixel('grid', [seg[k][0], seg[k][1]]);
            if (k === 0) ad += 'M' + px.toFixed(1) + ' ' + py.toFixed(1);
            else if (s.step) ad += 'L' + px.toFixed(1) + ' ' + prevAreaPy.toFixed(1) + 'L' + px.toFixed(1) + ' ' + py.toFixed(1);
            else ad += 'L' + px.toFixed(1) + ' ' + py.toFixed(1);
            prevAreaPy = py;
          }
          for (let k = seg.length - 1; k >= 0; k--) {
            const [px, by] = this.convertToPixel('grid', [seg[k][0], seg[k][2] ?? 0]);
            ad += 'L' + px.toFixed(1) + ' ' + by.toFixed(1);
          }
          ad += 'Z';
          plotParts.push('<path d="' + ad + '" fill="' + fillAttr + '"/>');
          seg = [];
        };
        for (let k = 0; k < pairs.length; k++) {
          if (pairs[k][1] == null) {
            if (!s.connectNulls) flushSvgArea();
          } else {
            seg.push(pairs[k]);
          }
        }
        flushSvgArea();
      }
      if (d) {
        plotParts.push('<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + (s.lineStyle?.width ?? 2) + '"' + dashAttr + '/>');
      }
      if (validCount > 0) {
        const showAllSymbols = Boolean(s.showSymbol) && pairs.length <= 300;
        const sym = s.symbol || 'circle';
        const r = Math.max(2.5, (typeof s.symbolSize === 'number' ? s.symbolSize : 6) / 2);
        const markerBg = opt.backgroundColor && opt.backgroundColor !== 'transparent' && opt.backgroundColor !== 'none'
          ? opt.backgroundColor
          : color;
        const escAttr = (val) => String(val).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const seriesIdAttr = escAttr(s.id ?? sIdx);
        for (let k = 0; k < pairs.length; k++) {
          if (pairs[k][1] == null) continue;
          const hasLeft = k > 0 && pairs[k - 1][1] != null;
          const hasRight = k + 1 < pairs.length && pairs[k + 1][1] != null;
          const isIsolated = s.connectNulls ? validCount === 1 : (!hasLeft && !hasRight);
          if (!showAllSymbols && !isIsolated) continue;
          const [px, py] = this.convertToPixel('grid', [pairs[k][0], pairs[k][1]]);
          const metaAttrs =
            ' data-series-index="' + sIdx + '"' +
            ' data-series-id="' + seriesIdAttr + '"' +
            ' data-data-index="' + pairs[k][3] + '"' +
            ' data-point-id="' + escAttr(pairs[k][4]) + '"' +
            ' data-isolated="' + (isIsolated ? 'true' : 'false') + '"';
          symbolParts.push(this._drawSvgSymbol(sym, px, py, r, color, markerBg, metaAttrs));
        }
      }
    }

    // Brush in SVG
    for (const area of this._brushAreas) {
      if (!area?.coordRange) continue;
      const bColor = opt.brush?.brushStyle?.borderColor || '#0969da';
      const [x0] = this.convertToPixel('grid', [Array.isArray(area.coordRange[0]) ? area.coordRange[0][0] : area.coordRange[0], L.yMin]);
      const [x1] = this.convertToPixel('grid', [Array.isArray(area.coordRange[0]) ? area.coordRange[0][1] : area.coordRange[1], L.yMin]);
      plotParts.push('<rect x="' + Math.min(x0, x1).toFixed(1) + '" y="' + L.top + '" width="' + Math.abs(x1 - x0).toFixed(1) + '" height="' + L.plotH + '" fill="' + bColor + '" fill-opacity="0.16" stroke="' + bColor + '" stroke-width="1.5"/>');
    }

    if (this._hoverCoord && opt.tooltip?.show !== false) {
      const crossColor = opt.tooltip?.axisPointer?.lineStyle?.color || '#0969da';
      plotParts.push('<line x1="' + this._hoverCoord.px.toFixed(1) + '" y1="' + L.top + '" x2="' + this._hoverCoord.px.toFixed(1) + '" y2="' + (L.top + L.plotH) + '" stroke="' + crossColor + '" stroke-dasharray="4 3"/>');
    }

    svg.innerHTML =
      '<defs>' + defs.join('') + '</defs>' +
      parts.join('') +
      '<g clip-path="url(#' + this._id + '_clip)">' + plotParts.join('') + '</g>' +
      (symbolParts.length > 0 ? '<g clip-path="url(#' + this._id + '_sym_clip)">' + symbolParts.join('') + '</g>' : '');
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._handlers.clear();
    this._root?.removeEventListener('pointerdown', this._onPointerDown);
    this._root?.removeEventListener('pointermove', this._onPointerMove);
    this._root?.removeEventListener('pointerup', this._onPointerUp);
    this._root?.removeEventListener('pointerleave', this._onPointerLeave);
    this._root?.removeEventListener('wheel', this._onWheel);
    domInstances.delete(this._dom);
    if (this._dom) {
      this._dom.removeAttribute('_echarts_instance_');
      this._dom.innerHTML = '';
    }
  }
}

export function init(dom, theme, opts) {
  const upstream = dom?.ownerDocument?.defaultView?.echarts || globalThis.echarts;
  if (upstream && typeof upstream.init === 'function' && upstream.init !== init) {
    return upstream.init(dom, theme, opts);
  }
  const existing = domInstances.get(dom);
  if (existing && !existing.isDisposed()) existing.dispose();
  const inst = new OfflineEChartsInstance(dom, theme, opts);
  domInstances.set(dom, inst);
  return inst;
}

export function getInstanceByDom(dom) {
  const upstream = dom?.ownerDocument?.defaultView?.echarts || globalThis.echarts;
  if (upstream && typeof upstream.getInstanceByDom === 'function' && upstream.getInstanceByDom !== getInstanceByDom) {
    return upstream.getInstanceByDom(dom);
  }
  return domInstances.get(dom);
}

export function use() {}
export function connect() {}
export function disconnect() {}
export const version = '5.6.1-gui3-offline-bridge';
export default { init, getInstanceByDom, use, connect, disconnect, version };
