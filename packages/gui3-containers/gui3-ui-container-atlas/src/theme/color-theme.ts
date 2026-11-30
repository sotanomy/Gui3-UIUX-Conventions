import { createContext, useContext } from "react";
import type { ColorTheme } from "./appearance";
export type { ColorTheme } from "./appearance";

export const ColorThemeContext = createContext<ColorTheme>("light");
export const useColorTheme = () => useContext(ColorThemeContext);
