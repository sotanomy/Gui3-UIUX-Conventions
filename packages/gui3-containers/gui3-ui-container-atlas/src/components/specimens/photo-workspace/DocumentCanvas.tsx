import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

export function DocumentCanvas({ node, state, bind }: RenderProps) {
  const canvas = node.id === "photocraft.canvas";
  if (canvas && state === "empty")
    return (
      <section className="pc-stage" {...bind(0)}>
        <div className="pc-empty-document">
          <Icon name="file-media" />
          <strong>No document open</strong>
          <span>Open an image to start editing.</span>
        </div>
      </section>
    );
  const zoom = canvas && state === "zoomed";
  const selected = canvas && ["selection", "selected"].includes(state);
  const transform = canvas && state === "transform";
  const hidden = node.id === "photocraft.layers" && state === "hidden";
  const changed = node.id === "photocraft.properties" && state === "changed";
  return (
    <section className="pc-stage" {...bind(0, "photocraft.canvas", 0)}>
      <div className="pc-file-tab">
        <Icon name="file-media" />
        <b>Alpine study</b>
        <span>{zoom ? "150" : "67"}%</span>
      </div>
      <div className="pc-pasteboard">
        <div
          className={"pc-artwork" + (zoom ? " pc-zoom" : "")}
          {...bind(1, "photocraft.canvas", 1)}
        >
          <svg
            viewBox={zoom ? "65 36 180 110" : "0 0 360 220"}
            role="img"
            aria-label="Layered alpine landscape"
            preserveAspectRatio="xMidYMid meet"
          >
            <rect
              width="360"
              height="220"
              fill={changed ? "#dad5c4" : "#c4d9da"}
            />
            <circle cx="266" cy="54" r="24" fill="#f4dab0" />
            <path
              d="M0 148L70 54l70 92 63-105 95 118 62-82v143H0Z"
              fill="#71939b"
            />
            <path
              d="M0 177L85 107l65 70 72-67 80 80 58-33v63H0Z"
              fill="#4c707a"
            />
            {!hidden && (
              <path d="M0 200l105-42 65 42 108-43 82 34v29H0Z" fill="#304f59" />
            )}
          </svg>
          {(selected || transform) && (
            <div
              className={transform ? "pc-transform" : "pc-marquee"}
              {...bind(2, "photocraft.canvas", 2)}
            >
              {transform && [0, 1, 2, 3].map((i) => <i key={i} />)}
            </div>
          )}
        </div>
      </div>
      <div className="pc-document-info" {...bind(3, "photocraft.canvas", 3)}>
        <b>{zoom ? "150" : "67"}%</b>
        <span>
          {transform
            ? "Transform bounds"
            : selected
              ? "Rectangular selection"
              : "360 × 220 px"}
        </span>
      </div>
    </section>
  );
}
