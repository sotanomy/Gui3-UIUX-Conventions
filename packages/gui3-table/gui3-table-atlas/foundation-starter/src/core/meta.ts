export interface AppColumnMeta {
  label: string;
  kind: "text" | "enum" | "number" | "date";
  unit?: string;
}
export interface AppTableMeta {
  openRecord?: (rowId: string) => void;
}
