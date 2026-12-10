import {commandScenarios} from "./commands/index.js";
import {fieldScenarios} from "./fields/index.js";
import {overlayScenarios} from "./overlays/index.js";
import {hostScenarios} from "./hosts/index.js";
import {workflowScenarios} from "./workflows/index.js";
import {controlNames} from "./scenario-types.js";
import type {Scenario, ControlName, AppReference} from "./scenario-types.js";
import references from "./application-reference.json" with {type:"json"};

export const scenarios: Scenario[] = [...commandScenarios, ...fieldScenarios, ...overlayScenarios, ...hostScenarios, ...workflowScenarios];
export const controls: ControlName[] = [...controlNames];
export const applications: AppReference[] = references;
export {journeys} from "./journeys/review-journeys.js";
