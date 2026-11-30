import { useEffect, useRef, useState } from "react";
import type { ContainerNode, ElementSpec } from "../../catalog/types";
import { ContainerSpecimen } from "../../components/specimens/ContainerSpecimen";
import { Icon } from "../../components/Icon";
import { StateSelector } from "./StateSelector";

interface Props {
  node: ContainerNode;
  state: string;
  onState: (id: string) => void;
  close: () => void;
}
export function ExpandedStatePreview({ node, state, onState, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pinned, setPinned] = useState(false);
  const [part, setPart] = useState<ElementSpec>();
  const chosen = node.states.find((s) => s.id === state)!;
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      className="expanded-state-dialog"
      ref={dialog}
      aria-labelledby="expanded-preview-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2 id="expanded-preview-title">{node.title}</h2>
        <StateSelector
          states={node.states}
          current={state}
          onChange={(id) => {
            setPart(undefined);
            setPinned(false);
            onState(id);
          }}
        />
        <button
          type="button"
          className="icon-button"
          onClick={close}
          aria-label="Close expanded preview"
          autoFocus
        >
          <Icon name="close" />
        </button>
      </header>
      <div className="expanded-state-stage">
        <ContainerSpecimen
          key={state}
          node={node}
          state={state}
          onInspect={(part, pin) => {
            if (pin || !pinned) setPart(part);
            if (pin) setPinned(true);
          }}
        />
      </div>
      <footer>
        <strong>{part?.name ?? chosen.label}</strong>
        <span>
          {part ? part.geometry + " " + part.interaction : chosen.description}
        </span>
        {pinned && (
          <button className="subtle-button" onClick={() => setPinned(false)}>
            Unpin element
          </button>
        )}
      </footer>
    </dialog>
  );
}
