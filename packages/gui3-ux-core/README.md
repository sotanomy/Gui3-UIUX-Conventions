# @gui3/ux-core · 0.1.0

Use N05 when a GUI3 feature needs input, hover, overlays or icons. The React entry supplies three leaves. The DOM entry runs without importing React or any CSS. Feature controllers retain ownership of selection, current values, validation and command execution.

## Install and use

From the directory containing the npm tarball, install it in your React 18.2+ or 19 project:

```sh
npm install ./gui3-ux-core-0.1.0.tgz
```

Install the GUI3 N03 0.4.0 token tarball from your project distribution, then import `@gui3/tokens/tokens.css` once in each document or shadow root. If the host already installs that sheet, the DOM entry needs no package import. For a newly opened window with its own document, `tokensHref` accepts a URL for the same locally served stylesheet.

```tsx
import '@gui3/tokens/tokens.css';
import { BasePressable, Icon } from '@gui3/ux-core';

export function InspectAction({rowId, pending, inspect}: {
  readonly rowId: number;
  readonly pending: boolean;
  readonly inspect: (id: number) => void;
}) {
  return <BasePressable entityId={rowId} pending={pending} aria-label="Inspect row"
    onCommand={command => { if (command.entityId !== undefined) inspect(command.entityId); }}>
    <Icon name="inspect" size="standard" />
  </BasePressable>;
}
```

Mount the application inside a `.gui3-root` with the host's theme and density. The parent supplies control size, focus ring, content, accessible labels and placement. The button uses its native pointer, Enter and Space activation. A disabled button uses native disabled semantics. A pending button retains keyboard focus, sets `aria-busy` and `aria-disabled`, and blocks duplicate commands and submission. Use the feature controller to coalesce concurrent application work.

| Entry point | Use |
| --- | --- |
| `@gui3/ux-core` | `BasePressable`, `Portal`, `Icon` and the public DOM mechanics |
| `@gui3/ux-core/dom` | Hover intent, safe-triangle geometry, roving focus, portal hosts and dismiss stack |
| `@gui3/ux-core/icons` | Eight N01 toolbar glyphs, the canonical ID bridge and a host-vector adapter |
| `@gui3/ux-core/icons/commercial` | Opt in to 1,228 publicly redistributable atlas vectors |
| `@gui3/ux-core/registry` | Federated entry-point inventory for N14 |

See [Icon adapters](docs/icons.md) for examples, numeric handles, size slots and catalog provenance.

## Open and dismiss an inspector

```ts
import {createPortalHost, registerOverlay} from '@gui3/ux-core/dom';

export function inspect(trigger: HTMLElement, content: HTMLElement, tokensHref: string) {
  const host = createPortalHost(trigger, {tokensHref});
  const dialog = trigger.ownerDocument.createElement('dialog');
  dialog.setAttribute('aria-label', 'Inspector');
  dialog.append(content);
  host.element.append(dialog);
  const overlay = registerOverlay({trigger, element: dialog, modal: true,
    onDismiss() { host.dispose(); }
  });
  return {
    close: () => overlay.dismiss(),
    dispose() { overlay.dispose(); host.dispose(); }
  };
}
```

The modal must be a connected, closed `<dialog>`. Registration calls `showModal()`; the platform manages initial focus, modal focus containment and background inertness. Supply an `autofocus` control when a specific initial target is appropriate. For a non-modal menu or card use an ordinary element, set the applicable ARIA relationships, and choose initial focus in its consumer. Browser Escape, outside primary pointer and `dismiss()` call `onDismiss(reason)`. The controller clears its stack entry and restores a still-connected, enabled trigger synchronously with `preventScroll`. Ordinary outside clicks can then focus the clicked control. During teardown, dispose nested overlays from inside out. Disposing removes the registration without calling the user's dismissal callback.

