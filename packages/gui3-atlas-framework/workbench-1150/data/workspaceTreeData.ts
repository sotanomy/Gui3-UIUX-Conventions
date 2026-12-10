import { TreeNodeItem } from '../types';

export const INITIAL_TREE_DATA: TreeNodeItem[] = [
  {
    id: 'dir-github',
    name: '.github',
    type: 'folder',
    expanded: false,
    children: [
      { id: 'file-ci-yml', name: 'ci.yml', type: 'file', icon: 'file-code' },
      { id: 'file-codeowners', name: 'CODEOWNERS', type: 'file', icon: 'file' },
    ],
  },
  {
    id: 'dir-vscode',
    name: '.vscode',
    type: 'folder',
    expanded: false,
    children: [
      { id: 'file-settings', name: 'settings.json', type: 'file', icon: 'json' },
      { id: 'file-launch', name: 'launch.json', type: 'file', icon: 'json' },
      { id: 'file-tasks', name: 'tasks.json', type: 'file', icon: 'json' },
    ],
  },
  {
    id: 'dir-extensions',
    name: 'extensions',
    type: 'folder',
    expanded: false,
    children: [
      { id: 'file-theme-defaults', name: 'dark_modern.json', type: 'file', icon: 'json' },
      { id: 'file-theme-seti', name: 'vs-seti-icon-theme.json', type: 'file', icon: 'json' },
    ],
  },
  {
    id: 'dir-scripts',
    name: 'scripts',
    type: 'folder',
    expanded: false,
    children: [
      { id: 'file-code-sh', name: 'code.sh', type: 'file', icon: 'terminal' },
      { id: 'file-build-mjs', name: 'build-web.mjs', type: 'file', icon: 'file-code' },
    ],
  },
  {
    id: 'dir-src',
    name: 'src',
    type: 'folder',
    expanded: true,
    children: [
      {
        id: 'dir-vs',
        name: 'vs',
        type: 'folder',
        expanded: true,
        children: [
          {
            id: 'dir-base',
            name: 'base',
            type: 'folder',
            expanded: true,
            children: [
              {
                id: 'dir-base-browser',
                name: 'browser',
                type: 'folder',
                expanded: true,
                children: [
                  {
                    id: 'dir-base-ui',
                    name: 'ui',
                    type: 'folder',
                    expanded: false,
                    children: [
                      { id: 'file-actionbar', name: 'actionbar.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-breadcrumbs', name: 'breadcrumbsWidget.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-button', name: 'button.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-contextview', name: 'contextview.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-dialog', name: 'dialog.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-gridview', name: 'gridview.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-inputbox', name: 'inputBox.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-listview', name: 'listView.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-menubar', name: 'menubar.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-paneview', name: 'paneview.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-sash', name: 'sash.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-splitview', name: 'splitview.ts', type: 'file', icon: 'file-code' },
                      { id: 'file-tree', name: 'abstractTree.ts', type: 'file', icon: 'file-code', problemLevel: 'warning' },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'dir-platform',
            name: 'platform',
            type: 'folder',
            expanded: false,
            children: [
              { id: 'file-quickinput', name: 'quickInputController.ts', type: 'file', icon: 'file-code' },
              { id: 'file-contextmenu', name: 'contextMenuHandler.ts', type: 'file', icon: 'file-code' },
              { id: 'file-theme', name: 'colorRegistry.ts', type: 'file', icon: 'file-code' },
            ],
          },
          {
            id: 'dir-workbench',
            name: 'workbench',
            type: 'folder',
            expanded: true,
            children: [
              {
                id: 'dir-wb-browser',
                name: 'browser',
                type: 'folder',
                expanded: true,
                children: [
                  { id: 'file-workbench', name: 'workbench.ts', type: 'file', icon: 'file-code' },
                  { id: 'file-layout', name: 'layout.ts', type: 'file', icon: 'file-code', gitBadge: 'M' },
                  { id: 'file-part', name: 'part.ts', type: 'file', icon: 'file-code' },
                  { id: 'file-wb-css', name: 'style.css', type: 'file', icon: 'file-code' },
                  { id: 'file-titlebar', name: 'titlebarPart.ts', type: 'file', icon: 'file-code' },
                  { id: 'file-activitybar', name: 'activitybarPart.ts', type: 'file', icon: 'file-code' },
                  { id: 'file-editorpart', name: 'editorPart.ts', type: 'file', icon: 'file-code' },
                  { id: 'file-tabs', name: 'multiEditorTabsControl.ts', type: 'file', icon: 'file-code', gitBadge: 'M', problemLevel: 'warning' },
                  { id: 'file-statusbar', name: 'statusbarPart.ts', type: 'file', icon: 'file-code' },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  { id: 'file-editorconfig', name: '.editorconfig', type: 'file', icon: 'settings-gear' },
  { id: 'file-eslintrc', name: '.eslintrc.json', type: 'file', icon: 'json' },
  { id: 'file-gitattributes', name: '.gitattributes', type: 'file', icon: 'file' },
  { id: 'file-gitignore', name: '.gitignore', type: 'file', icon: 'file' },
  { id: 'file-package', name: 'package.json', type: 'file', icon: 'json' },
  { id: 'file-product', name: 'product.json', type: 'file', icon: 'json' },
  { id: 'file-readme', name: 'README.md', type: 'file', icon: 'markdown' },
  { id: 'file-tsconfig', name: 'tsconfig.json', type: 'file', icon: 'json' },
];
