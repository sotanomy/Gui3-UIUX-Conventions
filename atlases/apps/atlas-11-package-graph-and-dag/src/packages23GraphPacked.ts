// Grounded 23 @gui3/* Packages Catalog & Topological DAG (v0.11.0 -> v0.12.0)
export interface Gui3PackageNode {
  readonly nodeId: string;
  readonly name: string;
  readonly versionV011: string;
  readonly targetV012: string;
  readonly directory: string;
  readonly group: string;
  readonly wave: number;
  readonly homeAtlas: string;
  readonly status: string;
  readonly publicExports: readonly string[];
  readonly packageSha256: string;
  readonly tarballFiles: number;
  readonly deps: readonly string[];
}

export const GUI3_PACKAGES_23: readonly Gui3PackageNode[] = [
  {
    "nodeId": "N17",
    "name": "@gui3/atlas-framework",
    "versionV011": "0.1.0-alpha.1",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-atlas-framework",
    "group": "workbench",
    "wave": 5,
    "homeAtlas": "All 6 Atlases",
    "status": "Selected working alpha",
    "publicExports": [
      ".",
      "./casebook",
      "./component-atlas",
      "./contracts/01-workbench-contract.json",
      "./contracts/02-engineering-contract.json",
      "./package.json",
      "./registry",
      "./specimens/engineering",
      "./specimens/workbench",
      "./styles.css"
    ],
    "packageSha256": "586562476e5bc697",
    "tarballFiles": 41,
    "deps": [
      "@gui3/tokens",
      "@gui3/icons",
      "@gui3/containers",
      "@gui3/workbench"
    ]
  },
  {
    "nodeId": "N11",
    "name": "@gui3/charts",
    "versionV011": "0.1.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-charts",
    "group": "engines",
    "wave": 3,
    "homeAtlas": "Atlas-05",
    "status": "Mature pin",
    "publicExports": [
      ".",
      "./AreaChart",
      "./BarChart",
      "./Heatmap",
      "./LineChart",
      "./ScatterChart",
      "./Sparkline",
      "./echarts-options",
      "./node.graph.json",
      "./package.json",
      "./registry",
      "./registry/charts.registry.json",
      "./registry/charts.registry.schema.json",
      "./registry/node.graph.schema.json",
      "./styles.css"
    ],
    "packageSha256": "c549f18e24f04291",
    "tarballFiles": 9,
    "deps": [
      "@gui3/tokens",
      "@gui3/containers",
      "@gui3/echarts-offline-bridge"
    ]
  },
  {
    "nodeId": "N07",
    "name": "@gui3/containers",
    "versionV011": "0.2.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-containers",
    "group": "ux-ui",
    "wave": 2,
    "homeAtlas": "Atlas-03",
    "status": "Selected working alpha",
    "publicExports": [
      ".",
      "./package.json",
      "./registry",
      "./registry/containers.registry.json",
      "./styles.css"
    ],
    "packageSha256": "634a9cb25eadbf68",
    "tarballFiles": 5,
    "deps": [
      "@gui3/tokens",
      "@gui3/icons",
      "@gui3/ux-core",
      "@gui3/primitives"
    ]
  },
  {
    "nodeId": "N11a",
    "name": "@gui3/echarts-offline-bridge",
    "versionV011": "5.6.1",
    "targetV012": "5.6.2",
    "directory": "packages/gui3-echarts-offline-bridge",
    "group": "engines",
    "wave": 2,
    "homeAtlas": "Atlas-05",
    "status": "Scoped SVG acceptance",
    "publicExports": [
      ".",
      "./package.json"
    ],
    "packageSha256": "afce9a2ee455003f",
    "tarballFiles": 16,
    "deps": [
      "@gui3/tokens"
    ]
  },
  {
    "nodeId": "N09",
    "name": "@gui3/forms",
    "versionV011": "0.1.0-alpha.2",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-forms",
    "group": "ux-ui",
    "wave": 3,
    "homeAtlas": "Atlas-04",
    "status": "Selected working alpha",
    "publicExports": [
      ".",
      "./ArrayField",
      "./HexAddressField",
      "./InspectorRow",
      "./NumericField",
      "./PropertyInspector",
      "./SchemaForm",
      "./ValidationSummary",
      "./package.json",
      "./registry",
      "./registry/forms.registry.json",
      "./schema",
      "./styles.css",
      "./validation"
    ],
    "packageSha256": "b264a9379ccf2419",
    "tarballFiles": 5,
    "deps": [
      "@gui3/tokens",
      "@gui3/primitives",
      "@gui3/containers"
    ]
  },
  {
    "nodeId": "N04",
    "name": "@gui3/lint",
    "versionV011": "0.1.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-lint",
    "group": "assets",
    "wave": 1,
    "homeAtlas": "Atlas-06",
    "status": "Mature pin",
    "publicExports": [
      ".",
      "./eslint",
      "./eslint-config",
      "./registry",
      "./stylelint",
      "./stylelint-config"
    ],
    "packageSha256": "ef6cf2f4bd91dd9d",
    "tarballFiles": 14,
    "deps": [
      "@gui3/standards",
      "@gui3/tokens"
    ]
  },
  {
    "nodeId": "N06",
    "name": "@gui3/primitives",
    "versionV011": "0.1.0-alpha.2",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-primitives",
    "group": "ux-ui",
    "wave": 2,
    "homeAtlas": "Atlas-04",
    "status": "Selected working alpha",
    "publicExports": [
      ".",
      "./Badge",
      "./Button",
      "./ButtonGroup",
      "./CloseButton",
      "./Combobox",
      "./CopyButton",
      "./DropdownButton",
      "./HoverCard",
      "./IconButton",
      "./Input",
      "./Kbd",
      "./Popover",
      "./SegmentedButton",
      "./Select",
      "./Skeleton",
      "./SplitButton",
      "./ToggleButton",
      "./Tooltip",
      "./package.json",
      "./registry",
      "./registry/primitives.registry.json",
      "./styles.css"
    ],
    "packageSha256": "2fe4ae5fa609c3d8",
    "tarballFiles": 9,
    "deps": [
      "@gui3/tokens",
      "@gui3/icons",
      "@gui3/ux-core"
    ]
  },
  {
    "nodeId": "N13",
    "name": "@gui3/qa",
    "versionV011": "0.1.0-alpha.1",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-qa",
    "group": "tooling",
    "wave": 2,
    "homeAtlas": "Atlas-06",
    "status": "Selected working alpha",
    "publicExports": [
      ".",
      "./a11y",
      "./browser",
      "./contrast",
      "./fixtures",
      "./geometry",
      "./host",
      "./matrix",
      "./node.graph.json",
      "./package.json",
      "./report",
      "./styles.css",
      "./visual"
    ],
    "packageSha256": "af1ad29b20490988",
    "tarballFiles": 12,
    "deps": [
      "@gui3/standards",
      "@gui3/tokens",
      "@gui3/lint"
    ]
  },
  {
    "nodeId": "N01",
    "name": "@gui3/standards",
    "versionV011": "0.4.1",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-standards",
    "group": "assets",
    "wave": 0,
    "homeAtlas": "Atlas-06",
    "status": "Mature pin",
    "publicExports": [
      "./node.graph.json",
      "./pro-desktop-checklist.json",
      "./workbench.json"
    ],
    "packageSha256": "5252fa9c5cb109fc",
    "tarballFiles": 25,
    "deps": [
      "@gui3/graph"
    ]
  },
  {
    "nodeId": "N10",
    "name": "@gui3/table",
    "versionV011": "0.1.0-alpha.2",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-table",
    "group": "engines",
    "wave": 3,
    "homeAtlas": "Atlas-02",
    "status": "Selected working alpha",
    "publicExports": [
      ".",
      "./node.graph.json",
      "./package.json",
      "./registry/node.graph.schema.json",
      "./registry/table.registry.json",
      "./registry/table.registry.schema.json",
      "./styles.css"
    ],
    "packageSha256": "cfb6ca762f6e8dd4",
    "tarballFiles": 9,
    "deps": [
      "@gui3/tokens",
      "@gui3/icons",
      "@gui3/primitives",
      "@gui3/containers"
    ]
  },
  {
    "nodeId": "N03",
    "name": "@gui3/tokens",
    "versionV011": "0.4.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-tokens",
    "group": "assets",
    "wave": 1,
    "homeAtlas": "Atlas-06",
    "status": "Mature pin",
    "publicExports": [
      ".",
      "./geometry.dtcg.json",
      "./package.json",
      "./palette.dtcg.json",
      "./profiles",
      "./registry",
      "./registry/tokens.registry.json",
      "./tokens.css"
    ],
    "packageSha256": "328e139353fd61fa",
    "tarballFiles": 20,
    "deps": [
      "@gui3/standards"
    ]
  },
  {
    "nodeId": "N08",
    "name": "@gui3/tree",
    "versionV011": "0.1.0-alpha.1",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-tree",
    "group": "ux-ui",
    "wave": 3,
    "homeAtlas": "Atlas-06",
    "status": "Selected working alpha",
    "publicExports": [
      ".",
      "./node.graph.json",
      "./package.json",
      "./registry",
      "./registry/tree.registry.json",
      "./styles.css"
    ],
    "packageSha256": "12fb2dd9c6d5ff4b",
    "tarballFiles": 8,
    "deps": [
      "@gui3/tokens",
      "@gui3/icons",
      "@gui3/ux-core",
      "@gui3/containers"
    ]
  },
  {
    "nodeId": "N05",
    "name": "@gui3/ux-core",
    "versionV011": "0.1.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-ux-core",
    "group": "ux-ui",
    "wave": 2,
    "homeAtlas": "Atlas-04",
    "status": "Mature pin",
    "publicExports": [
      ".",
      "./dom",
      "./icons",
      "./icons/commercial",
      "./package.json",
      "./registry",
      "./registry/ux-core.registry.json"
    ],
    "packageSha256": "44d18fb97ed60fcb",
    "tarballFiles": 27,
    "deps": [
      "@gui3/standards",
      "@gui3/tokens",
      "@gui3/icons"
    ]
  },
  {
    "nodeId": "N12",
    "name": "@gui3/patterns",
    "versionV011": "0.1.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-patterns",
    "group": "tooling",
    "wave": 4,
    "homeAtlas": "Atlas-06",
    "status": "Selected working alpha",
    "publicExports": [
      ".",
      "./DiffViewerShell",
      "./EmptyState",
      "./ErrorBoundary",
      "./FilterBarLayout",
      "./LogStreamViewer",
      "./MasterDetail",
      "./SettingsShell",
      "./ToastCenter",
      "./fixtures",
      "./node.graph.json",
      "./package.json",
      "./registry",
      "./registry/patterns.registry.json",
      "./state",
      "./styles.css"
    ],
    "packageSha256": "7896f1fc7dd4eaf6",
    "tarballFiles": 18,
    "deps": [
      "@gui3/tokens",
      "@gui3/primitives",
      "@gui3/containers",
      "@gui3/tree",
      "@gui3/forms"
    ]
  },
  {
    "nodeId": "N00",
    "name": "@gui3/graph",
    "versionV011": "1.0.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-graph",
    "group": "meta",
    "wave": 0,
    "homeAtlas": "Atlas-06",
    "status": "Developer candidate",
    "publicExports": [
      ".",
      "./graph.json",
      "./node.graph.json",
      "./package.json",
      "./registry",
      "./registry/graph.registry.json",
      "./schemas/graph.schema.json",
      "./schemas/node.graph.schema.json",
      "./validate-graph"
    ],
    "packageSha256": "756c23e6ded4ec1d",
    "tarballFiles": 30,
    "deps": []
  },
  {
    "nodeId": "N02",
    "name": "@gui3/icons",
    "versionV011": "6.5.2",
    "targetV012": "6.6.0",
    "directory": "packages/gui3-icons",
    "group": "assets",
    "wave": 0,
    "homeAtlas": "Atlas-01",
    "status": "Developer candidate",
    "publicExports": [
      ".",
      "./font",
      "./fonts",
      "./fonts/custom-icons.css",
      "./fonts/custom-icons.ttf",
      "./fonts/custom-icons.woff2",
      "./glyphs.json",
      "./icon-ids",
      "./icon.css",
      "./iconify-atlas.json",
      "./meta",
      "./node.graph.json",
      "./package.json",
      "./registry",
      "./registry/icons.registry.json",
      "./rust/gui3_icon.rs",
      "./sbom/gui3-icon-atlas-v6.5.0.spdx.json",
      "./svg",
      "./tokens/gui3-icon-tokens.dtcg.json"
    ],
    "packageSha256": "e43e14d697a31423",
    "tarballFiles": 90,
    "deps": [
      "@gui3/standards",
      "@gui3/tokens"
    ]
  },
  {
    "nodeId": "N02b",
    "name": "@gui3/product-icons",
    "versionV011": "6.5.2",
    "targetV012": "6.6.0",
    "directory": "packages/gui3-product-icons",
    "group": "assets",
    "wave": 1,
    "homeAtlas": "Atlas-01",
    "status": "Developer candidate",
    "publicExports": [
      "./node.graph.json",
      "./package.json",
      "./registry",
      "./icons-commercial.json",
      "./product-icon-theme.json"
    ],
    "packageSha256": "45a5288a7e7468ba",
    "tarballFiles": 12,
    "deps": [
      "@gui3/icons",
      "@gui3/tokens"
    ]
  },
  {
    "nodeId": "N19",
    "name": "@gui3/gallery",
    "versionV011": "0.1.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-gallery",
    "group": "tooling",
    "wave": 5,
    "homeAtlas": "Atlas-00 Hub",
    "status": "Developer candidate",
    "publicExports": [
      ".",
      "./llms-full.txt",
      "./node.graph.json",
      "./package.json",
      "./registry",
      "./registry/index.registry.json",
      "./tokens.figma.dtcg.json"
    ],
    "packageSha256": "f7d1615091dd50bf",
    "tarballFiles": 23,
    "deps": [
      "@gui3/atlas-framework",
      "@gui3/icons",
      "@gui3/table",
      "@gui3/charts",
      "@gui3/forms",
      "@gui3/tree",
      "@gui3/patterns"
    ]
  },
  {
    "nodeId": "N07b",
    "name": "@gui3/host-bridge",
    "versionV011": "0.1.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-host-bridge",
    "group": "ux-ui",
    "wave": 2,
    "homeAtlas": "Atlas-03",
    "status": "Developer candidate",
    "publicExports": [
      ".",
      "./mock-host",
      "./node.graph.json",
      "./package.json",
      "./registry",
      "./registry/host-bridge.registry.json",
      "./scope-css"
    ],
    "packageSha256": "6bef22f794b022a9",
    "tarballFiles": 14,
    "deps": [
      "@gui3/standards",
      "@gui3/containers"
    ]
  },
  {
    "nodeId": "N16",
    "name": "@gui3/workbench",
    "versionV011": "0.1.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-workbench",
    "group": "workbench",
    "wave": 4,
    "homeAtlas": "Atlas-03",
    "status": "Developer candidate",
    "publicExports": [
      ".",
      "./fork/core-seams.json",
      "./node.graph.json",
      "./package.json",
      "./registry",
      "./registry/workbench.registry.json",
      "./seam-audit"
    ],
    "packageSha256": "70218943727fae4b",
    "tarballFiles": 13,
    "deps": [
      "@gui3/tokens",
      "@gui3/icons",
      "@gui3/product-icons",
      "@gui3/containers",
      "@gui3/tree",
      "@gui3/patterns",
      "@gui3/host-bridge"
    ]
  },
  {
    "nodeId": "N18",
    "name": "@gui3/workbench-reviewer",
    "versionV011": "0.4.3",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-workbench-reviewer",
    "group": "tooling",
    "wave": 5,
    "homeAtlas": "Atlas-03",
    "status": "Developer candidate",
    "publicExports": [
      ".",
      "./contrast",
      "./data/tokens-registry.json",
      "./data/workbench.json",
      "./geometry",
      "./node.graph.json",
      "./package.json",
      "./registry",
      "./registry/workbench-reviewer.registry.json"
    ],
    "packageSha256": "86cc59f6e649f80b",
    "tarballFiles": 16,
    "deps": [
      "@gui3/tokens",
      "@gui3/standards",
      "@gui3/workbench",
      "@gui3/qa"
    ]
  },
  {
    "nodeId": "N14",
    "name": "@gui3/conventions-coverage",
    "versionV011": "0.1.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-conventions-coverage",
    "group": "tooling",
    "wave": 3,
    "homeAtlas": "Atlas-06",
    "status": "Developer candidate",
    "publicExports": [
      ".",
      "./node.graph.json",
      "./package.json",
      "./reference/r5-cases.json",
      "./registry",
      "./registry/conventions-coverage.registry.json",
      "./rules.json"
    ],
    "packageSha256": "fe432ea2456dd398",
    "tarballFiles": 12,
    "deps": [
      "@gui3/graph",
      "@gui3/standards",
      "@gui3/containers"
    ]
  },
  {
    "nodeId": "N15",
    "name": "@gui3/design-governance",
    "versionV011": "0.1.0",
    "targetV012": "0.13.0",
    "directory": "packages/gui3-design-governance",
    "group": "tooling",
    "wave": 4,
    "homeAtlas": "Atlas-06",
    "status": "Developer candidate",
    "publicExports": [
      ".",
      "./node.graph.json",
      "./package.json",
      "./policy/controls.json",
      "./policy/debt.json",
      "./registry",
      "./registry/design-governance.registry.json",
      "./rules"
    ],
    "packageSha256": "d2c33510020bbc94",
    "tarballFiles": 19,
    "deps": [
      "@gui3/standards",
      "@gui3/tokens",
      "@gui3/lint",
      "@gui3/conventions-coverage"
    ]
  }
];
