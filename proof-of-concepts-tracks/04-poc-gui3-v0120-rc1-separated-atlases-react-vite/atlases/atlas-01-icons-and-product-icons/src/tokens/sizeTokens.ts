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
 * All 30 registered `baseSizes.ts` CSS custom properties (`asCssVariableName` -> `--vscode-<id>`)
 */
export const VSCODE_BASE_SIZE_TOKENS: Record<string, string> = {
  // Body & typographic font ramp (`fontRamp.css` & `baseSizes.ts`)
  '--vscode-bodyFontSize': '13px',
  '--vscode-bodyFontSize-small': '12px',
  '--vscode-bodyFontSize-xSmall': '11px',
  '--vscode-fontSize-heading1': '26px',
  '--vscode-fontSize-heading2': '18px',
  '--vscode-fontSize-heading3': '13px',
  '--vscode-fontSize-body1': '13px',
  '--vscode-fontSize-body2': '11px',
  '--vscode-fontSize-label1': '12px',
  '--vscode-fontSize-label2': '11px',
  '--vscode-fontSize-label3': '10px',

  // Font weights & Codicon sizes
  '--vscode-fontWeight-regular': '400',
  '--vscode-fontWeight-semiBold': '600',
  '--vscode-codiconFontSize': '16px',
  '--vscode-codiconFontSize-compact': '12px',

  // 3-tier corner radius scale (`roundedCorners.css` & `baseSizes.ts`)
  '--vscode-cornerRadius-xSmall': '2px',
  '--vscode-cornerRadius-small': '4px',
  '--vscode-cornerRadius-medium': '6px',
  '--vscode-cornerRadius-large': '8px',
  '--vscode-cornerRadius-xLarge': '12px',
  '--vscode-cornerRadius-circle': '9999px',

  // Border stroke thickness
  '--vscode-strokeThickness': '1px',

  // Registered spacing ramp (`0px` .. `40px`)
  '--vscode-spacing-sizeNone': '0px',
  '--vscode-spacing-size20': '2px',
  '--vscode-spacing-size40': '4px',
  '--vscode-spacing-size60': '6px',
  '--vscode-spacing-size80': '8px',
  '--vscode-spacing-size100': '10px',
  '--vscode-spacing-size120': '12px',
  '--vscode-spacing-size160': '16px',
  '--vscode-spacing-size200': '20px',
  '--vscode-spacing-size240': '24px',
  '--vscode-spacing-size280': '28px',
  '--vscode-spacing-size320': '32px',
  '--vscode-spacing-size360': '36px',
  '--vscode-spacing-size400': '40px',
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
    '--vscode-panels-cornerRadius': `${isCompactDensity ? 0 : panelsRadius}px`,
    '--vscode-primarySideBar-cornerRadius': `${isCompactDensity ? 0 : primaryRadius}px`,
    '--vscode-secondarySideBar-cornerRadius': `${isCompactDensity ? 0 : secondaryRadius}px`,
    '--vscode-editorArea-cornerRadius': `${isCompactDensity ? 0 : editorRadius}px`,
    '--vscode-toolsPanel-cornerRadius': `${isCompactDensity ? 0 : toolsPanelRadius}px`,
    '--vscode-activityBar-cornerRadius': `${isCompactDensity ? 0 : activityBarRadius}px`,
    '--vscode-panels-spacing': `${effectiveSpacing}px`,
    '--modern-ui-floating-card-margin': `${effectiveSpacing}px`,
    '--modern-ui-floating-card-outer-margin': `${effectiveOuterGutter}px`,
    '--modern-ui-floating-card-statusbar-margin': `${effectiveOuterGutter}px`,
    '--modern-ui-connected-tab-cap-radius': '7px',
    '--modern-ui-connected-tab-shoulder-radius': '7px',
  };
};
