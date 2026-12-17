import React, { useMemo } from 'react';
import { atlasCatalogEntry, GUI3_V0130_ATLAS_ROUTES, readBootParams, resolveAtlasHref } from '../../../../packages/gui3-atlas-framework/core/atlasNavigation';
import { CoreIconStylesheet } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { INSIDE_PAGE_CSS } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import { useScrollableRegionFocus } from '../../../../packages/gui3-atlas-framework/core/scrollableRegions';
import { Workbench } from '../../../../packages/gui3-atlas-framework/workbench-1150/components/parts/Workbench';
import type { QuickPickEntry, ThemeId } from '../../../../packages/gui3-atlas-framework/workbench-1150/types';
import { IDE_VIEWS, ideHref, ideWorkbenchProps, readIdeParams } from './ideLayout';

export default function App() {
  useScrollableRegionFocus();
  const boot = useMemo(() => readBootParams('dark-2026'), []);
  const ide = useMemo(() => readIdeParams(), []);
  const suiteEntries: QuickPickEntry[] = useMemo(
    () => [
      ...GUI3_V0130_ATLAS_ROUTES.filter((r) => r.id !== 'atlas-00-shell').map((r) => ({
        id: `switch-atlas-${r.id}`,
        label: `Open ${r.title}`,
        description: r.pagesRoute,
        groupLabel: 'Atlases',
        icon: 'window' as any,
        action: `open-atlas:${resolveAtlasHref(r.id, boot.themeId)}`,
      })),
      ...(ide.ide
        ? []
        : [
            {
              id: 'ide-view-open',
              label: 'Show IDE Layout',
              description: ideHref(IDE_VIEWS[0].view, boot.themeId),
              groupLabel: 'IDE Layout',
              icon: 'layout' as any,
              action: `open-atlas:${ideHref(IDE_VIEWS[0].view, boot.themeId)}`,
            },
          ]),
    ],
    [boot.themeId, ide.ide]
  );
  const ideProps = useMemo(
    () => (ide.ide ? ideWorkbenchProps(ide.view, boot.themeId, boot.activityLabels) : null),
    [ide, boot.themeId, boot.activityLabels]
  );
  return (
    <>
      <CoreIconStylesheet />
      {ideProps && <style id="gui3-inside-page">{INSIDE_PAGE_CSS}</style>}
      <Workbench
        atlasTitle={atlasCatalogEntry('atlas-00-shell')?.title ?? 'Workbench Base'}
        initialTheme={boot.themeId as ThemeId}
        initialQuickOpen={boot.quickOpen}
        initialQuickQuery={boot.quickQuery}
        initialActivityBarLabels={boot.activityLabels ?? false}
        {...(ideProps ?? {})}
        extraQuickPickEntries={[...suiteEntries, ...(ideProps?.extraQuickPickEntries ?? [])]}
      />
    </>
  );
}
