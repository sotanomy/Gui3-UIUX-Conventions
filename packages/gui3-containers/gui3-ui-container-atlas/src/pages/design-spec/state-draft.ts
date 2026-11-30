export const reviewStatuses = [
  "Draft",
  "In review",
  "Changes requested",
  "Approved",
] as const;
export type ReviewStatus = (typeof reviewStatuses)[number];

export interface StateDraft {
  intent: string;
  decision: string;
  acceptance: string;
  status: ReviewStatus;
  referenceIds: string[];
}

export function emptyDraft(): StateDraft {
  return {
    intent: "",
    decision: "",
    acceptance: "",
    status: "Draft",
    referenceIds: [],
  };
}

export function draftStorageKey(containerId: string, stateId: string) {
  return (
    "atlas.designSpec.v1/" +
    encodeURIComponent(containerId) +
    "/" +
    encodeURIComponent(stateId)
  );
}

export function parseDraft(raw: string | null): StateDraft {
  const draft = emptyDraft();
  if (!raw) return draft;
  try {
    const data: Partial<StateDraft> | null = JSON.parse(raw);
    if (!data || typeof data !== "object") return draft;
    for (const field of ["intent", "decision", "acceptance"] as const) {
      if (typeof data[field] === "string") draft[field] = data[field];
    }
    if (reviewStatuses.includes(data.status as ReviewStatus))
      draft.status = data.status as ReviewStatus;
    if (Array.isArray(data.referenceIds)) {
      draft.referenceIds = [
        ...new Set(
          data.referenceIds.filter(
            (id): id is string => typeof id === "string",
          ),
        ),
      ];
    }
  } catch {
    /* An unreadable saved draft opens as a fresh draft. */
  }
  return draft;
}

export type DraftEdit =
  | { type: "text"; field: "intent" | "decision" | "acceptance"; value: string }
  | { type: "example"; decision: string; acceptance: string }
  | { type: "status"; value: ReviewStatus }
  | { type: "reference"; id: string; selected: boolean };

export function editDraft(current: StateDraft, edit: DraftEdit): StateDraft {
  if (edit.type === "status")
    return current.status === edit.value
      ? current
      : { ...current, status: edit.value };
  if (edit.type === "text") {
    return current[edit.field] === edit.value
      ? current
      : { ...current, [edit.field]: edit.value, status: "Draft" };
  }
  if (edit.type === "example") {
    const decision = current.decision.trim() ? current.decision : edit.decision;
    const acceptance = current.acceptance.trim()
      ? current.acceptance
      : edit.acceptance;
    if (decision === current.decision && acceptance === current.acceptance)
      return current;
    return { ...current, decision, acceptance, status: "Draft" };
  }
  if (current.referenceIds.includes(edit.id) === edit.selected) return current;
  return {
    ...current,
    status: "Draft",
    referenceIds: edit.selected
      ? [...current.referenceIds, edit.id]
      : current.referenceIds.filter((id) => id !== edit.id),
  };
}
