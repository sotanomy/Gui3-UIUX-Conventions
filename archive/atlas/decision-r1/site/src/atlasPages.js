// Shell destinations live outside the N05 public export registry.
export const primitiveAtlas = {
  id: 'n06-scenarios',
  title: 'N06 Scenario Atlas',
  group: 'Primitives',
  icon: 'layers',
  href: './n06-scenario-atlas.html',
};
export const containerAtlas = {
  id: 'n07-containers',
  title: 'N07 Container Atlas',
  group: 'Containers',
  icon: 'layers',
  href: './n07-container-atlas.html',
};
export const decisionAtlas = {
  id: 'package-decisions',
  title: 'Package Decision Atlas',
  group: 'Developer review',
  icon: 'list-tree',
  href: './package-decision-atlas.html#decisions',
};
export const scrollReview = {
  id: 'n07-keyboard-review',
  title: 'N07 keyboard review',
  group: 'Developer review',
  icon: 'symbol-key',
  href: './n07-keyboard-review.html#preview',
};
export const treeAtlas = {
  id: 'n08-tree',
  title: 'N08 Tree Atlas',
  group: 'Tree',
  icon: 'list-tree',
  href: './n08-tree-atlas.html#collapse',
};
export const formsAtlas = {
  id: 'n09-forms',
  title: 'N09 Forms Atlas',
  group: 'Developer review',
  icon: 'settings-gear',
  href: './n09-forms-atlas.html',
};
export const tableAtlas = {
  id: 'n10-table',
  title: 'N10 Table Atlas',
  group: 'Developer review',
  icon: 'grid',
  href: './n10-table-atlas.html',
};
export const chartsAtlas = {
  id: 'n11-charts',
  title: 'N11 Charts Atlas',
  group: 'Developer review',
  icon: 'pulse',
  href: './n11-charts-atlas.html',
};
export const frameworkAtlas = {
  id: 'gui3-atlas-framework',
  title: 'Atlas Framework',
  group: 'Convention authoring',
  icon: 'layers',
  href: './gui3-atlas-framework.html',
};
export const packageAtlases = [decisionAtlas, frameworkAtlas, primitiveAtlas, containerAtlas, scrollReview, treeAtlas, formsAtlas, tableAtlas, chartsAtlas];
export const studyPages = [
  {
    id: 'linked',
    title: 'Linked inspection',
    group: 'Workbench example',
    icon: 'pulse',
    description:
      'Select a capture event to follow it across the timing view, event list and inspector.',
  },
  {
    id: 'references',
    title: 'Design references',
    group: 'Design research',
    icon: 'book',
    description:
      'Find a documented interaction and see where it could fit in a GUI3 workbench.',
  },
];
export const atlasPages = new Map(
  [
    {
      id: 'catalog',
      title: 'Interaction catalog',
      description:
        'Explore the controls, interaction mechanics, and icon adapters in GUI3 UX Core.',
      group: 'Overview',
    },
    {
      id: 'saved',
      title: 'Saved features',
      description: 'Reopen the features you bookmarked for review.',
      group: 'Bookmarks',
    },
    ...studyPages,
  ].map((page) => [page.id, page])
);
