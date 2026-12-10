import React, { useState } from 'react';
import { Codicon } from '../../../tokens';
import { ContextMenuRequest } from '../../../types';
import { VscButton, VscIconButton, ScrollableArea } from '../../primitives';
import { EXT_LIST } from './extensionsCatalog';

export const ExtensionsListPane: React.FC<{
  recommendedOnly?: boolean;
  query: string;
  onTriggerToast: (msg: string) => void;
  onContextMenu: (req: ContextMenuRequest) => void;
}> = ({ recommendedOnly = false, query, onTriggerToast, onContextMenu }) => {
  const [installedMap, setInstalledMap] = useState<Record<string, boolean>>({
    'ext-gh': true,
    'ext-copilot': true,
    'ext-pr': true,
    'ext-prettier': true,
  });

  const cleanQ = query.replace(/@\w+/g, '').trim().toLowerCase();
  const rows = EXT_LIST.filter((e) => {
    const isInst = Boolean(installedMap[e.id]);
    if (recommendedOnly && isInst) return false;
    if (!recommendedOnly && !isInst) return false;
    if (!cleanQ) return true;
    return e.name.toLowerCase().includes(cleanQ) || e.description.toLowerCase().includes(cleanQ);
  });

  return (
    <ScrollableArea>
      <div className="divide-y" style={{ borderColor: 'var(--gui3-wb-sideBarSectionHeader-border)' }}>
        {rows.map((ext) => {
          const isInst = Boolean(installedMap[ext.id]);
          return (
            <div
              key={ext.id}
              className="px-2.5 py-2 flex items-start gap-2.5 cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
            >
              <div
                className="w-[34px] h-[34px] rounded-[4px] flex items-center justify-center font-bold text-[11px] shrink-0"
                style={{
                  backgroundColor: 'var(--gui3-wb-button-background)',
                  color: 'var(--gui3-wb-button-foreground)',
                }}
              >
                {ext.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1 space-y-0.5 text-[12px]">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-semibold truncate">{ext.name}</span>
                  <span className="text-[10px] inline-flex items-center gap-0.5 opacity-70 shrink-0">
                    <Codicon name="cloud-download" size={11} /> {ext.installs}
                  </span>
                </div>
                <div className="text-[11px] truncate" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
                  {ext.description}
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <div className="flex items-center gap-1 text-[11px] opacity-85 truncate">
                    <Codicon name="verified-filled" size={12} style={{ color: '#3794ff' }} />
                    <span className="truncate">{ext.publisher}</span>
                    <span className="inline-flex items-center gap-0.5 ml-1 text-amber-400">
                      <Codicon name="star-full" size={10} /> {ext.rating}
                    </span>
                  </div>
                  {isInst ? (
                    <VscIconButton
                      icon="settings-gear"
                      title="Manage Extension"
                      size={13}
                      onClick={(e) => {
                        e.stopPropagation();
                        onContextMenu({
                          x: e.clientX,
                          y: e.clientY,
                          entries: [
                            { id: 'em-dis', label: 'Disable (Web)', action: 'push-sync-toast' },
                            { id: 'em-un', label: 'Uninstall', action: 'push-sync-toast' },
                          ],
                        });
                      }}
                    />
                  ) : (
                    <VscButton
                      onClick={(e) => {
                        e.stopPropagation();
                        setInstalledMap((p) => ({ ...p, [ext.id]: true }));
                        onTriggerToast(`Installed ${ext.name} in Web Host`);
                      }}
                    >
                      Install
                    </VscButton>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollableArea>
  );
};
