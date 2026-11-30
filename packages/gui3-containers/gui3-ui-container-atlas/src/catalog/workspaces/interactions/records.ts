import spline_hana from "./records/spline-hana.json";
import jitter from "./records/jitter.json";
import graphite from "./records/graphite.json";
import excalidraw from "./records/excalidraw.json";
import heptabase from "./records/heptabase.json";
import obsidian from "./records/obsidian.json";
import linear from "./records/linear.json";
import blender from "./records/blender.json";
import plasticity from "./records/plasticity.json";
import bitwig_studio from "./records/bitwig-studio.json";
import rive from "./records/rive.json";
import framer from "./records/framer.json";
import penpot from "./records/penpot.json";
import motiff from "./records/motiff.json";
import tldraw from "./records/tldraw.json";
import affine from "./records/affine.json";
import craft from "./records/craft.json";
import foxglove from "./records/foxglove.json";
import rerun from "./records/rerun.json";
import zed from "./records/zed.json";
import open_design from "./records/open-design.json";

export const interactionRecords = [
  spline_hana,
  jitter,
  graphite,
  excalidraw,
  heptabase,
  obsidian,
  linear,
  blender,
  plasticity,
  bitwig_studio,
  rive,
  framer,
  penpot,
  motiff,
  tldraw,
  affine,
  craft,
  foxglove,
  rerun,
  zed,
  open_design
];
export type InteractionRecord = typeof interactionRecords[number];
