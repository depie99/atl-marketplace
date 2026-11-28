import React, { useEffect, useRef, useState } from 'react';
const h = React.createElement;
const PANEL = 'atl-control-plane';
const SIDEBAR = '@depie99/atl-plugin/work';
const SIDEBAR_KIND = 'atl-work';
export const inject = ['slots', 'layout', 'sidebarRightTabs', 'sidebarRight'];

const views = [
  ['overview', 'Overview'], ['studio', 'Spec'], ['tasks', 'Run'],
  ['shipped', 'Evidence'], ['attention', 'Attention'], ['batches', 'Overnight'],
];

const WORKSPACE_KEY = 'atl-dsh-workspace';
const WORKSPACE_LIST_KEY = 'atl-dsh-workspaces';
// dsh unmounts the keyed main slot on every tab switch and remounts it on return,
// but this client module and its plugin fiber stay loaded. Keeping the open panel
// at module scope (plus a durable copy for fresh page loads) is what makes the
// workspace survive navigation; the idempotent open route heals a stale id.
let livePanel = null;

function rememberPanel(value) {
  livePanel = { id: value.id, project: value.project };
  try {
    localStorage.setItem(WORKSPACE_KEY, JSON.stringify({ project: value.project }));
    const known = JSON.parse(localStorage.getItem(WORKSPACE_LIST_KEY) || '[]').filter(entry => entry && typeof entry === 'string' && entry !== value.project);
    localStorage.setItem(WORKSPACE_LIST_KEY, JSON.stringify([value.project, ...known].slice(0, 5)));
  } catch { /* storage unavailable: session memory still holds the workspace */ }
}
function recallPanel() { return livePanel; }
function recallProject() {
  if (livePanel) return livePanel.project;
  try { const value = JSON.parse(localStorage.getItem(WORKSPACE_KEY) || 'null'); return value && typeof value.project === 'string' && value.project ? value.project : null; } catch { return null; }
}
function recallWorkspaces() {
  try { const list = JSON.parse(localStorage.getItem(WORKSPACE_LIST_KEY) || '[]'); return Array.isArray(list) ? list.filter(entry => typeof entry === 'string' && entry).slice(0, 5) : []; } catch { return []; }
}
function forgetPanel() {
  livePanel = null;
  try { localStorage.removeItem(WORKSPACE_KEY); } catch { /* ignore */ }
}

export function AtlPanel({ returnToConversation } = {}) {
  const [project, setProject] = useState(recallProject() || '');
  const [panel, setPanel] = useState(recallPanel());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [auto, setAuto] = useState(true);
  const restored = useRef(false);
  const frameRef = useRef(null);

  useEffect(() => {
    const receive = event => {
      if (event.origin === location.origin && event.source === frameRef.current?.contentWindow && event.data?.type === 'atl-return-to-conversation') {
        returnToConversation?.();
      }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [returnToConversation]);

  async function openProject(value) {
    const response = await fetch(new URL('api/atl/open', document.baseURI), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ project: value }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || `Could not open ATL (${response.status})`);
    rememberPanel(result);
    return result;
  }
  async function open(event) {
    event.preventDefault();
    setAuto(false);
    submit(project.trim());
  }
  function submit(value) {
    setBusy(true); setError('');
    openProject(value).then(setPanel).catch(failure => setError(failure.message)).finally(() => setBusy(false));
  }
  useEffect(() => {
    // Automatic workspace opening: first launch shows no directory form. A stored
    // workspace re-opens; otherwise an empty project lets the server resolve the
    // machine default (last opened, else the ATL home workspace). The open route
    // is idempotent — the same project returns the live panel id, and a control
    // plane that died while hidden is re-spawned under a fresh id.
    if (restored.current) return;
    restored.current = true;
    const stored = recallProject();
    const attachedId = recallPanel()?.id ?? null;
    setBusy(true);
    openProject(stored || '').then(result => { if (result.id !== attachedId) setPanel(result); }).catch(failure => { if (!recallPanel()) setError(failure.message); }).finally(() => { setBusy(false); setAuto(false); });
  }, []);
  const buttonStyle = { border: '1px solid currentColor', borderRadius: 8, padding: '8px 14px', color: 'inherit', background: 'transparent', cursor: 'pointer' };
  if (panel) return h('section', { style: { display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 } },
    h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', flexShrink: 0 } }, h('strong', null, 'ATL'), h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }, title: panel.project }, panel.project), h('button', { type: 'button', style: buttonStyle, onClick: () => { forgetPanel(); setPanel(null); setProject(''); setError(''); } }, 'Change project')),
    h('iframe', { ref: frameRef, title: 'ATL Control Plane', src: new URL(`api/atl/view?id=${encodeURIComponent(panel.id)}`, document.baseURI).href, style: { border: 0, width: '100%', flex: 1, minHeight: 400 }, allow: 'clipboard-write' }));
  const remembered = recallWorkspaces().filter(entry => entry !== project);
  const chipStyle = { border: '1px solid currentColor', borderRadius: 999, padding: '5px 12px', color: 'inherit', background: 'transparent', cursor: 'pointer', font: 'inherit', maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
  // First launch never sees the directory setup: the workspace opens itself.
  // The form remains only as the explicit "Change project" path and as the
  // fallback when automatic opening fails.
  if (auto && !error) return h('section', { style: { maxWidth: 680, margin: '48px auto', padding: 24, color: 'inherit' } },
    h('h1', null, 'ATL Control Plane'),
    h('p', { style: { opacity: 0.75 } }, 'Opening your ATL workspace…'));
  return h('section', { style: { maxWidth: 680, margin: '48px auto', padding: 24, color: 'inherit' } },
    h('h1', null, 'ATL Control Plane'),
    h('p', null, 'Plan work, review tasks and manage runs inside DeepSeek Harness.'),
    h('form', { onSubmit: open },
      remembered.length ? h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 } }, remembered.map(entry => h('button', { key: entry, type: 'button', title: entry, style: chipStyle, disabled: busy, onClick: () => { setProject(entry); submit(entry); } }, entry))) : null,
      h('label', { htmlFor: 'atl-project', style: { display: 'block', marginBottom: 8 } }, 'Project directory'),
      h('input', { id: 'atl-project', value: project, onChange: event => setProject(event.target.value), placeholder: '${PROJECTS}', required: true, disabled: busy, style: { width: '100%', padding: 12, border: '1px solid currentColor', borderRadius: 8, background: 'transparent', color: 'inherit', font: 'inherit', marginBottom: 16 } }),
      h('p', { style: { opacity: 0.75 } }, 'ATL keeps its records in one workspace; opening prepares ATL project state and starts no workers. Your workspace reopens automatically — register other repositories on the Projects page.'),
      h('button', { type: 'submit', disabled: busy || !project.trim(), style: buttonStyle }, busy ? 'Opening…' : 'Open Control Plane'),
      error ? h('p', { role: 'alert' }, error) : null));
}

