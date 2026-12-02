import { ICON_CODEPOINTS, ICON_ID, ICON_SLUGS, type IconId } from "./icon-ids.js";
import { isValidIconId, type Gui3IconSlot } from "./Gui3Icon.js";

export const ATLAS_ICON_SLOT_PX: Readonly<Record<Gui3IconSlot, 24 | 16 | 12 | 14>> = Object.freeze({
  activity: 24,
  standard: 16,
  compact: 12,
  status: 14,
});

export const ATLAS_ICON_SLOT_TOKENS: Readonly<Record<Gui3IconSlot, string>> = Object.freeze({
  activity: "--gui3-activity-icon-size",
  standard: "--gui3-icon-size",
  compact: "--gui3-icon-compact-size",
  status: "--gui3-icon-status-size",
});

export const ATLAS_FONT_PROVENANCE = Object.freeze({
  atlasVersion: "6.5.2",
  artworkBaseline: "6.5.0",
  fontFamily: "AtlasCustomIcons",
  fallbackFontFamily: "codicon",
  woff2Path: "src/atlas-icons/custom-icons.woff2",
  woff2Bytes: 107884,
  woff2Sha256: "11afe0918fdfbebcb41df13f8101963e670d6dbef14e54106ecc50bf3e1b7895",
  fontZipTitle: "gui3-app-icon-atlas-v6.5.2-font.zip",
  fontZipDriveId: "1681goTfVfPbeIB-0RGF_6uuCmYMHBGyP",
  fontZipBytes: 1058689,
  fontZipSha256: "841f83194c7e7db17c3b7955488a2161dd763babe4756763d5ac7bca65f61cc2",
  sourceZipTitle: "gui3-app-icon-atlas-v6.5.2-source.zip",
  sourceZipDriveId: "11h-pIQIbJJVbdiSzL6-D4XBZj3A5ENzs",
  sourceZipBytes: 1779844,
  sourceZipSha256: "ab82c6d293929e6c7fb98e09da33ed60c6c24c0d71b7993b62f4b05a1a4b8b63",
  woff2MatchesAcrossFontAndSourceZips: true,
  customIconsCssPath: "src/atlas-icons/custom-icons.css",
  customIconsCssBytes: 481793,
  customIconsCssSha256: "7665a6c1b11eaa2dfe1b85aaa049d736fd075efc601ef893e45dacc6410dfbca",
  iconCssPath: "src/atlas-icons/icon.css",
  iconCssBytes: 2129,
  iconCssSha256: "11f79a6f800413b589108ef2dd7f669f77c885da3f2969946403736b3ccdf9ad",
  noticesPath: "src/atlas-icons/THIRD-PARTY-NOTICES.md",
  noticesBytes: 1358,
  noticesSha256: "71e0f97265850cbd7f275957c4ba8f567467b27d312cdfb210c973a565289b37",
});

export interface AtlasActionIconSpec {
  readonly actionId: string;
  readonly iconKey: keyof typeof ICON_ID;
  readonly iconId: IconId;
  readonly slug: string;
  readonly codepoint: number;
  readonly codepointHex: string;
  readonly slot: Gui3IconSlot;
  readonly slotPx: 24 | 16 | 12 | 14;
  readonly slotToken: string;
  readonly accessibleName: string;
  readonly nameOwner: "control" | "status-text" | "heading";
  readonly region: "A-titlebar" | "B-activity-rail" | "C-sidebar" | "D-editor" | "E-inspector" | "F-statusbar";
}

function defineActionIcon(
  actionId: string,
  iconKey: keyof typeof ICON_ID,
  slot: Gui3IconSlot,
  accessibleName: string,
  nameOwner: AtlasActionIconSpec["nameOwner"],
  region: AtlasActionIconSpec["region"],
): AtlasActionIconSpec {
  const iconId = ICON_ID[iconKey];
  const slug = ICON_SLUGS[iconId];
  const codepoint = ICON_CODEPOINTS[iconId];
  return Object.freeze({
    actionId,
    iconKey,
    iconId,
    slug,
    codepoint,
    codepointHex: "0x" + codepoint.toString(16).toUpperCase(),
    slot,
    slotPx: ATLAS_ICON_SLOT_PX[slot],
    slotToken: ATLAS_ICON_SLOT_TOKENS[slot],
    accessibleName,
    nameOwner,
    region,
  });
}

