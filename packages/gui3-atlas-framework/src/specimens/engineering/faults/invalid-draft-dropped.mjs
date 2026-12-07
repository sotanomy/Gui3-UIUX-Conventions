// Deliberate fault for GOV-COV-001: the property inspector drops the invalid draft instead of preserving it.
// The gate must exit non-zero with ENG-PI-001 or ENG-PI-002 (draft preservation) on property-inspector.
export const component = "property-inspector";
export const rule = "ENG-PI";
export function edit({ fixture }) {
  const invalid = fixture.steps.find(step => step.state === "invalid");
  invalid.draft = null;
  invalid.layoutChange.before.draft = null;
}
