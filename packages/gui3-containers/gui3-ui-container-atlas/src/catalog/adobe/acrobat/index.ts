import type { ContainerNode } from "../../types";
import { selectionToolbar } from "./selection-toolbar";
import { commentsFilter } from "./comments-filter";
import { customizeToolbar } from "./customize-toolbar";

export const acrobatNodes: ContainerNode[] = [selectionToolbar, commentsFilter, customizeToolbar];