export const ATLAS_ACTION_ICONS: Readonly<Record<string, AtlasActionIconSpec>> = Object.freeze({
  conventionsGroup: defineActionIcon("conventionsGroup", "FILES", "activity", "Conventions", "control", "B-activity-rail"),
  reviewGroup: defineActionIcon("reviewGroup", "INSPECT", "activity", "Review", "control", "B-activity-rail"),
  findStateCommand: defineActionIcon("findStateCommand", "SEARCH", "standard", "Find state", "control", "A-titlebar"),
  findStateView: defineActionIcon("findStateView", "SEARCH", "standard", "Find a state", "control", "C-sidebar"),
  filterInputDecorator: defineActionIcon("filterInputDecorator", "SEARCH", "standard", "Filter cases and states", "control", "C-sidebar"),
  clearFilterCompact: defineActionIcon("clearFilterCompact", "CLOSE", "compact", "Clear filter", "control", "C-sidebar"),
  browseCasesView: defineActionIcon("browseCasesView", "LIST_TREE", "standard", "Browse cases", "control", "C-sidebar"),
  pinnedStateView: defineActionIcon("pinnedStateView", "PINNED", "standard", "Pinned state", "control", "C-sidebar"),
  visitedStatesView: defineActionIcon("visitedStatesView", "HISTORY", "standard", "Visited states", "control", "C-sidebar"),
  n07ViewChooser: defineActionIcon("n07ViewChooser", "CHEVRON_DOWN", "standard", "Choose {group} view", "control", "C-sidebar"),
  n07OverflowControl: defineActionIcon("n07OverflowControl", "ELLIPSIS", "standard", "More views", "control", "C-sidebar"),
  n07ChooserPin: defineActionIcon("n07ChooserPin", "PIN", "standard", "Pin {view}", "control", "C-sidebar"),
  n07ChooserPinned: defineActionIcon("n07ChooserPinned", "PINNED", "standard", "Unpin {view}", "control", "C-sidebar"),
  caseHeaderBook: defineActionIcon("caseHeaderBook", "BOOK", "standard", "Active case title", "heading", "D-editor"),
  pinStateAction: defineActionIcon("pinStateAction", "PIN", "standard", "Pin state", "control", "D-editor"),
  unpinStateAction: defineActionIcon("unpinStateAction", "PINNED", "standard", "Unpin state", "control", "D-editor"),
  liveSpecimenTab: defineActionIcon("liveSpecimenTab", "EYE", "standard", "Live specimen", "control", "D-editor"),
  tsxSourceTab: defineActionIcon("tsxSourceTab", "CODE", "standard", "TSX source", "control", "D-editor"),
  copyTsxAction: defineActionIcon("copyTsxAction", "COPY", "standard", "Copy TSX", "control", "D-editor"),
  specimenSettingsTrigger: defineActionIcon("specimenSettingsTrigger", "SETTINGS_GEAR", "standard", "Track settings", "control", "D-editor"),
  inspectorFollowHeader: defineActionIcon("inspectorFollowHeader", "INSPECT", "standard", "State inspector", "heading", "E-inspector"),
  inspectorPinnedHeader: defineActionIcon("inspectorPinnedHeader", "PINNED", "standard", "Pinned inspector", "heading", "E-inspector"),
  releasePinAction: defineActionIcon("releasePinAction", "PIN", "standard", "Release pin", "control", "E-inspector"),
  statusRegistrySummary: defineActionIcon("statusRegistrySummary", "BOOK", "status", "3 cases · 11 states", "status-text", "F-statusbar"),
});

