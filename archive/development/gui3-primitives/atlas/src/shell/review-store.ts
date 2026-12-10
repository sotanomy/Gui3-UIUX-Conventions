import { useCallback, useEffect, useState } from "react";
import primitivePackage from "@gui3/primitives/package.json" with {type:"json"};
import type { Scenario } from "../scenario-types.js";

export type ReviewStatus = "needs-review" | "pass" | "issue";
export interface ReviewContext {
  theme: string;
  density: string;
  requestedFixtureWidth: string;
  direction: "ltr" | "rtl";
  viewport: {width: number; height: number};
  actualFixtureWidth: number;
}
interface Review {
  status: ReviewStatus;
  notes: string;
  updatedAt: string | null;
  context?: ReviewContext;
}
const emptyReview: Review = {status: "needs-review", notes: "", updatedAt: null};
const keyPrefix = "gui3.n06.atlas.reviews.v1.";

function parseReview(raw: string | null): Review {
  if (!raw) return emptyReview;
  try {
    const record = JSON.parse(raw);
    if (!record || !["needs-review", "pass", "issue"].includes(record.status) || typeof record.notes !== "string") return emptyReview;
    const context = record.context as ReviewContext | undefined;
    const hasContext = context && typeof context.theme === "string" && typeof context.density === "string"
      && typeof context.requestedFixtureWidth === "string" && ["ltr","rtl"].includes(context.direction)
      && Number.isFinite(context.viewport?.width) && Number.isFinite(context.viewport?.height) && Number.isFinite(context.actualFixtureWidth);
    return {
      status: record.status, notes: record.notes,
      updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : null,
      ...(hasContext ? {context} : {})
    };
  } catch {
    return emptyReview;
  }
}

export function useReviews(scenarios: Scenario[]) {
  const [records, setRecords] = useState<Record<string, Review>>(() => {
    try {
      return Object.fromEntries(scenarios.map(s => [s.id, parseReview(localStorage.getItem(keyPrefix + s.id))]));
    } catch {
      return {};
    }
  });
  const [sessionOnly, setSessionOnly] = useState(false);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (!event.key) {setRecords({}); return;}
      if (!event.key.startsWith(keyPrefix)) return;
      const id = event.key.slice(keyPrefix.length);
      if (scenarios.some(s => s.id === id)) {
        setRecords(current => ({...current, [id]: parseReview(event.newValue)}));
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [scenarios]);

  const edit = useCallback((id: string, patch: Partial<Pick<Review, "status" | "notes">>, context: ReviewContext) => {
    const record = {...(records[id] ?? emptyReview), ...patch, context, updatedAt: new Date().toISOString()};
    setRecords(current => ({...current, [id]: record}));
    try {
      localStorage.setItem(keyPrefix + id, JSON.stringify(record));
      setSessionOnly(false);
    } catch {
      setSessionOnly(true);
    }
  }, [records]);

  function exportReviews() {
    const reviews = scenarios.map(s => ({scenarioId: s.id, title: s.title, ...(records[s.id] ?? emptyReview)}));
    const blob = new Blob([JSON.stringify({schemaVersion: 1, package: {name: primitivePackage.name, version: primitivePackage.version}, reviews}, null, 2) + "\n"], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const anchor = Object.assign(document.createElement("a"), {href: url, download: "GUI3-N06-scenario-reviews.json"});
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {get: (id: string) => records[id] ?? emptyReview, edit, exportReviews, sessionOnly,
    done: scenarios.filter(s => (records[s.id] ?? emptyReview).status !== "needs-review").length};
}
export type Reviews = ReturnType<typeof useReviews>;