const dockButton = { minHeight: 36, padding: '5px 9px', borderRadius: 8, border: '1px solid color-mix(in srgb, currentColor 18%, transparent)', background: 'transparent', color: 'inherit', font: 'inherit', cursor: 'pointer' };
const dockAccent = { ...dockButton, borderColor: '#d9d0f4', background: '#f0ebff', color: '#5130a4', fontWeight: 600 };

function AtlSidebar({ layout, close }) {
  const [view, setView] = useState('overview');
  const [scope, setScope] = useState('Session');
  const [tasks, setTasks] = useState(null);
  const [overviewError, setOverviewError] = useState('');
  const [panel, setPanel] = useState(recallPanel);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function connect() {
      try {
        const response = await fetch(new URL('api/atl/open', document.baseURI), {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ project: recallProject() || '' }),
          signal: controller.signal,
        });
        const opened = await response.json();
        if (!response.ok) throw new Error(opened.error || `Could not open ATL (${response.status})`);
        if (!controller.signal.aborted) {
          rememberPanel(opened);
          setPanel(opened);
        }
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure.message);
      }
    }
    void connect();
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    if (!panel || view !== 'overview') return;
    const controller = new AbortController();
    setOverviewError('');
    setTasks(null);
    async function loadOverview() {
      try {
        const response = await fetch(new URL('api/atl/request', document.baseURI), {
          method: 'POST', headers: { 'content-type': 'application/json' }, signal: controller.signal,
          body: JSON.stringify({ id: panel.id, path: '/api/snapshot', method: 'GET' }),
        });
        const reply = await response.json();
        if (!response.ok || reply.status !== 200) throw new Error(reply.error || 'Could not read project tasks.');
        const raw = Uint8Array.from(atob(reply.body), value => value.charCodeAt(0));
        const snapshot = JSON.parse(new TextDecoder().decode(raw));
        if (!controller.signal.aborted) setTasks(Object.values(snapshot.state?.tasks || {}));
      } catch (failure) {
        if (!controller.signal.aborted) setOverviewError(failure.message);
      }
    }
    void loadOverview();
    return () => controller.abort();
  }, [panel, view, retry]);

  const frame = panel && new URL('api/atl/view', document.baseURI);
  if (frame) {
    frame.searchParams.set('id', panel.id);
    frame.searchParams.set('page', view);
  }
  return h('section', { 'aria-label': 'ATL Plugin', style: { height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column' } },
    h('header', { style: { padding: 14, display: 'grid', gap: 12, borderBottom: '1px solid color-mix(in srgb, currentColor 15%, transparent)' } },
      h('div', { style: { display: 'flex', gap: 8, alignItems: 'start' } },
        h('div', { style: { flex: 1, minWidth: 0 } },
          h('strong', { style: { fontSize: 16 } }, 'ATL control center'),
          panel && h('div', { title: panel.project, style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: .72, fontSize: 12 } }, panel.project.split(/[\\/]/).at(-1))),
        h('button', { type: 'button', onClick: () => layout.selectPanel(PANEL), 'aria-label': 'Open ATL workspace', title: 'Open ATL workspace', style: dockButton }, '↗'),
        close && h('button', { type: 'button', onClick: close, 'aria-label': 'Close ATL panel', style: dockButton }, '×')),
      h('nav', { 'aria-label': 'ATL views', style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
        ...views.map(([id, label]) => h('button', { key: id, type: 'button', 'aria-current': view === id ? 'page' : undefined, style: view === id ? dockAccent : dockButton, onClick: () => setView(id) }, label)))),
    error ? h('div', { style: { padding: 12 } },
      h('p', { role: 'alert' }, error),
      h('button', { type: 'button', onClick: () => { setError(''); setRetry(value => value + 1); } }, 'Retry'))
      : frame && view === 'overview' ? h('div', { style: { padding: 14, overflow: 'auto' } },
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7, marginBottom: 14 } },
          h('button', { type: 'button', style: dockAccent, onClick: () => setView('studio') }, '+ Create plan'),
          h('button', { type: 'button', style: dockButton, onClick: () => setView('tasks') }, 'Open tasks'),
          h('button', { type: 'button', style: dockButton, onClick: () => setView('shipped') }, 'View evidence'),
          h('button', { type: 'button', style: dockButton, onClick: () => setView('batches') }, 'Overnight')),
        h('div', { role: 'group', 'aria-label': 'Work scope', style: { display: 'flex', gap: 6 } },
          ...['Session', 'Project'].map(label => h('button', { key: label, type: 'button', 'aria-pressed': scope === label, style: scope === label ? dockAccent : dockButton, onClick: () => setScope(label) }, label))),
        h('h3', null, scope === 'Session' ? 'This conversation' : 'Project work'),
        scope === 'Session' ? h('p', null, 'No linked work in this preview.')
          : overviewError ? h('p', { role: 'alert' }, overviewError)
            : !tasks ? h('p', { role: 'status' }, 'Loading project work…')
              : !tasks.length ? h('p', null, 'No tasks in this project.')
                : h('ul', { style: { listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 } },
                  ...tasks.map(task => h('li', { key: task.id, style: { padding: 10, border: '1px solid color-mix(in srgb, currentColor 15%, transparent)', borderRadius: 8, overflowWrap: 'anywhere' } },
                    h('small', null, task.id, ' · ', task.status.replaceAll('_', ' ')), h('div', null, task.title)))))
        : frame ? h('iframe', { title: `ATL ${views.find(([id]) => id === view)[1]}`, src: frame.href, style: { border: 0, width: '100%', flex: 1, minHeight: 0 }, allow: 'clipboard-write' })
        : h('p', { role: 'status', style: { padding: 12 } }, 'Opening ATL workspace…'));
}