`createPortalHost` mounts a structural `.gui3-root` in the trigger's document body. Inside an open native dialog it mounts inside that dialog so child actions stay in the interactive top layer. It follows theme, density, tabs, chrome, direction, language, workbench theme classes, computed host `--vscode-*` colors and inline `--gui3-*` overrides on the trigger’s ancestor path. Attribute changes update the host. Recreate the host when moving the trigger to a different parent or document. Host-specific stylesheet rules for custom themes must also target the portal root/context. The optional token link is shared across portals for the document's lifetime. React's `<Portal trigger={element} tokensHref={url}>` owns this lifecycle and renders empty when its trigger is null.

## Hover and keyboard navigation

```ts
import {attachHoverIntent, attachRovingFocus} from '@gui3/ux-core/dom';

const group = attachRovingFocus(toolbar, {orientation:'horizontal'});
const preview = attachHoverIntent(button, {
  getPanel: () => currentCard,
  onOpen: showCard, onClose: hideCard,
  openDelay: 180, closeDelay: 140, transitDelay: 650
});
// An explicit keyboard action can open immediately. Give the trigger a visible name
// and expose aria-expanded / aria-controls when implementing a disclosure.
button.addEventListener('click', preview.open);
// On unmount:
button.removeEventListener('click', preview.open);
preview.dispose();
group.dispose();
```

Mark roving items with `data-gui3-roving-item`, or supply a selector. One eligible item receives a tab stop. Home/End and directional keys move focus, skip hidden, inert and disabled items, and respect RTL. A vertical group uses Up/Down. The caller chooses when focus changes selection. Roving groups can nest and may be refreshed after a controller changes its collection. Editable descendants keep their native arrow keys.

Render the hover panel synchronously in `onOpen` when possible. Its rectangle is cached at opening. Resizing the owning window and scrolling the document or its containers refresh the cache. A continuous pointer-move sequence uses constant-time geometry and performs zero synchronous layout reads. Touch does not trigger hover. Clicking or pressing a named control is the explicit alternative. The transit timeout bounds the lifetime of an abandoned preview. The feature owns its actual show/hide and stack registration; `dispose()` cancels timers and listeners without changing application state.

## Development and verification

Node 20+, npm, and the lockfile reproduce the build. The npm tarball ships readable native ESM and TypeScript declarations. Development dependencies, tests and Playwright stay in the source release.

```sh
npm ci
npm run check
npx playwright install --with-deps chromium firefox webkit
npm run test:browser
npm pack
```

By default the browser test runs Chromium. CI sets `GUI3_BROWSERS=chromium,firefox,webkit`. Set `GUI3_CHROMIUM`, `GUI3_FIREFOX` or `GUI3_WEBKIT` to an installed engine executable when using a managed environment. In Windows PowerShell set `$env:GUI3_BROWSERS = 'chromium,firefox,webkit'` before running the test.

The graph follows the N05 node manifest from Plans-Specs. The development release uses N01 0.4.1, N03 0.4.0 and the available N02 catalog, GUI3 Icon Atlas 6.5.1. The N02 1.x workspace publication and actual Code-OSS fork sign-off remain upstream gate work. The companion release includes N04 downstream validation; N04 is a development tool and adds no consumer runtime weight.

## Interaction references

- Photoshop's contextual task bar changes commands with selection. In the reviewer, focus can move without changing the selected object, and an inspector can retain the object it opened on. [Adobe Photoshop](https://helpx.adobe.com/photoshop/desktop/get-started/learn-the-basics/boost-workflows-with-the-contextual-task-bar.html)
- Directional toolbar navigation, named icon buttons and returning focus to the invoker are the model for the keyboard checks. [React Aria toolbar](https://react-aria.adobe.com/Toolbar) · [Spectrum contextual help](https://spectrum.adobe.com/page/contextual-help/)
- ArtCraft's layer-based and 2D/3D authoring informed the workbench example of acting on the same object from different controls. The surface owns object identity. [ArtCraft](https://github.com/storytold/artcraft)
- Native button and dialog behavior, a small dependency-free geometry function and tests at their public boundaries follow the project's compact implementation preference. [Ponytail](https://github.com/DietrichGebert/ponytail)
