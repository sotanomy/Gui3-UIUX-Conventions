import { atlasReferences } from "../../../catalog/reference-atlas";

export type ReferenceEntry = (typeof atlasReferences)[number];

export interface ReferenceFilters {
  query: string;
  category: string;
  license: string;
  coverage: string;
  status: string;
}

export const emptyFilters: ReferenceFilters = {
  query: "",
  category: "",
  license: "",
  coverage: "",
  status: "",
};

export function readReferenceRoute(route: string) {
  const params = new URLSearchParams(route.slice(1));
  return {
    id: params.get("reference") ?? "",
    filters: {
      query: params.get("q") ?? "",
      category: params.get("category") ?? "",
      license: params.get("license") ?? "",
      coverage: params.get("coverage") ?? "",
      status: params.get("status") ?? "",
    },
  };
}

export function referenceRoute(filters: ReferenceFilters, id = "") {
  const params = new URLSearchParams({
    collection: "workspaces",
    tab: "references",
  });
  if (filters.query) params.set("q", filters.query);
  if (filters.category) params.set("category", filters.category);
  if (filters.license) params.set("license", filters.license);
  if (filters.coverage) params.set("coverage", filters.coverage);
  if (filters.status) params.set("status", filters.status);
  if (id) params.set("reference", id);
  return "#" + params;
}

export function matchingReferences(filters: ReferenceFilters) {
  const words = filters.query
    .trim()
    .toLocaleLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  return atlasReferences.filter((ref) => {
    if (filters.category && ref.category !== filters.category) return false;
    if (filters.license && ref.license !== filters.license) return false;
    if (filters.status && ref.status !== filters.status) return false;
    if (filters.coverage === "specimen" && !ref.example) return false;
    if (filters.coverage === "reference" && ref.example) return false;
    const fields = [
      ref.name,
      ref.pattern,
      ref.observation,
      ref.category,
      ref.status,
      ref.license,
      ref.decision,
      ref.acceptance,
    ]
      .join(" ")
      .toLocaleLowerCase();
    return words.every((word) => fields.includes(word));
  });
}
