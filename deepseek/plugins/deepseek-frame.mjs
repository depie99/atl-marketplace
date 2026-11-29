// Runs inside the same-origin DSH frame; all ATL traffic uses the authenticated
// host connection route, including snapshots and dynamically loaded diagrams.
export async function frameBootstrap({ id, theme, page, project }) {
  const nativeFetch = window.fetch.bind(window);
  const endpoint = new URL('api/atl/request', parent.document.baseURI).href;
  const asset = path => new URL(`api/atl/asset?id=${encodeURIComponent(id)}&path=${encodeURIComponent(path)}`, parent.document.baseURI).href;
  async function panelFetch(input, init) {
    const request = new Request(new URL(typeof input === 'string' ? input : input.url, 'http://atl.invalid/'), init);
    if (new URL(request.url).origin !== 'http://atl.invalid') throw new Error('External panel requests are not allowed');
    const response = await nativeFetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: request.signal, body: JSON.stringify({ id, path: new URL(request.url).pathname + new URL(request.url).search, method: request.method, headers: Object.fromEntries(request.headers), ...(!['GET', 'HEAD'].includes(request.method) ? { body: await request.text() } : {}) }) });
    if (!response.ok) throw new Error(`ATL connection failed (${response.status})`);
    const value = await response.json();
    return new Response(value.status === 204 || request.method === 'HEAD' ? null : Uint8Array.from(atob(value.body), c => c.charCodeAt(0)), { status: value.status, headers: value.headers });
  }
  class PanelEventSource extends EventTarget {
    readyState = 0;
    constructor(url) { super(); this.sourceUrl = url; this.cursor = Number(new URL(url, 'http://atl.invalid/').searchParams.get('cursor') || 0); this.controller = new AbortController(); this.poll(); }
    close() { this.readyState = 2; clearTimeout(this.timer); this.controller.abort(); }
    // Each poll carries the newest cursor, so an unchanged workspace costs a tiny
    // liveness block instead of a full snapshot re-download every two seconds.
    eventsUrl() { return `/api/snapshot?cursor=${this.cursor}`; }
    async poll() {
      try {
        const response = await panelFetch(this.eventsUrl(), { signal: this.controller.signal });
        if (!response.ok) throw new Error(`Snapshot failed (${response.status})`);
        const frame = await response.json();
        if (this.readyState === 2) return;
        this.readyState = 1;
        if (Number.isFinite(frame.cursor)) this.cursor = frame.cursor;
        this.dispatchEvent(new MessageEvent(frame.unchanged ? 'unchanged' : 'snapshot', { data: JSON.stringify({ snapshot: frame, cursor: this.cursor }) }));
        this.timer = setTimeout(() => this.poll(), 2000);
      } catch (error) {
        if (this.readyState === 2) return;
        this.readyState = 0;
        this.onerror?.(error);
        if (this.readyState !== 2) this.timer = setTimeout(() => this.poll(), 4000);
      }
    }
  }
  try {
    document.documentElement.dataset.atlContext = 'plugin';
    if (!page || page === "tasks") {
      document.documentElement.dataset.atlWorkspace = 'dsh';
      document.documentElement.dataset.atlWorkspaceName = project?.split(/[\\/]/).at(-1) || 'Project';
    }
    if (page) document.documentElement.dataset.atlInitialPage = page;
    localStorage.setItem('atl-cp-theme', theme);
    window.fetch = panelFetch;
    window.EventSource = PanelEventSource;
    const response = await panelFetch('/');
    if (!response.ok) throw new Error(`ATL page failed (${response.status})`);
    const source = new DOMParser().parseFromString(await response.text(), 'text/html');
    const scripts = [...source.querySelectorAll('script')];
    scripts.forEach(script => script.remove());
    source.querySelectorAll('[src],link[href]').forEach(el => {
      const key = el.hasAttribute('src') ? 'src' : 'href';
      const value = el.getAttribute(key);
      if (value && !/^(data:|https?:)/.test(value)) el.setAttribute(key, asset(value));
    });
    document.head.replaceChildren(...source.head.childNodes);
    if (!page || page === "tasks") {
      const style = document.createElement('style');
      style.textContent = `
        html[data-atl-workspace="dsh"] body:has(.dsh-workspace-page) { background: var(--pane); padding-bottom: 0; }
        html[data-atl-workspace="dsh"] body:has(.dsh-workspace-page) :is(.topbar, #mobile) { display: none; }
        html[data-atl-workspace="dsh"] .body:has(> .dsh-workspace-page) { max-width: none; padding: 16px 28px 22px; }
        .dsh-workspace-page { max-width: 1320px; margin-inline: auto; min-width: 0; }
        .dsh-workspace-nav { display: grid; gap: 12px; padding: 8px 0 12px; margin-bottom: 22px; border-bottom: 1px solid var(--border); }
        .dsh-workspace-nav .row, .dsh-workspace-nav .bar { flex-wrap: wrap; }
        .dsh-workspace-more { position: relative; }
        .dsh-workspace-more summary { cursor: pointer; list-style: none; padding: 7px 11px; border: 1px solid var(--border); border-radius: 7px; }
        .dsh-workspace-more summary::-webkit-details-marker { display: none; }
        .dsh-workspace-more > div { position: absolute; inset-block-start: calc(100% + 5px); inset-inline-start: 0; z-index: 5; display: grid; gap: 4px; min-width: 185px; max-height: min(70vh, 480px); overflow: auto; padding: 6px; background: var(--pane); border: 1px solid var(--border); border-radius: 9px; }
        .dsh-workspace-tasks { display: grid; gap: 16px; color: var(--text); min-width: 0; }
        .dsh-workspace-tasks .dsh-pagehead { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; }
        .dsh-workspace-tasks h1 { margin: 0 0 4px; font-size: 26px; line-height: 1.16; }
        .dsh-workspace-tasks p { margin: 0; color: var(--muted); }
        .dsh-task-toolbar { display: flex; gap: 8px; flex-wrap: wrap; }
        .dsh-task-toolbar input { flex: 1; min-width: min(200px, 100%); }
        .dsh-task-toolbar .tasks-segmented { width: auto; border-radius: 10px; }
        .dsh-task-table { border: 1px solid var(--border); border-radius: 12px; overflow: auto; }
        .dsh-task-table table { width: 100%; min-width: 640px; border-collapse: collapse; }
        .dsh-task-table th, .dsh-task-table td { text-align: start; padding: 12px; border-bottom: 1px solid var(--border); }
        .dsh-task-table th { background: var(--raised); color: var(--muted); font-size: 12px; }
        .dsh-task-table tr:last-child td { border-bottom: 0; }
        .dsh-task-table small, .dsh-workspace-tasks > small { color: var(--muted); }
        .dsh-task-table progress { display: block; width: 100%; accent-color: var(--accent); }
        .dsh-task-empty { padding: 44px 20px; display: grid; justify-items: center; text-align: center; gap: 8px; }
        .dsh-task-empty p { max-width: 420px; }
        .dsh-task-table .bar { padding: 8px 12px; border-bottom: 1px solid var(--border); }
        .dsh-statusbar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
        .dsh-statusbar .tasks-segmented { width: auto; }
        .dsh-task-board { display: grid; grid-template-columns: repeat(6, minmax(180px, 1fr)); gap: 12px; overflow: auto; padding-bottom: 8px; }
        .dsh-task-column { min-height: 300px; padding: 11px; background: var(--raised); border: 1px solid var(--border); border-radius: 10px; }
        .dsh-task-column h2 { margin: 0; font-size: 14px; }
        .dsh-task-column > p { margin-top: 12px; }
        .dsh-task-tile { display: grid; justify-items: start; gap: 8px; background: var(--pane); border: 1px solid var(--border); border-radius: 9px; padding: 12px; margin-top: 9px; }
        .dsh-task-tile .dsh-task-title { text-align: start; white-space: normal; overflow-wrap: anywhere; padding: 0; }
        @media (max-width: 640px) { html[data-atl-workspace="dsh"] .body:has(> .dsh-workspace-page) { padding: 16px; } }
      `;
      if (page === "tasks") style.textContent += '.dsh-workspace-nav { display: none; }';
      document.head.append(style);
    }
    if (page) {
      const style = document.createElement('style');
      style.textContent = '#mobile { display: none !important; } html[data-atl-context="plugin"] body { padding-bottom: 0; }';
      document.head.append(style);
    }
    document.body.replaceChildren(...source.body.childNodes);
    for (const original of scripts) {
      const script = document.createElement('script');
      let code = original.textContent;
      if (original.getAttribute('src')) {
        const result = await panelFetch(original.getAttribute('src'));
        if (!result.ok) throw new Error(`ATL asset failed (${result.status})`);
        code = await result.text();
      }
      script.textContent = code.replaceAll('/assets/mermaid.min.js', asset('/assets/mermaid.min.js'));
      document.body.append(script);
    }
    const syncTheme = () => {
      const light = parent.document.documentElement.classList.contains('light') || parent.document.documentElement.dataset.theme === 'light' || getComputedStyle(parent.document.documentElement).colorScheme === 'light';
      document.documentElement.classList.toggle('light', light);
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(parent.document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
    addEventListener('pagehide', () => observer.disconnect(), { once: true });
  } catch (error) {
    document.body.textContent = "";
    const box = document.createElement("div");
    let light = false;
    try { light = parent.document.documentElement.classList.contains("light") || parent.document.documentElement.dataset.theme === "light"; } catch { /* parent unreachable: keep dark */ }
    box.style.cssText = `min-height:100vh;box-sizing:border-box;padding:28px;font:14px/1.7 system-ui,sans-serif;background:${light ? "#ffffff" : "#151517"};color:${light ? "#1a1a1a" : "#e6e6e6"};`;
    box.textContent = `ATL could not open: ${error.message}. Reopen the project from the ATL panel to reconnect.`;
    document.body.append(box);
  }
}
