import { useEffect, useState } from "react";
import type { ContainerNode } from "../../catalog/types";
import { Icon } from "../Icon";
import { HoverInteraction } from "./HoverInteraction";
import { MenuInteraction } from "./MenuInteraction";
import { ModalInteraction } from "./ModalInteraction";
import { HostInputInteraction } from "./HostInputInteraction";
import "../../styles/interaction-lab.css";

export function InteractionLab({ node }: { node: ContainerNode }) {
  const [events, setEvents] = useState<string[]>([]);
  useEffect(() => setEvents([]), [node.id]);
  const kind = node.details?.kind;
  const modal = ["modal", "input-dialog", "dialog-part"].includes(kind || "");
  const hover = kind === "hover";
  const hostInput = node.app === "vaporview" && kind === "input-dialog";
  const note = hostInput
    ? "Vaporview requests a URL, then an optional masked token through VS Code host InputBox prompts. This local two-step fixture does not connect or retain token text."
    : node.app === "vaporview" && !hover
      ? "Vaporview delegates context menus to the VS Code host. This atlas fixture demonstrates the browser interaction; it is not an embedded Vaporview menu."
      : node.app === "vaporview" && hover
        ? "Vaporview uses native title metadata and local CSS tooltips for different controls. This browser hover fixture declares its own 400 ms delay; it does not assert one upstream timing for all tooltips."
        : node.app === "photocraft" && modal
          ? "Browser behavior fixture with a transparent PhotoCraft-style backdrop. Native canvas pan/zoom and live-preview rollback are documented in the source record; this fixture changes no document."
          : "Interactive atlas fixture. Try the pointer and keyboard behavior here; the source record distinguishes upstream behavior from this browser implementation.";
  function log(event: string) {
    setEvents((items) => [event, ...items].slice(0, 4));
  }
  return (
    <section
      className="interaction-lab"
      aria-label="Interactive transient UI fixture"
    >
      <header className="lab-heading">
        <div>
          <Icon name="debug-start" />
          <h3>Try the interaction</h3>
        </div>
        <span>LOCAL FIXTURE</span>
      </header>
      <p className="lab-scope">{note}</p>
      <div className="lab-playground" key={node.id}>
        {hostInput ? (
          <HostInputInteraction node={node} onEvent={log} />
        ) : modal ? (
          <ModalInteraction node={node} onEvent={log} />
        ) : hover ? (
          <HoverInteraction node={node} onEvent={log} />
        ) : (
          <MenuInteraction node={node} onEvent={log} />
        )}
      </div>
      <div className="lab-event-heading">
        <span>Interaction trace</span>
        <button
          className="text-button"
          onClick={() => setEvents([])}
          disabled={!events.length}
        >
          Clear trace
        </button>
      </div>
      <ol
        className="lab-event-log"
        aria-live="polite"
        aria-label="Fixture interaction trace"
      >
        {events.length ? (
          events.map((event, index) => (
            <li key={`${event}-${index}`}>
              <Icon name="debug-step-over" />
              {event}
            </li>
          ))
        ) : (
          <li className="lab-event-empty">
            Use a fixture control to observe a named transition.
          </li>
        )}
      </ol>
    </section>
  );
}
