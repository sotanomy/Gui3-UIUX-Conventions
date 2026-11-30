// Exact paths from Codicon & Code-OSS App Icon Atlas v2.0.0. See third-party notices.
const commandGlyphs = {
  graph: "M112 1048H1124V976H152V0H76V1012ZM224 864V264L264 224H412L452 264V864L412 900H264ZM376 824V300H300V824ZM824 112V864L864 900H1012L1052 864V112L1012 76H864ZM976 148V824H900V148ZM524 864V412L564 376H712L752 412V864L712 900H564ZM676 824V448H600V824Z",
  previous: "M444 600 772 924 724 972 376 620V576L724 224L772 272Z", // chevron-left
  next: "M756 600 428 276 476 228 824 580V624L476 976L428 928Z", // chevron-right
} as const;
export function TableCommandIcon({
  name,
}: {
  name: keyof typeof commandGlyphs;
}) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 1200 1200"
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      <path d={commandGlyphs[name]} />
    </svg>
  );
}