export const N07_ICON_ADAPTER_SELECTORS: Readonly<Record<string, string>> = Object.freeze({
  ".gui3-nested-more": "chevron-down",
  ".gui3-nested-overflow": "ellipsis",
  "[data-atlas-overflow=\"true\"]": "ellipsis",
  ".gui3-nested-pin": "pin",
  ".gui3-nested-pin[aria-pressed=\"true\"]": "pinned",
  "[data-part=\"trigger\"]": "settings-gear",
});

export interface ResolvedIconMetadata {
  readonly requestedId: number;
  readonly resolvedId: IconId;
  readonly slug: string;
  readonly codepoint: number;
  readonly codepointHex: string;
  readonly isFallback: boolean;
}

export function resolveIconMetadata(iconId: number): ResolvedIconMetadata {
  const valid = isValidIconId(iconId);
  const resolvedId = (valid ? iconId : 0) as IconId;
  const codepoint = ICON_CODEPOINTS[resolvedId];
  return {
    requestedId: iconId,
    resolvedId,
    slug: ICON_SLUGS[resolvedId],
    codepoint,
    codepointHex: "0x" + codepoint.toString(16).toUpperCase(),
    isFallback: !valid,
  };
}

export interface IconVerificationIssue {
  readonly code:
    | "INVALID_ICON_ID"
    | "UNKNOWN_ICON_SLUG"
    | "SLUG_MISMATCH"
    | "MISSING_CSS_GLYPH"
    | "CODEPOINT_MISMATCH"
    | "UNRESOLVED_RELATIVE_FONT_URL"
    | "WOFF2_SHA256_MISMATCH"
    | "SLOT_PX_MISMATCH";
  readonly target: string;
  readonly detail: string;
}

export interface AtlasIconVerificationResult {
  readonly ok: boolean;
  readonly checkedCount: number;
  readonly issues: readonly IconVerificationIssue[];
}

export function extractCssGlyphEscape(customIconsCss: string, slug: string): string | null {
  const escapedSlug = slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ruleRegex = new RegExp(
    `\\.codicon-${escapedSlug}::before(?:\\s*,[^\\{]*)?\\s*\\{\\s*content:\\s*"([^"]+)"`,
    "m",
  );
  const match = ruleRegex.exec(customIconsCss);
  return match ? match[1] : null;
}

export function buildPortableAtlasIconCss(
  customIconsCss: string,
  woff2Base64: string,
  selectorSlugOverrides: Readonly<Record<string, string>> = N07_ICON_ADAPTER_SELECTORS,
  scopeSelector = ".gui3-root",
): string {
  if (!woff2Base64 || woff2Base64.trim().length === 0) {
    throw new Error("Missing WOFF2 base64 payload for portable AtlasCustomIcons stylesheet.");
  }
  const inlined = customIconsCss.replace(
    /url\("\.\/custom-icons\.woff2"\)\s*format\("woff2"\),\s*url\("\.\/custom-icons\.ttf"\)\s*format\("truetype"\)/g,
    `url("data:font/woff2;base64,${woff2Base64}") format("woff2")`,
  );
  if (inlined.includes("./custom-icons.")) {
    throw new Error("Relative icon URL remained in portable AtlasCustomIcons stylesheet.");
  }
  let adapterRules = "";
  for (const [selector, slug] of Object.entries(selectorSlugOverrides)) {
    if (!ICON_SLUGS.includes(slug)) {
      throw new Error(`Unknown GUI3 6.5.2 icon slug "${slug}" for selector "${selector}".`);
    }
    const glyphEscape = extractCssGlyphEscape(inlined, slug);
    if (!glyphEscape) {
      throw new Error(`Missing CSS glyph rule for slug "${slug}" (${selector}).`);
    }
    adapterRules +=
      `${scopeSelector} ${selector} > svg{display:none}` +
      `${scopeSelector} ${selector}::before{font:normal var(--gui3-icon-size) / 1 var(--gui3-font-icon);content:"${glyphEscape}"}\n`;
  }
  return inlined + "\n" + adapterRules;
}

