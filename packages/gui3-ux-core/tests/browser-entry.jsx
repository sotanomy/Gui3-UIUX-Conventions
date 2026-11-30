import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {createElement as h, StrictMode} from 'react';
import {BasePressable, Portal, Icon} from '@gui3/ux-core';
import * as dom from '@gui3/ux-core/dom';

globalThis.fixture = {
  ...dom,
  renderPressables(container, log) {
    const root = createRoot(container);
    const press = (id, state) => h(BasePressable, {id, entityId:0, 'aria-label':id,
      onCommand:command => log(command), ...state}, h(Icon,{name:'inspect'}));
    flushSync(() => root.render(h(StrictMode, null, press('run'), press('pending',{pending:true}), press('disabled',{disabled:true}))));
    return () => root.unmount();
  },
  renderPortal(container, trigger) {
    const root = createRoot(container);
    flushSync(() => root.render(h(StrictMode, null, h(Portal, {trigger}, h('span', {id:'react-portalled'}, 'Inspect')))));
    return () => root.unmount();
  }
};
