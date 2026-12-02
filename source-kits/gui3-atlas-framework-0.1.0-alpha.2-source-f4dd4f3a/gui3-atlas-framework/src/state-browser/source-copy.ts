import type {
  ClipboardWriterLike,
  CopyTsxOutcome,
  ExpectedSourceDigest,
  SelectableTextTargetLike,
  SourceVerificationIssue,
  SourceVerificationResult,
  StateBrowserEntry,
  StateRegistryIndex,
} from "./types.js";

const utf8Encoder = new TextEncoder();

export function utf8ByteLength(text: string): number {
  return utf8Encoder.encode(text).byteLength;
}

export function resolveCaseTsxSource(
  sources: Readonly<Record<string, string>>,
  entry: Pick<StateBrowserEntry, "caseRecord">,
): string | undefined {
  const byCaseId = Object.hasOwn(sources, entry.caseRecord.id) ? sources[entry.caseRecord.id] : undefined;
  if (typeof byCaseId === "string") {
    return byCaseId;
  }
  const byPath = Object.hasOwn(sources, entry.caseRecord.source) ? sources[entry.caseRecord.source] : undefined;
  return typeof byPath === "string" ? byPath : undefined;
}

export function verifySourceRegistry(options: {
  readonly index: StateRegistryIndex;
  readonly sources: Readonly<Record<string, string>>;
  readonly expectedDigests?: Readonly<Record<string, ExpectedSourceDigest>>;
  readonly computeSha256Hex?: (text: string) => string;
}): SourceVerificationResult {
  const issues: SourceVerificationIssue[] = [];
  let checkedCases = 0;

  for (const caseRecord of options.index.cases) {
    checkedCases += 1;
    const content = Object.hasOwn(options.sources, caseRecord.id)
      ? options.sources[caseRecord.id]
      : Object.hasOwn(options.sources, caseRecord.source)
        ? options.sources[caseRecord.source]
        : undefined;

    if (typeof content !== "string") {
      issues.push({
        code: "MISSING_TSX_SOURCE",
        caseId: caseRecord.id,
        sourcePath: caseRecord.source,
        detail: `No TSX source text registered for case "${caseRecord.id}" (${caseRecord.source}).`,
      });
      continue;
    }

    if (content.length === 0) {
      issues.push({
        code: "EMPTY_TSX_SOURCE",
        caseId: caseRecord.id,
        sourcePath: caseRecord.source,
        detail: `TSX source text for case "${caseRecord.id}" (${caseRecord.source}) is empty.`,
      });
      continue;
    }

    if (content.includes("\r\n")) {
      issues.push({
        code: "CRLF_LINE_ENDINGS",
        caseId: caseRecord.id,
        sourcePath: caseRecord.source,
        detail: `TSX source "${caseRecord.source}" contains CRLF line endings instead of exact LF source bytes.`,
      });
    }

    if (!content.endsWith("\n")) {
      issues.push({
        code: "MISSING_TRAILING_NEWLINE",
        caseId: caseRecord.id,
        sourcePath: caseRecord.source,
        detail: `TSX source "${caseRecord.source}" must end with a trailing LF newline.`,
      });
    }

    const expected =
      options.expectedDigests?.[caseRecord.source] ?? options.expectedDigests?.[caseRecord.id];
    if (expected) {
      const actualBytes = utf8ByteLength(content);
      if (actualBytes !== expected.bytes) {
        issues.push({
          code: "SOURCE_BYTES_MISMATCH",
          caseId: caseRecord.id,
          sourcePath: caseRecord.source,
          detail: `Expected ${expected.bytes} UTF-8 bytes for "${caseRecord.source}", observed ${actualBytes}.`,
        });
      }
      if (options.computeSha256Hex) {
        const actualSha256 = options.computeSha256Hex(content);
        if (actualSha256 !== expected.sha256) {
          issues.push({
            code: "SOURCE_SHA256_MISMATCH",
            caseId: caseRecord.id,
            sourcePath: caseRecord.source,
            detail: `Expected SHA-256 ${expected.sha256} for "${caseRecord.source}", observed ${actualSha256}.`,
          });
        }
      }
    }
  }

  return {
    ok: issues.length === 0,
    checkedCases,
    issues,
  };
}

export async function copyExactTsxSource(options: {
  readonly source: string | undefined;
  readonly clipboard?: ClipboardWriterLike | null;
  readonly fallbackTarget?: SelectableTextTargetLike | null;
}): Promise<CopyTsxOutcome> {
  if (typeof options.source !== "string" || options.source.length === 0) {
    throw new Error("Cannot copy missing or empty TSX source.");
  }
  if (!options.source.endsWith("\n") || options.source.includes("\r\n")) {
    throw new Error("TSX source failed exact LF trailing-newline integrity check before copy.");
  }

  const charLength = options.source.length;
  const byteLength = utf8ByteLength(options.source);

  if (options.clipboard && typeof options.clipboard.writeText === "function") {
    try {
      await options.clipboard.writeText(options.source);
      return {
        status: "copied",
        message: "TSX copied",
        charLength,
        byteLength,
        endsWithNewline: true,
      };
    } catch {
      // Fall through to deterministic full-range selection fallback when clipboard permission is denied.
    }
  }

  if (options.fallbackTarget) {
    options.fallbackTarget.focus();
    options.fallbackTarget.select?.();
    options.fallbackTarget.setSelectionRange?.(0, charLength);
  }

  return {
    status: "selected-fallback",
    message: "TSX selected. Use your system copy command.",
    charLength,
    byteLength,
    endsWithNewline: true,
  };
}
