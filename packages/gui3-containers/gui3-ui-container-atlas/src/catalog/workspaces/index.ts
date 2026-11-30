import { interactionNodes } from "./interactions";
import { nodes as canvas } from "./canvas/index";
import { nodes as telemetry } from "./telemetry/index";
import { nodes as documents } from "./documents/index";
import { nodes as editor } from "./zed-open/index";
import { nodes as design } from "./design/index";
import { nodes as tldraw } from "./tldraw/index";

export const workspaceNodes = [...canvas, ...documents, ...telemetry, ...editor, ...design, ...tldraw, ...interactionNodes];
