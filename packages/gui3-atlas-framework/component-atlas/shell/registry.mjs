// The integrated registry: slot 02's Workbench records followed by slot 03's Engineering records.
// This shell reads both files and never writes them.
import { records as workbench } from "../workbench/records.mjs";
import { records as engineering } from "../engineering/records.mjs";

export const records = [...workbench, ...engineering];
