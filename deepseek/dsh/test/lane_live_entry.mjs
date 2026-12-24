import React from 'react';
import { createRoot } from 'react-dom/client';
import { apply } from '../../plugins/atl-trust-client.mjs';

const slots = [];
const noop = () => {};
const ctx = {
  effect(fn) { try { const value = fn(); return typeof value === 'function' ? value : noop; } catch (error) { return noop; } },
  logger: { warn: noop, error: noop },
  layout: {},
  sidebarRightTabs: { register: () => noop },
  sidebarRight: { openTab: noop },
  slots: {
    inject(name, cb) { try { cb(); } catch (error) { /* optional optional slot */ } return noop; },
    register(options, Component) { slots.push({ ...options, Component }); return noop; },
  },
};
apply(ctx);
const tab = slots.find((entry) => entry.name === 'sidebar.right.pane.tab');
const root = document.getElementById('root');
if (!tab) {
  root.textContent = 'Trust tab did not register.';
} else {
  createRoot(root).render(React.createElement('main', { 'data-walkthrough': 'trust-tab' }, React.createElement(tab.Component, { sessionId: 's1', ctx })));
}
