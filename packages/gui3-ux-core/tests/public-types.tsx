import {BasePressable, Portal, type DismissReason} from '@gui3/ux-core';
import {attachHoverIntent, attachRovingFocus, createPortalHost, registerOverlay} from '@gui3/ux-core/dom';
declare const trigger:HTMLButtonElement;
declare const dialog:HTMLDialogElement;
const host = createPortalHost(trigger);
host.element.append(dialog);
const overlay = registerOverlay({trigger, element:dialog, modal:true, onDismiss(reason:DismissReason) { void reason; }});
overlay.dismiss();
overlay.dispose();
host.dispose();
attachRovingFocus(trigger.parentElement!, {orientation:'both'}).refresh();
attachHoverIntent(trigger,{getPanel:()=>dialog,onOpen(){},onClose(){}}).dispose();
<BasePressable entityId={0} pending={false} onCommand={cmd => { const type:'press' = cmd.type; void type; }}>Inspect</BasePressable>;
<Portal trigger={trigger}>content</Portal>;
// @ts-expect-error Host callbacks cannot bypass the press command port.
<BasePressable onClick={() => {}}>Inspect</BasePressable>;
// @ts-expect-error Close reasons are part of the public contract.
overlay.dismiss('click');
// @ts-expect-error Reject unsupported orientation.
attachRovingFocus(trigger, {orientation:'auto'});