export function apply(ctx) {
  ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL }, () => h(AtlPanel, { returnToConversation: () => ctx.layout.selectPanel(null) })));
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: PANEL, order: 15, label: () => 'ATL' }, ({ size = 20 }) => h('span', { 'aria-hidden': true, style: { fontSize: size, fontWeight: 700 } }, '◇')));
  if (ctx.sidebarRightTabs?.register) {
    ctx.effect(() => ctx.sidebarRightTabs.register({
      id: SIDEBAR,
      kind: SIDEBAR_KIND,
      title: () => 'ATL',
      guide: [{ id: 'open', order: 30, title: () => 'ATL', description: () => 'Open planning, tasks, and overnight work' }],
    }));
    ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({ name: 'sidebar.right.pane.tab', key: SIDEBAR }, ({ useTabInfo }) => {
      const close = useTabInfo?.().tab.actions.close;
      return h(AtlSidebar, { layout: ctx.layout, close });
    }));
    if (ctx.sidebarRight?.openTab) {
      const name = 'conversation.session.header.utilities';
      ctx.slots.inject(name, () => ctx.slots.register({ name, id: SIDEBAR, order: 30 }, () =>
        h('button', {
          type: 'button',
          'aria-label': 'Open ATL plugin',
          onClick: () => ctx.sidebarRight.openTab(SIDEBAR_KIND),
          style: { minHeight: 32, padding: '4px 10px', borderRadius: 8, border: '1px solid #d9d0f4', background: '#f0ebff', color: '#5130a4', font: 'inherit', fontWeight: 600, cursor: 'pointer' },
        }, 'ATL')));
    }
  }
  ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({ name: 'plugins.bundle.config', key: '@depie99/atl-plugin' }, () => h('section', { style: { padding: '20px 0' } }, h('h2', null, 'ATL Control Plane'), h('p', null, 'Open the embedded workspace to manage your work.'), h('button', { type: 'button', onClick: () => ctx.layout.selectPanel(PANEL) }, 'Open Control Plane'))));
}
