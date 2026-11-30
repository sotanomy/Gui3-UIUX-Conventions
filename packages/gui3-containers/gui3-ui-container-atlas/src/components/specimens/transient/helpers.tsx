import type { HTMLAttributes, ReactNode } from "react";
import type { RenderProps } from "../ContainerSpecimen";
import type { ContainerNode } from "../../../catalog/types";
import { containers } from "../../../catalog";
import { Icon } from "../../Icon";

export function hasState(state: string, ...aliases: string[]) {
  return aliases.some((alias) => state === alias || state.includes(alias));
}
export function makeInspect({ node, bind }: RenderProps) {
  return (
    query: string | RegExp,
    fallback?: number,
  ): HTMLAttributes<HTMLElement> => {
    const expression =
      typeof query === "string"
        ? null
        : new RegExp(
            query.source,
            query.flags.includes("i") ? query.flags : query.flags + "i",
          );
    const index = node.elements.findIndex((element) =>
      typeof query === "string"
        ? element.id === query ||
          element.name.toLowerCase() === query.toLowerCase()
        : expression!.test(element.id) || expression!.test(element.name),
    );
    if (index >= 0) return bind(index);
    const descendants = containers.filter(
      (candidate) =>
        candidate.app === node.app && candidate.parentId === node.id,
    );
    for (const owner of descendants) {
      const childIndex = owner.elements.findIndex((element) =>
        typeof query === "string"
          ? element.id === query ||
            element.name.toLowerCase() === query.toLowerCase()
          : expression!.test(element.id) || expression!.test(element.name),
      );
      if (childIndex >= 0) return bind(childIndex, owner.id, childIndex);
    }
    return fallback !== undefined ? bind(fallback) : {};
  };
}
export function labelFor(node: ContainerNode, query: RegExp, fallback: string) {
  const expression = new RegExp(
    query.source,
    query.flags.includes("i") ? query.flags : query.flags + "i",
  );
  return (
    node.elements.find(
      (element) => expression.test(element.id) || expression.test(element.name),
    )?.name || fallback
  );
}
export function SpecimenOwnerFrame({
  node,
  state,
  children,
  variant = "code",
  bind,
}: {
  node: ContainerNode;
  state: string;
  children: ReactNode;
  variant?: "code" | "waveform" | "photo";
  bind: RenderProps["bind"];
}) {
  const owner =
    node.app === "codeoss"
      ? "Code-OSS"
      : node.app === "photocraft"
        ? "PhotoCraft"
        : node.app === "vaporview"
          ? "Vaporview"
          : node.app === "surfer"
            ? "Surfer"
            : node.app;
  return (
    <div className={`tx-workspace tx-host-${variant} tx-state-${state}`}>
      <div className="tx-owner-title">
        <Icon
          name={
            variant === "waveform"
              ? "pulse"
              : variant === "photo"
                ? "file-media"
                : "vscode"
          }
        />
        <strong>{owner}</strong>
        <span>
          {variant === "waveform"
            ? "chip_x.vcd"
            : variant === "photo"
              ? "layer-study.pcraft"
              : "workspace / source.ts"}
        </span>
        <span className="tx-owner-layout">
          <Icon name="layout" />
          <Icon name="ellipsis" />
        </span>
      </div>
      <div className="tx-owner-tabs">
        <span>
          <Icon
            name={
              variant === "waveform"
                ? "graph-line"
                : variant === "photo"
                  ? "file-media"
                  : "symbol-method"
            }
          />
          {variant === "waveform"
            ? "Waveform"
            : variant === "photo"
              ? "Document"
              : "source.ts"}
        </span>
        <span className="tx-owner-tab-muted">
          {variant === "waveform"
            ? "Signal hierarchy"
            : variant === "photo"
              ? "Layers"
              : "Outline"}
        </span>
      </div>
      <div className="tx-owner-background" aria-hidden="true">
        {variant === "waveform" ? (
          <>
            <div className="tx-owner-wave-labels">
              clk
              <br />
              reset_n
              <br />
              data_valid
              <br />
              data[7:0]
            </div>
            <svg viewBox="0 0 500 130" preserveAspectRatio="none">
              <path d="M0 22h30V6h30v16h30V6h30v16h30V6h30v16h30V6h30v16h30V6h30v16h30V6h30v16h30V6h30v16h30V6h30v16h30" />
              <path d="M0 55h80V39h420M0 88h150V72h180v16h170M0 119h90l10-16h160l10 16h230" />
            </svg>
          </>
        ) : variant === "photo" ? (
          <div className="tx-owner-photo">
            <div className="tx-photo-art">
              <span />
              <span />
            </div>
            <div className="tx-owner-layer-list">
              LAYERS
              <br />
              <b>Foreground</b>
              <br />
              Mountain range
              <br />
              Sky
            </div>
          </div>
        ) : (
          <div className="tx-owner-code">
            <p>
              <em>12</em>
              <span>export function</span> inspectSignal(signal: Signal) {"{"}
            </p>
            <p>
              <em>13</em> <span>const</span> value = signal.valueAt(cursor);
            </p>
            <p className="tx-owner-code-target">
              <em>14</em> <span>return</span> value.toString();
            </p>
            <p>
              <em>15</em>
              {"}"}
            </p>
          </div>
        )}
      </div>
      {children}
      <div className="tx-fixture-status">
        <span>
          {node.states.find((item) => item.id === state)?.label ||
            state.replaceAll("-", " ")}
        </span>
        <span>Authored HTML specimen</span>
      </div>
    </div>
  );
}
export function ClosedSurface({
  node,
  state,
  bind,
  kind = "surface",
}: RenderProps & { kind?: string }) {
  if (node.app === "codeoss") return <CodeOwnerReturn node={node} state={state} bind={bind} kind={kind}/>;
  const inspect = makeInspect({ node, state, bind });
  return (
    <SpecimenOwnerFrame
      node={node}
      state={state}
      bind={bind}
      variant={
        ["surfer", "vaporview"].includes(node.app)
          ? "waveform"
          : node.app === "photocraft"
            ? "photo"
            : "code"
      }
    >
      <div
        className="tx-closed-state"
        {...inspect(/trigger|anchor|invok|target/, 0)}
      >
        <Icon
          name={
            kind === "menu"
              ? "list-flat"
              : kind === "dialog"
                ? "window"
                : "comment"
          }
        />
        <strong>
          {hasState(state, "waiting", "pending")
            ? "Waiting for the configured trigger"
            : `${node.title} is closed`}
        </strong>
        <span>
          {hasState(state, "waiting", "pending")
            ? "The owner remains visible while the delay is pending."
            : "Its invocation control remains in the owner."}
        </span>
        <button type="button" {...inspect(/trigger|anchor|invok|target/)}>
          <Icon name={kind === "menu" ? "ellipsis" : "debug-start"} />
          Open {kind}
        </button>
      </div>
    </SpecimenOwnerFrame>
  );
}

