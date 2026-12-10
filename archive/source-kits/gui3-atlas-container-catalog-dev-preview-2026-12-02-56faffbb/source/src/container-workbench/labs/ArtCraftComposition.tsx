import React, { useEffect, useRef, useState } from "react";
import { Icon, LabToolbar, Readout } from "../parts";
type Layer = { id: string; name: string; visible: boolean };
const initial: Layer[] = [
  { id: "plate", name: "Carrier plate", visible: true },
  { id: "die", name: "Silicon die", visible: true },
  { id: "contacts", name: "Probe contacts", visible: true },
];

function drawLayer(ctx: CanvasRenderingContext2D, id: string) {
  if (id === "plate") {
    ctx.fillStyle = "#526980";
    ctx.fillRect(73, 53, 320, 116);
    ctx.strokeStyle = "#8ba1b0";
    ctx.lineWidth = 2;
    ctx.strokeRect(78, 58, 310, 106);
    [
      [88, 68],
      [377, 68],
      [88, 153],
      [377, 153],
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#1e303d";
      ctx.fill();
    });
  }
  if (id === "die") {
    ctx.fillStyle = "#263340";
    ctx.fillRect(143, 46, 172, 118);
    ctx.fillStyle = "#657f96";
    ctx.fillRect(149, 52, 160, 106);
    for (let x = 0; x < 6; x++)
      for (let y = 0; y < 4; y++) {
        ctx.fillStyle = ["#243c58", "#356570", "#54719a", "#48918c"][
          (x * 7 + y * 3) % 4
        ];
        ctx.fillRect(153 + x * 25, 56 + y * 24, 22, 20);
      }
  }
  if (id === "contacts") {
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#f2b361";
    for (let n = 0; n < 10; n++) {
      const x = 155 + n * 15;
      ctx.beginPath();
      ctx.moveTo(x - 12, 20);
      ctx.lineTo(x, 49);
      ctx.lineTo(x, 62);
      ctx.stroke();
      ctx.fillStyle = "#ffdb8e";
      ctx.fillRect(x - 2, 59, 4, 4);
    }
  }
}
function Scene({
  layers = initial,
  zoom = 1,
  pan = 0,
}: {
  layers?: Layer[];
  zoom?: number;
  pan?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.fillStyle = "#17252f";
    ctx.fillRect(0, 0, 460, 200);
    ctx.strokeStyle = "#2c404d";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let x = 0; x < 460; x += 16) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 200);
    }
    for (let y = 0; y < 200; y += 16) {
      ctx.moveTo(0, y);
      ctx.lineTo(460, y);
    }
    ctx.stroke();
    ctx.save();
    ctx.translate(230, 100);
    ctx.scale(zoom, zoom);
    ctx.translate(-230 + pan, -100);
    layers.filter((l) => l.visible).forEach((l) => drawLayer(ctx, l.id));
    ctx.restore();
    ctx.strokeStyle = "#99b6bc";
    ctx.lineWidth = 1;
    for (const [x, y, dx, dy] of [
      [14, 14, 1, 1],
      [446, 14, -1, 1],
      [14, 186, 1, -1],
      [446, 186, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x + 12 * dx, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + 12 * dy);
      ctx.stroke();
    }
  }, [layers, zoom, pan]);
  return (
    <canvas
      className="cw-scene"
      width={920}
      height={400}
      ref={canvas}
      role="img"
      aria-label={
        "Framed scene. Visible layers from back to front: " +
        (layers
          .filter((l) => l.visible)
          .map((l) => l.name)
          .join(", ") || "none") +
        ". Zoom " +
        zoom +
        ", pan " +
        pan
      }
    />
  );
}
export function Layers() {
  const [layers, setLayers] = useState<Layer[]>(initial),
    [selected, select] = useState("die"),
    [history, setHistory] = useState<Layer[][]>([]);
  function change(next: Layer[]) {
    setHistory((h) => [...h.slice(-19), layers]);
    setLayers(next);
  }
  function move(up: boolean) {
    const i = layers.findIndex((l) => l.id === selected),
      j = i + (up ? 1 : -1);
    if (j < 0 || j >= layers.length) return;
    const next = [...layers];
    [next[i], next[j]] = [next[j], next[i]];
    change(next);
  }
  const at = layers.findIndex((l) => l.id === selected);
  return (
    <>
      <Scene layers={layers} />
      <div className="cw-layer-editor">
        <div className="cw-layer-list" aria-label="Layer stack">
          {[...layers].reverse().map((l) => (
            <div key={l.id}>
              <button
                title={l.visible ? "Hide " + l.name : "Show " + l.name}
                aria-label={(l.visible ? "Hide " : "Show ") + l.name}
                onClick={() =>
                  change(
                    layers.map((row) =>
                      row.id === l.id ? { ...row, visible: !row.visible } : row,
                    ),
                  )
                }
              >
                <Icon name={l.visible ? "eye" : "eye-closed"} />
              </button>
              <button
                aria-pressed={l.id === selected}
                onClick={() => select(l.id)}
              >
                {l.name}
              </button>
            </div>
          ))}
        </div>
        <LabToolbar>
          <button
            disabled={at === layers.length - 1}
            onClick={() => move(true)}
          >
            Move up
          </button>
          <button disabled={!at} onClick={() => move(false)}>
            Move down
          </button>
          <button
            disabled={!history.length}
            onClick={() => {
              setLayers(history[history.length - 1]);
              setHistory(history.slice(0, -1));
            }}
          >
            <Icon name="discard" /> Undo
          </button>
        </LabToolbar>
      </div>
      <Readout label="Selected layer">
        {layers[at].name} · {at + 1} of {layers.length} ·{" "}
        {layers[at].visible ? "visible" : "hidden"}
      </Readout>
    </>
  );
}
const presets = { Wide: 0.8, Medium: 1.15, "Close-up": 1.8 };
type Preset = keyof typeof presets;
export function Shots() {
  const [preset, setPreset] = useState<Preset>("Wide"),
    [pan, setPan] = useState(0),
    [saved, save] = useState<{ preset: Preset; pan: number } | null>(null);
  return (
    <>
      <Scene zoom={presets[preset]} pan={pan} />
      <LabToolbar>
        {(Object.keys(presets) as Preset[]).map((p) => (
          <button
            key={p}
            aria-pressed={p === preset}
            onClick={() => setPreset(p)}
          >
            {p}
          </button>
        ))}
      </LabToolbar>
      <div className="cw-bench-inner">
        <label>
          Horizontal pan{" "}
          <input
            type="range"
            min="-80"
            max="80"
            step="5"
            value={pan}
            onChange={(e) => setPan(Number(e.target.value))}
          />
          <output>{pan}</output>
        </label>
        <LabToolbar>
          <button onClick={() => save({ preset, pan })}>Save shot</button>
          <button
            disabled={!saved}
            onClick={() => {
              if (saved) {
                setPreset(saved.preset);
                setPan(saved.pan);
              }
            }}
          >
            Recall shot
          </button>
        </LabToolbar>
        <Readout label="Camera">
          {preset} · pan {pan}
          {saved ? " · saved " + saved.preset + " at " + saved.pan : ""}
        </Readout>
      </div>
    </>
  );
}
