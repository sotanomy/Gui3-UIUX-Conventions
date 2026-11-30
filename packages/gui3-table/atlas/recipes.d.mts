import type { RecipeChoice } from './RegisterExample.js';
export function createRecipe(choice: RecipeChoice & {theme?: string; density?: string}): string;
