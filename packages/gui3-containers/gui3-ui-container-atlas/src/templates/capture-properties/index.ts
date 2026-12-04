import type { AtlasTemplate } from "../types";
import { node } from "./metadata";
import { Specimen } from "./Specimen";

export const template = { node, Specimen } satisfies AtlasTemplate;
