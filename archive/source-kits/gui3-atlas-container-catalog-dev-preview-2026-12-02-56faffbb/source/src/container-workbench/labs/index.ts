import { Topology, Sequence } from "./TopologyAndSequence";
import { Simulator, Decision } from "./SimulatorAndDecision";
import { SourceBrowser, Matrix } from "./SourceAndMatrix";
import { NestedActivity, Problems } from "./NestedActivityAndProblems";
import { Layers, Shots } from "./ArtCraftComposition";
export const labComponents = {
  "gui3.topology-canvas": Topology,
  "gui3.sequence-lanes": Sequence,
  "gui3.simulator-console": Simulator,
  "gui3.routing-matrix": Matrix,
  "gui3.source-browser": SourceBrowser,
  "gui3.decision-inspector": Decision,
  "gui3.nested-activity": NestedActivity,
  "gui3.problems-panel": Problems,
  "artcraft.layer-stack": Layers,
  "artcraft.shot-framer": Shots,
};
