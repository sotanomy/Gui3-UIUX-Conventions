export {
  ICON_ID,
  ICON_SLUGS,
  ICON_CODEPOINTS,
  ICON_COUNT,
  COMMERCIAL_ICON_COUNT,
  type IconId,
} from "./icon-ids.js";

export {
  Gui3Icon,
  isValidIconId,
  type Gui3IconProps,
  type Gui3IconSlot,
  type Gui3IconSizePx,
  type Gui3IconTone,
  type Gui3IconCommand,
} from "./Gui3Icon.js";

export {
  ATLAS_ICON_SLOT_PX,
  ATLAS_ICON_SLOT_TOKENS,
  ATLAS_FONT_PROVENANCE,
  ATLAS_ACTION_ICONS,
  N07_ICON_ADAPTER_SELECTORS,
  resolveIconMetadata,
  extractCssGlyphEscape,
  buildPortableAtlasIconCss,
  verifyAtlasIcons,
  type AtlasActionIconSpec,
  type ResolvedIconMetadata,
  type IconVerificationIssue,
  type AtlasIconVerificationResult,
} from "./atlas-icon-map.js";