export function inspectOwner(
  props: RenderProps,
  ownerId: string,
  query: RegExp,
): HTMLAttributes<HTMLElement> {
  const owner = containers.find((item) => item.id === ownerId);
  if (!owner) return {};
  const expression = new RegExp(query.source, "i");
  const index = owner.elements.findIndex(
    (item) => expression.test(item.id) || expression.test(item.name),
  );
  return index >= 0 ? props.bind(index, ownerId, index) : {};
}

/** Closed overlays leave an inspectable owner and, when relevant, the result of the operation. */
export function CodeOwnerReturn(props: RenderProps & {kind: string}) {
  const {node,state,kind}=props;
  const inspect=makeInspect(props);
  const applied=state==="confirmed", delayed=state==="hover-delay";
  const menu=kind==="menu", hover=kind==="hover";
  const label = menu ? node.id.includes("tree-item") ? "ActivityBar.tsx" : "inspectSignal" : hover ? "inspectSignal" : kind==="picker" ? "Command Center" : "Workspace settings";
  return <SpecimenOwnerFrame {...props}>
    <div className="tx-co-owner-return">
      <div className={`tx-context-target tx-co-return-target ${["cancelled","escape-cancelled","dismissed"].includes(state) ? "tx-focused" : ""}`} {...inspect(/anchor|target|trigger|invok|dialog|input|label|container/,0)}>
        <Icon name={menu || hover ? "symbol-method" : kind==="picker" ? "search" : "settings-gear"}/>{label}
        {delayed && <span className="tx-pointer-dot"/>}
      </div>
      {applied && <span className="tx-co-result" {...inspect(/result|return|command|action/,0)}><Icon name="check"/>{menu || hover ? "Definition opened in editor" : kind === "picker" ? "Input accepted" : node.id === "codeoss.dialog-input" ? "Created chip_x.analysis" : "Changes applied"}</span>}
    </div>
  </SpecimenOwnerFrame>;
}
