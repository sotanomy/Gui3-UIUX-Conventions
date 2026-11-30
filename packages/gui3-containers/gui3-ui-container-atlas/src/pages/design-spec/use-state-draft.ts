import { useEffect, useState } from "react";
import {
  type DraftEdit,
  type StateDraft,
  draftStorageKey,
  editDraft,
  emptyDraft,
  parseDraft,
} from "./state-draft";

const unsaved = new Map<string, StateDraft>();

function read(key: string) {
  const fallback = unsaved.get(key);
  if (fallback) return { draft: fallback, durable: false };
  try {
    return {
      draft: parseDraft(window.localStorage.getItem(key)),
      durable: true,
    };
  } catch {
    return { draft: emptyDraft(), durable: false };
  }
}

// The editor is keyed to its container and state. Persist each edit before navigation.
export function useStateDraft(containerId: string, stateId: string) {
  const key = draftStorageKey(containerId, stateId);
  const [record, setRecord] = useState(() => read(key));
  useEffect(() => {
    function sync(event: StorageEvent) {
      if ((event.key === null || event.key === key) && !unsaved.has(key))
        setRecord(read(key));
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key]);
  function update(edit: DraftEdit) {
    const current = read(key);
    const draft = editDraft(current.draft, edit);
    if (draft === current.draft) {
      setRecord(current);
      return;
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(draft));
      unsaved.delete(key);
      setRecord({ draft, durable: true });
    } catch {
      unsaved.set(key, draft);
      setRecord({ draft, durable: false });
    }
  }
  return { ...record, update };
}
