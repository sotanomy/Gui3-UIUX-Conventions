// @gui3/lint EditorPane specimen: the ESLint and Stylelint rules that report into the workbench Problems panel.
const RULES = [
  ["gui3/valid-icon", "ESLint", "Icon names must exist in the @gui3/icons catalog."],
  ["gui3/primitive-button", "ESLint", "Use @gui3/primitives controls instead of raw button elements."],
  ["gui3/owner-document-portal", "ESLint", "Portals render into the owner document of their trigger."],
  ["gui3/public-host-imports", "ESLint", "Import Code-OSS host services only through @gui3/codeoss-bridge."],
  ["gui3/tokens", "Stylelint", "Colours and geometry come from --gui3-* token roles."],
] as const;
export default function LintPane() {
  return (
    <section className="g3wb-pane" aria-label="Lint rules">
      <p className="g3wb-lede">Run <code>npx gui3-lint</code> or the flat configs <code>@gui3/lint/eslint-config</code> and <code>@gui3/lint/stylelint-config</code>.</p>
      <table className="g3wb-table">
        <thead><tr><th scope="col">Rule</th><th scope="col">Engine</th><th scope="col">Checks</th></tr></thead>
        <tbody>{RULES.map(([id, engine, text]) => <tr key={id}><td><code>{id}</code></td><td>{engine}</td><td>{text}</td></tr>)}</tbody>
      </table>
    </section>
  );
}
