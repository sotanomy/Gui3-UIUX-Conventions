export type CopyCommand =
  | {readonly type: "copied"; readonly entityId?: number}
  | {readonly type: "copyError"; readonly entityId?: number; readonly error: unknown};

export type ClipboardWriter = (text: string) => Promise<void>;

export async function copyResult(text: string, entityId: number | undefined,
  doc: Document, writeText?: ClipboardWriter): Promise<CopyCommand> {
  const target = entityId === undefined ? {} : {entityId};
  try {
    if (writeText) await writeText(text);
    else {
      const clipboard = doc.defaultView?.navigator.clipboard;
      if (!clipboard?.writeText) throw new Error("Clipboard writing is unavailable in this document.");
      await clipboard.writeText(text);
    }
    return {type: "copied", ...target};
  } catch (error) {
    return {type: "copyError", ...target, error};
  }
}
