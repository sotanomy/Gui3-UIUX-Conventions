// Three fake components in the plan's Record shape, used to test routing before slots 02 and 03 land.
// `0` is a numeric component id and a numeric state id, so any truthiness check fails these routes.

const state = (id, selector, action, expected, focusBefore, focusAfter) => ({ id, selector, action, expected, focusBefore, focusAfter });

export const records = [
  {
    id: 0,
    title: "Zero Stub",
    package: "@gui3/stub",
    exportName: "ZeroStub",
    region: "stub.zero",
    tsx: "<ZeroStub />",
    states: [
      state(0, '[data-part="zero"]', "Open the route.", "Entity id 0 resolves as a real component and state.", "Route entry", "Zero part"),
      state("second", '[data-part="zero"]', "Press Enter.", "The second state renders.", "Zero part", "Zero part"),
    ],
  },
  {
    id: "alpha-stub",
    title: "Alpha Stub",
    package: "@gui3/stub",
    exportName: "AlphaStub",
    region: "stub.alpha",
    tsx: "<AlphaStub />",
    states: [
      state("ready", '[data-part="alpha"]', "Tab to Alpha.", "Alpha is ready.", "Route entry", "Alpha part"),
      state("chosen", '[data-part="alpha"]', "Press Space.", "Alpha is chosen.", "Alpha part", "Alpha part"),
    ],
  },
  {
    id: "beta-stub",
    title: "Beta Stub",
    package: "@gui3/stub",
    exportName: "BetaStub",
    region: "stub.beta",
    tsx: "<BetaStub />",
    states: [
      state("closed", '[data-part="beta"]', "Tab to Beta.", "Beta is closed.", "Route entry", "Beta trigger"),
      state("open", '[data-part="beta"]', "Press Enter.", "Beta is open.", "Beta trigger", "Beta panel"),
    ],
  },
];
