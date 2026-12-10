/**
 * Exact VS Code 1.150.0 Registered Size, Corner-Radius, Stroke & Spacing Tokens
 * (`src/vs/platform/theme/common/sizes/baseSizes.ts`, `semanticSizes.ts`, `workbenchSizeService.ts`,
 * and CodeOSS-UIUX-Cores `UXB-THM-016`).
 */

export interface SizeCustomizationsInput {
  panelsCornerRadius: number;
  panelsSpacing: number;
  primarySideBarCornerRadius?: number;
  secondarySideBarCornerRadius?: number;
  editorAreaCornerRadius?: number;
  toolsPanelCornerRadius?: number;
  activityBarCornerRadius?: number;
}

export const clampCornerRadiusToken = (val: number): number =>
  Math.max(0, Math.min(8, Math.round(val)));

export const clampPanelSpacingToken = (val: number): number =>
  Math.max(0, Math.min(16, Math.round(val)));

/**
 * All 30 registered `baseSizes.ts` CSS custom properties (`asCssVariableName` -> `--gui3-wb-<id>`)
 */
export const VSCODE_BASE_SIZE_TOKENS: Record<string, string> = {
  // Body & typographic font ramp (`fontRamp.css` & `baseSizes.ts`)
  '--gui3-wb-bodyFontSize': '13px',
  '--gui3-wb-bodyFontSize-small': '12px',
  '--gui3-wb-bodyFontSize-xSmall': '11px',
  '--gui3-wb-fontSize-heading1': '26px',
  '--gui3-wb-fontSize-heading2': '18px',
  '--gui3-wb-fontSize-heading3': '13px',
  '--gui3-wb-fontSize-body1': '13px',
  '--gui3-wb-fontSize-body2': '11px',
  '--gui3-wb-fontSize-label1': '12px',
  '--gui3-wb-fontSize-label2': '11px',
  '--gui3-wb-fontSize-label3': '10px',

  // Font weights & Codicon sizes
  '--gui3-wb-fontWeight-regular': '400',
  '--gui3-wb-fontWeight-semiBold': '600',
  '--gui3-wb-codiconFontSize': '16px',
  '--gui3-wb-codiconFontSize-compact': '12px',

  // 3-tier corner radius scale (`roundedCorners.css` & `baseSizes.ts`)
  '--gui3-wb-cornerRadius-xSmall': '2px',
  '--gui3-wb-cornerRadius-small': '4px',
  '--gui3-wb-cornerRadius-medium': '6px',
  '--gui3-wb-cornerRadius-large': '8px',
  '--gui3-wb-cornerRadius-xLarge': '12px',
  '--gui3-wb-cornerRadius-circle': '9999px',

  // Border stroke thickness
  '--gui3-wb-strokeThickness': '1px',

  // Registered spacing ramp (`0px` .. `40px`)
  '--gui3-wb-spacing-sizeNone': '0px',
  '--gui3-wb-spacing-size20': '2px',
  '--gui3-wb-spacing-size40': '4px',
  '--gui3-wb-spacing-size60': '6px',
  '--gui3-wb-spacing-size80': '8px',
  '--gui3-wb-spacing-size100': '10px',
  '--gui3-wb-spacing-size120': '12px',
  '--gui3-wb-spacing-size160': '16px',
  '--gui3-wb-spacing-size200': '20px',
  '--gui3-wb-spacing-size240': '24px',
  '--gui3-wb-spacing-size280': '28px',
  '--gui3-wb-spacing-size320': '32px',
  '--gui3-wb-spacing-size360': '36px',
  '--gui3-wb-spacing-size400': '40px',
};

/**
 * Resolves all 36 `baseSizes.ts` + `semanticSizes.ts` (`UXB-THM-016` `workbench.sizeCustomizations`)
 * CSS custom properties plus Modern UI derived `--modern-ui-*` layout tokens.
 * Note: Per `UXB-THM-016` & `floatingPanels.css`, compact layouts always keep `0px` gaps & square `0px` cards,
 * and joined edges (e.g. ActivityBar <-> Primary SideBar seam) stay `0px` square.
 */
export const resolveWorkbenchSizeTokens = (
  input: SizeCustomizationsInput,
  isCompactDensity: boolean
): Record<string, string> => {
  const panelsRadius = clampCornerRadiusToken(input.panelsCornerRadius);
  const panelsSpacing = clampPanelSpacingToken(input.panelsSpacing);

  const primaryRadius =
    input.primarySideBarCornerRadius !== undefined
      ? clampCornerRadiusToken(input.primarySideBarCornerRadius)
      : panelsRadius;
  const secondaryRadius =
    input.secondarySideBarCornerRadius !== undefined
      ? clampCornerRadiusToken(input.secondarySideBarCornerRadius)
      : panelsRadius;
  const editorRadius =
    input.editorAreaCornerRadius !== undefined
      ? clampCornerRadiusToken(input.editorAreaCornerRadius)
      : panelsRadius;
  const toolsPanelRadius =
    input.toolsPanelCornerRadius !== undefined
      ? clampCornerRadiusToken(input.toolsPanelCornerRadius)
      : panelsRadius;
  const activityBarRadius =
    input.activityBarCornerRadius !== undefined
      ? clampCornerRadiusToken(input.activityBarCornerRadius)
      : primaryRadius;

  const effectiveSpacing = isCompactDensity ? 0 : panelsSpacing;
  const effectiveOuterGutter = isCompactDensity ? 0 : 4;

  return {
    ...VSCODE_BASE_SIZE_TOKENS,
    '--gui3-wb-panels-cornerRadius': `${isCompactDensity ? 0 : panelsRadius}px`,
    '--gui3-wb-primarySideBar-cornerRadius': `${isCompactDensity ? 0 : primaryRadius}px`,
    '--gui3-wb-secondarySideBar-cornerRadius': `${isCompactDensity ? 0 : secondaryRadius}px`,
    '--gui3-wb-editorArea-cornerRadius': `${isCompactDensity ? 0 : editorRadius}px`,
    '--gui3-wb-toolsPanel-cornerRadius': `${isCompactDensity ? 0 : toolsPanelRadius}px`,
    '--gui3-wb-activityBar-cornerRadius': `${isCompactDensity ? 0 : activityBarRadius}px`,
    '--gui3-wb-panels-spacing': `${effectiveSpacing}px`,
    '--modern-ui-floating-card-margin': `${effectiveSpacing}px`,
    '--modern-ui-floating-card-outer-margin': `${effectiveOuterGutter}px`,
    '--modern-ui-floating-card-statusbar-margin': `${effectiveOuterGutter}px`,
    '--modern-ui-connected-tab-cap-radius': '7px',
    '--modern-ui-connected-tab-shoulder-radius': '7px',
  };
};
