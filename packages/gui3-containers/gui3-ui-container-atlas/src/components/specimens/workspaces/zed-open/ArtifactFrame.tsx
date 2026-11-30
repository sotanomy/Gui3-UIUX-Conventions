import type { ReactNode } from "react";
import { Icon } from "../../../Icon";
import type { Binding } from "./EditorFrame";
export function ArtifactFrame({
  children,
  mode,
}: {
  children: ReactNode;
  mode: ReactNode;
}) {
  return (
    <section className="ws-od">
      <header className="wo-head">
        <Icon name="layers" />
        <strong>Field Atlas</strong>
        <span>/</span>
        <small>cover.html</small>
      </header>
      <div className="wo-mode">{mode}</div>
      <div className="wo-body">{children}</div>
    </section>
  );
}
export function Cover({
  target,
  selection = false,
  markers,
}: {
  target?: Binding;
  selection?: boolean;
  markers?: ReactNode;
}) {
  return (
    <div className="wo-coverstage">
      <div className="wo-cover">
        <div className="wo-art">
          <svg
            viewBox="0 0 300 100"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <rect width="300" height="100" fill="#dfe8e5" />
            <circle cx="219" cy="27" r="16" fill="#e9aa64" />
            <path
              d="M0 77L65 33L99 59L155 16L220 70L260 45L300 71V100H0"
              fill="#64968c"
            />
            <path
              d="M0 81L65 54L112 78L164 51L223 84L273 64L300 78V100H0"
              fill="#316463"
            />
            <path d="M0 87Q45 71 101 90T209 86T300 76V100H0" fill="#203e46" />
          </svg>
        </div>
        <div className="wo-covertext">
          <small>FIELD JOURNAL　/　ISSUE 04</small>
          <strong className={selection ? "wo-selected" : ""} {...target}>
            Contours
          </strong>
          <p>A survey of the ridge line.</p>
        </div>
        {markers}
      </div>
    </div>
  );
}
