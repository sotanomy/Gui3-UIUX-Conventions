// ESLint Automated Gate for RSX-Shaped IPO React Component Standard v1.0 + Modern Web Guidance
import tseslint from "typescript-eslint";
import reactPlugin from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";

export default tseslint.config({
  files: ["src/**/*.tsx"],
  ignores: ["src/regions/CommandPaletteDialog.tsx"], // Isolated shell <dialog> adapter boundary
  plugins: {
    react: reactPlugin,
    "react-hooks": reactHooks,
  },
  rules: {
    "@typescript-eslint/strict-boolean-expressions": [
      "error",
      { allowString: false, allowNumber: false, allowNullableObject: false, allowNullableBoolean: false },
    ],
    "react/jsx-props-no-spreading": "error",
    "react/no-array-index-key": "error",
    "react/no-unstable-nested-components": ["error", { allowAsProps: false }],
  },
});