export function verifyAtlasIcons(options: {
  readonly customIconsCss: string;
  readonly actionIcons?: Readonly<Record<string, { iconId: number; slug: string; slot: Gui3IconSlot; slotPx: number }>>;
  readonly adapterSelectors?: Readonly<Record<string, string>>;
  readonly requireInlinedFontUrl?: boolean;
  readonly observedWoff2Sha256?: string;
}): AtlasIconVerificationResult {
  const issues: IconVerificationIssue[] = [];
  const actions = options.actionIcons ?? ATLAS_ACTION_ICONS;
  const adapters = options.adapterSelectors ?? N07_ICON_ADAPTER_SELECTORS;
  let checkedCount = 0;

  if (options.observedWoff2Sha256 !== undefined && options.observedWoff2Sha256 !== ATLAS_FONT_PROVENANCE.woff2Sha256) {
    issues.push({
      code: "WOFF2_SHA256_MISMATCH",
      target: ATLAS_FONT_PROVENANCE.woff2Path,
      detail: `Expected WOFF2 SHA-256 ${ATLAS_FONT_PROVENANCE.woff2Sha256}, observed ${options.observedWoff2Sha256}.`,
    });
  }

  if (options.requireInlinedFontUrl && options.customIconsCss.includes("./custom-icons.")) {
    issues.push({
      code: "UNRESOLVED_RELATIVE_FONT_URL",
      target: "custom-icons.css",
      detail: "Portable CSS still references relative ./custom-icons.* font URL.",
    });
  }

  for (const [key, spec] of Object.entries(actions)) {
    checkedCount += 1;
    const expectedSlotPx = ATLAS_ICON_SLOT_PX[spec.slot];
    if (spec.slotPx !== expectedSlotPx) {
      issues.push({
        code: "SLOT_PX_MISMATCH",
        target: key,
        detail: `Slot "${spec.slot}" must use ${expectedSlotPx}px, found ${spec.slotPx}px.`,
      });
    }
    if (!isValidIconId(spec.iconId)) {
      issues.push({
        code: "INVALID_ICON_ID",
        target: key,
        detail: `Icon ID ${String(spec.iconId)} is outside valid 0..${ICON_SLUGS.length - 1} range.`,
      });
      continue;
    }
    const canonicalSlug = ICON_SLUGS[spec.iconId];
    if (canonicalSlug !== spec.slug) {
      issues.push({
        code: "SLUG_MISMATCH",
        target: key,
        detail: `Icon ID ${spec.iconId} resolves to "${canonicalSlug}", not "${spec.slug}".`,
      });
    }
    const cssEscape = extractCssGlyphEscape(options.customIconsCss, spec.slug);
    if (!cssEscape) {
      issues.push({
        code: "MISSING_CSS_GLYPH",
        target: key,
        detail: `No .codicon-${spec.slug}::before glyph rule found in custom-icons.css.`,
      });
    } else {
      const hex = cssEscape.startsWith("\\") ? Number.parseInt(cssEscape.slice(1), 16) : cssEscape.codePointAt(0);
      if (hex !== ICON_CODEPOINTS[spec.iconId]) {
        issues.push({
          code: "CODEPOINT_MISMATCH",
          target: key,
          detail: `Expected codepoint ${ICON_CODEPOINTS[spec.iconId]}, CSS has ${String(hex)}.`,
        });
      }
    }
  }

  for (const [selector, slug] of Object.entries(adapters)) {
    checkedCount += 1;
    if (!ICON_SLUGS.includes(slug)) {
      issues.push({
        code: "UNKNOWN_ICON_SLUG",
        target: selector,
        detail: `Adapter slug "${slug}" is not registered in GUI3 Icon Atlas 6.5.2.`,
      });
      continue;
    }
    const cssEscape = extractCssGlyphEscape(options.customIconsCss, slug);
    if (!cssEscape) {
      issues.push({
        code: "MISSING_CSS_GLYPH",
        target: selector,
        detail: `Adapter slug "${slug}" has no .codicon-${slug}::before rule in custom-icons.css.`,
      });
    }
  }

  return {
    ok: issues.length === 0,
    checkedCount,
    issues,
  };
}
