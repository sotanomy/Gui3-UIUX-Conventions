import React, { useMemo } from 'react';
import { atlasCatalogEntry, GUI3_V0130_ATLAS_ROUTES, readBootParams, resolveAtlasHref } from '../../../../packages/gui3-atlas-framework/core/atlasNavigation';
import { CoreIconStylesheet } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { useScrollableRegionFocus } from '../../../../packages/gui3-atlas-framework/core/scrollableRegions';
import { Workbench } from '../../../../packages/gui3-atlas-framework/workbench-1150/components/parts/Workbench';
import type { QuickPickEntry, ThemeId } from '../../../../packages/gui3-atlas-framework/workbench-1150/types';

export default function App() {
  useScrollableRegionFocus();
  const boot = useMemo(() => readBootParams('dark-2026'), []);
  const suiteEntries: QuickPickEntry[] = useMemo(
    () =>
      GUI3_V0130_ATLAS_ROUTES.filter((r) => r.id !== 'atlas-00-shell').map((r) => ({
        id: `switch-atlas-${r.id}`,
        label: `Open ${r.title}`,
        description: r.pagesRoute,
        groupLabel: 'Atlases',
        icon: 'window' as any,
        action: `open-atlas:${resolveAtlasHref(r.id, boot.themeId)}`,
      })),
    [boot.themeId]
  );
  return (
    <>
      <CoreIconStylesheet />
      <Workbench
        atlasTitle={atlasCatalogEntry('atlas-00-shell')?.title ?? 'Workbench Base'}
        initialTheme={boot.themeId as ThemeId}
        initialQuickOpen={boot.quickOpen}
        initialQuickQuery={boot.quickQuery}
        initialActivityBarLabels={boot.activityLabels ?? false}
        extraQuickPickEntries={suiteEntries}
      />
    </>
  );
}
