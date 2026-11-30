import glyphs from "./codicons.json";
export type IconName = keyof typeof glyphs;
export function Codicon({
  name,
  size = 16,
}: {
  name: IconName;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={glyphs[name].viewBox}
      width={size}
      height={size}
      fill="currentColor"
      className="codicon"
      dangerouslySetInnerHTML={{ __html: glyphs[name].body }}
    />
  );
}
