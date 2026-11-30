// Shell destinations live outside the N05 public export registry.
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
