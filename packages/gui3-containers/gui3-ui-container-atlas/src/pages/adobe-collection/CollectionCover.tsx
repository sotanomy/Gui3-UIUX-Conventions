import { Icon } from "../../components/Icon";
import {
  adobeNodes,
  presentProducts,
  type OpenSpecimen,
} from "./collection-model";

const crest =
  "M 31 115 C 76 154, 85 47, 133 43 C 195 38, 160 163, 224 151 C 270 143, 257 83, 301 60";
const stops = [
  [111, 107, 249],
  [150, 115, 238],
  [214, 141, 223],
  [254, 192, 151],
  [255, 222, 178],
];

function ribbonColor(position: number) {
  const t = position * (stops.length - 1);
  const idx = Math.min(Math.floor(t), stops.length - 2);
  const weight = t - idx;
  return `rgb(${stops[idx].map((value, k) => Math.round(value + (stops[idx + 1][k] - value) * weight)).join(",")})`;
}

function SelectionArtwork() {
  return (
    <svg
      viewBox="0 0 405 206"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      className="ac-cover-art"
    >
      <g fill="none">
        {Array.from({ length: 48 }, (_, i) => {
          const t = i / 47;
          return (
            <path
              key={i}
              d={crest}
              transform={`translate(${12 + 42 * t} ${36 - 58 * t})`}
              stroke={ribbonColor(t)}
              strokeWidth={i % 4 ? 3.2 : 1.8}
              strokeLinecap="round"
            />
          );
        })}
        <g transform="translate(54 -22)" stroke="#fceacb">
          <path d={crest} strokeWidth="1.2" />
          <path
            d="M85 47 L195 38 M160 163 L270 143 M257 83 L301 60"
            strokeWidth=".8"
            opacity=".8"
          />
          {[
            [85, 47],
            [195, 38],
            [160, 163],
            [270, 143],
            [257, 83],
          ].map(([x, y]) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r="2.4"
              fill="#ffe7ba"
              strokeWidth=".6"
            />
          ))}
          {[
            [31, 115],
            [133, 43],
            [224, 151],
            [301, 60],
          ].map(([x, y]) => (
            <rect
              key={x}
              x={x - 3.4}
              y={y - 3.4}
              width="6.8"
              height="6.8"
              fill="#2f244c"
              strokeWidth="1.3"
            />
          ))}
        </g>
      </g>
    </svg>
  );
}

export function CollectionCover({ onOpen }: { onOpen: OpenSpecimen }) {
  const states = adobeNodes.reduce((sum, node) => sum + node.states.length, 0);
  return (
    <header className="ac-cover">
      <div className="ac-cover-copy">
        <h1>Adobe interaction atlas</h1>
        <p>
          Explore how creative tools reveal commands, respond to a selection,
          and preview an edit.
        </p>
        <div className="ac-cover-counts">
          <span>
            <strong>
              {presentProducts.filter((id) => id !== "spectrum").length}
            </strong>{" "}
            desktop apps
          </span>
          {presentProducts.includes("spectrum") && (
            <span>
              <strong>1</strong> web library
            </span>
          )}
          <span>
            <strong>{adobeNodes.length}</strong> containers
          </span>
          <span>
            <strong>{states}</strong> states
          </span>
        </div>
      </div>
      <button
        className="ac-cover-study"
        onClick={() => onOpen("illustrator.contextual-task-bar", "path")}
        aria-label="Inspect the Illustrator open path study"
      >
        <SelectionArtwork />
        <span className="ac-art-caption">
          <i />
          <strong>Illustrator</strong>
          <span>/</span> Open path <Icon name="inspect" />
        </span>
      </button>
    </header>
  );
}
