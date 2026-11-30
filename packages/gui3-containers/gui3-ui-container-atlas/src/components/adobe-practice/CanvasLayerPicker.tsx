import { useRef, useState } from "react";
import { Icon } from "../Icon";
import { PracticeMenu } from "./PracticeMenu";

const layerNames = ["Sun", "Ink block", "Paper"];
const blendPoint = { x: 136, y: 60 };
type Point = typeof blendPoint;

function layersAt({ x, y }: Point) {
  const names = [];
  if ((x - 149) ** 2 + (y - 59) ** 2 <= 38 ** 2) names.push("Sun");
  if (x >= 48 && x <= 169 && y >= 30 && y <= 110) names.push("Ink block");
  return [...names, "Paper"];
}

export function CanvasLayerPicker() {
  const [selected, setSelected] = useState("Ink block");
  const [pick, setPick] = useState<Point | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  function open(point: Point, owner: HTMLElement) {
    trigger.current = owner;
    setPick(point);
  }
  return (
    <>
      <p className="ap-instructions">Right-click the artwork with the Move tool. Pick a layer to make it active. The marked point overlaps all three layers.</p>
      <div className="ap-ps-workspace">
        <div className="ap-ps-canvas">
          <button type="button" className="ap-ps-art" aria-label="Artwork. Open layers at the marked point" aria-haspopup="menu" aria-expanded={!!pick}
            onClick={(event) => open(blendPoint, event.currentTarget)}
            onContextMenu={(event) => {
              event.preventDefault();
              const rect = event.currentTarget.getBoundingClientRect();
              const point = event.clientX || event.clientY ? {
                x: (event.clientX - rect.left) / rect.width * 240,
                y: (event.clientY - rect.top) / rect.height * 144,
              } : blendPoint;
              open(point, event.currentTarget);
            }}>
            <svg viewBox="0 0 240 144" preserveAspectRatio="none" aria-hidden="true">
              <rect width="240" height="144" fill="#ebdfc3" />
              <rect x="48" y="30" width="121" height="80" fill="#34325a" />
              <circle cx="149" cy="59" r="38" fill="#f69262" />
              {selected === "Ink block" ? <rect className="ap-selection-line" x="47" y="29" width="123" height="82" />
                : selected === "Sun" ? <rect className="ap-selection-line" x="110" y="20" width="78" height="78" />
                : <rect className="ap-selection-line" x="2" y="2" width="236" height="140" />}
              <path d="M131 60h10m-5-5v10" fill="none" stroke="#211e33" strokeWidth="1.5"/>
            </svg>
          </button>
          {pick && <PracticeMenu label="Layers at the chosen point" selected={selected} opener={trigger}
            choices={layersAt(pick).map((name) => ({ name, icon: "layers" }))}
            style={{
              left: `clamp(4px, ${pick.x / 240 * 100}%, calc(100% - 136px))`,
              top: `clamp(4px, ${pick.y / 144 * 100}%, calc(100% - ${layersAt(pick).length * 34 + 12}px))`,
            }} onChoose={setSelected} onClose={() => setPick(null)} />}
        </div>
        <div className="ap-ps-layers" aria-label="Layers panel">
          <strong>Layers</strong>
          {layerNames.map((name) => (
            <button type="button" key={name} aria-pressed={selected === name} onClick={() => setSelected(name)}>
              <i className={`ap-layer-swatch swatch-${name.split(" ")[0].toLowerCase()}`} />
              {name}
              {selected === name && <Icon name="check" />}
            </button>
          ))}
        </div>
      </div>
      <div className="ap-bottom-line">
        <button type="button" className="subtle-button" aria-haspopup="menu" aria-expanded={!!pick}
          onClick={(event) => open(blendPoint, event.currentTarget)}>Pick at overlap</button>
        <span role="status">Active layer <b>{selected}</b></span>
      </div>
    </>
  );
}
