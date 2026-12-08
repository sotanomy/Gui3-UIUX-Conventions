// vscode-gui3-icons · the product icon theme as data (the extension itself is declared in package.json).
import theme from '../vscode-product-icon-theme.json' with { type: 'json' };

export { theme };
export const ICON_IDS = Object.freeze(Object.keys(theme.iconDefinitions));
