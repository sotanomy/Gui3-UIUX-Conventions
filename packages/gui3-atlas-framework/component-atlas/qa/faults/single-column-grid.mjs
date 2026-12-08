// The DataGrid specimen degrades to a one-column list: gridcells no longer span multiple columns.
export const rule = "SPEC-DOM-001";
export const edit = facts => { facts.specimen.gridcellColumns = ["name"]; };
