window.__ModuleLoader__.load({id:"@depie99/atl-plugin",factory:(require)=>{var module={exports:{}};var exports=module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// plugins/deepseek-client.mjs
var deepseek_client_exports = {};
__export(deepseek_client_exports, {
  AtlInlineCard: () => AtlInlineCard,
  AtlModeChip: () => AtlModeChip,
  AtlPanel: () => AtlPanel,
  AtlPrimaryAction: () => AtlPrimaryAction,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(deepseek_client_exports);
var import_react = __toESM(require("react"), 1);
var h = import_react.default.createElement;
var PANEL = "atl-control-plane";
var SIDEBAR = "@depie99/atl-plugin/work";
var SIDEBAR_KIND = "atl-work";
var inject = ["slots", "layout", "sidebarRightTabs", "sidebarRight"];
var views = [
  ["tasks", "Tasks"],
  ["mytasks", "Board tasks"],
  ["sources", "Issue sources"],
  ["studio", "Spec"],
  ["shipped", "Evidence"],
  ["attention", "Attention"],
  ["batches", "Overnight"]
];
var WORKSPACE_KEY = "atl-dsh-workspace";
var WORKSPACE_LIST_KEY = "atl-dsh-workspaces";
var composerStates = /* @__PURE__ */ new Map();
var composerListeners = /* @__PURE__ */ new Map();
function composerState(sessionId) {
  return composerStates.get(sessionId) || { enabled: false };
}
function subscribeComposer(sessionId, listener) {
  const listeners = composerListeners.get(sessionId) || /* @__PURE__ */ new Set();
  listeners.add(listener);
  composerListeners.set(sessionId, listeners);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) composerListeners.delete(sessionId);
  };
}
function updateComposer(sessionId, patch) {
  composerStates.set(sessionId, { ...composerState(sessionId), ...patch });
  for (const listener of composerListeners.get(sessionId) || []) listener();
}
function useComposerState(sessionId) {
  const [state, setState] = (0, import_react.useState)(() => composerState(sessionId));
  (0, import_react.useEffect)(() => {
    setState(composerState(sessionId));
    return subscribeComposer(sessionId, () => setState(composerState(sessionId)));
  }, [sessionId]);
  return state;
}
function AtlModeChip({ enabled, onToggle }) {
  return h("button", {
    type: "button",
    className: "atl-mode-chip",
    "aria-label": "ATL mode",
    "aria-pressed": enabled,
    onClick: onToggle,
    style: {
      minHeight: 32,
      padding: "4px 10px",
      border: "1px solid #d9d0f4",
      borderRadius: 999,
      background: enabled ? "#f0ebff" : "transparent",
      color: enabled ? "#5130a4" : "inherit",
      font: "inherit",
      fontSize: 12,
      fontWeight: 650,
      cursor: "pointer",
      whiteSpace: "nowrap"
    }
  }, "ATL");
}
function AtlPrimaryAction({ enabled, busy = false, disabled = false, revisionMode = false, onClick }) {
  return h("button", {
    type: "button",
    className: "atl-primary-action",
    disabled: disabled || busy,
    "aria-busy": busy,
    onClick,
    style: {
      minHeight: 32,
      padding: "4px 11px",
      border: 0,
      borderRadius: 8,
      background: "#5639c6",
      color: "#fff",
      font: "inherit",
      fontSize: 12,
      fontWeight: 700,
      cursor: disabled || busy ? "not-allowed" : "pointer",
      opacity: disabled || busy ? 0.62 : 1,
      whiteSpace: "nowrap"
    }
  }, busy ? "Preparing\u2026" : revisionMode ? "Propose change" : "Send to ATL", enabled && !revisionMode && !busy ? " \u2192" : "");
}
function AtlInlineCard({ state = "idle", title, message, onRetry }) {
  if (state === "idle") return null;
  const statusRole = state === "failed" ? "alert" : "status";
  const titleByState = {
    loading: "Preparing ATL preview",
    disabled: "ATL capture is not connected yet",
    failed: "ATL preview failed",
    success: title || "Conversation captured"
  };
  const messageByState = {
    loading: "Preparing this conversation for ATL\u2026",
    disabled: "Your draft stays in DSH. Capture will be enabled when the Marketplace Host route is connected.",
    failed: message || "The preview could not be loaded. Try again.",
    success: message || "The conversation preview is ready."
  };
  return h(
    "section",
    {
      className: `atl-inline-card is-${state}`,
      role: statusRole,
      "aria-label": "ATL conversation preview",
      style: {
        display: "grid",
        gap: 8,
        minWidth: 0,
        margin: "8px 0 0",
        padding: 12,
        border: `1px solid ${state === "failed" ? "#c85a63" : "color-mix(in srgb, currentColor 18%, transparent)"}`,
        borderRadius: 10,
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        overflowWrap: "anywhere"
      }
    },
    h("strong", null, titleByState[state] || "ATL conversation preview"),
    h("span", null, messageByState[state] || message || ""),
    state === "failed" && onRetry ? h("button", {
      type: "button",
      onClick: onRetry,
      style: {
        justifySelf: "start",
        minHeight: 32,
        padding: "5px 10px",
        borderRadius: 8,
        border: "1px solid currentColor",
        background: "transparent",
        color: "inherit",
        font: "inherit",
        cursor: "pointer"
      }
    }, "Retry preview") : null
  );
}
function AtlComposerControl({ sessionId, previewFixture }) {
  const state = useComposerState(sessionId);
  const previewState = previewFixture?.state || (state.enabled ? "disabled" : "idle");
  const busy = previewState === "loading";
  return h(
    "div",
    { className: "atl-composer-control", style: { display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 } },
    h(AtlModeChip, { enabled: state.enabled, onToggle: () => updateComposer(sessionId, { enabled: !state.enabled }) }),
    state.enabled ? h(AtlPrimaryAction, {
      enabled: true,
      busy,
      disabled: previewState === "disabled",
      revisionMode: previewFixture?.revisionMode === true,
      onClick: previewFixture?.onAction
    }) : null
  );
}
function AtlComposerDock({ sessionId, previewFixture }) {
  const state = useComposerState(sessionId);
  const previewState = previewFixture?.state || (state.enabled ? "disabled" : "idle");
  if (!state.enabled && !previewFixture?.state) return null;
  return h(AtlInlineCard, {
    state: previewState,
    title: previewFixture?.title,
    message: previewFixture?.message,
    onRetry: previewFixture?.onRetry
  });
}
var livePanel = null;
function rememberPanel(value) {
  livePanel = { id: value.id, project: value.project };
  try {
    localStorage.setItem(WORKSPACE_KEY, JSON.stringify({ project: value.project }));
    const known = JSON.parse(localStorage.getItem(WORKSPACE_LIST_KEY) || "[]").filter((entry) => entry && typeof entry === "string" && entry !== value.project);
    localStorage.setItem(WORKSPACE_LIST_KEY, JSON.stringify([value.project, ...known].slice(0, 5)));
  } catch {
  }
}
function recallPanel() {
  return livePanel;
}
function recallProject() {
  if (livePanel) return livePanel.project;
  try {
    const value = JSON.parse(localStorage.getItem(WORKSPACE_KEY) || "null");
    return value && typeof value.project === "string" && value.project ? value.project : null;
  } catch {
    return null;
  }
}
function recallWorkspaces() {
  try {
    const list = JSON.parse(localStorage.getItem(WORKSPACE_LIST_KEY) || "[]");
    return Array.isArray(list) ? list.filter((entry) => typeof entry === "string" && entry).slice(0, 5) : [];
  } catch {
    return [];
  }
}
function forgetPanel() {
  livePanel = null;
  try {
    localStorage.removeItem(WORKSPACE_KEY);
  } catch {
  }
}
function AtlPanel({ returnToConversation } = {}) {
  const [project, setProject] = (0, import_react.useState)(recallProject() || "");
  const [panel, setPanel] = (0, import_react.useState)(recallPanel());
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)("");
  const [auto, setAuto] = (0, import_react.useState)(true);
  const restored = (0, import_react.useRef)(false);
  const frameRef = (0, import_react.useRef)(null);
  (0, import_react.useEffect)(() => {
    const receive = (event) => {
      if (event.origin === location.origin && event.source === frameRef.current?.contentWindow && event.data?.type === "atl-return-to-conversation") {
        returnToConversation?.();
      }
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [returnToConversation]);
  async function openProject(value) {
    const response = await fetch(new URL("api/atl/open", document.baseURI), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ project: value }) });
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
    setBusy(true);
    setError("");
    openProject(value).then(setPanel).catch((failure) => setError(failure.message)).finally(() => setBusy(false));
  }
  (0, import_react.useEffect)(() => {
    if (restored.current) return;
    restored.current = true;
    const stored = recallProject();
    const attachedId = recallPanel()?.id ?? null;
    setBusy(true);
    openProject(stored || "").then((result) => {
      if (result.id !== attachedId) setPanel(result);
    }).catch((failure) => {
      if (!recallPanel()) setError(failure.message);
    }).finally(() => {
      setBusy(false);
      setAuto(false);
    });
  }, []);
  const buttonStyle = { border: "1px solid currentColor", borderRadius: 8, padding: "8px 14px", color: "inherit", background: "transparent", cursor: "pointer" };
  if (panel) return h(
    "section",
    { style: { display: "flex", flexDirection: "column", height: "100%", minHeight: 0 } },
    h("div", { style: { display: "flex", alignItems: "center", gap: 12, padding: "8px 16px", flexShrink: 0 } }, h("strong", null, "ATL"), h("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }, title: panel.project }, panel.project), h("button", { type: "button", style: buttonStyle, onClick: () => {
      forgetPanel();
      setPanel(null);
      setProject("");
      setError("");
    } }, "Change project")),
    h("iframe", { ref: frameRef, title: "ATL Control Plane", src: new URL(`api/atl/view?id=${encodeURIComponent(panel.id)}`, document.baseURI).href, style: { border: 0, width: "100%", flex: 1, minHeight: 400 }, allow: "clipboard-write" })
  );
  const remembered = recallWorkspaces().filter((entry) => entry !== project);
  const chipStyle = { border: "1px solid currentColor", borderRadius: 999, padding: "5px 12px", color: "inherit", background: "transparent", cursor: "pointer", font: "inherit", maxWidth: 320, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
  if (auto && !error) return h(
    "section",
    { style: { maxWidth: 680, margin: "48px auto", padding: 24, color: "inherit" } },
    h("h1", null, "ATL Control Plane"),
    h("p", { style: { opacity: 0.75 } }, "Opening your ATL workspace\u2026")
  );
  return h(
    "section",
    { style: { maxWidth: 680, margin: "48px auto", padding: 24, color: "inherit" } },
    h("h1", null, "ATL Control Plane"),
    h("p", null, "Plan work, review tasks and manage runs inside DeepSeek Harness."),
    h(
      "form",
      { onSubmit: open },
      remembered.length ? h("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 } }, remembered.map((entry) => h("button", { key: entry, type: "button", title: entry, style: chipStyle, disabled: busy, onClick: () => {
        setProject(entry);
        submit(entry);
      } }, entry))) : null,
      h("label", { htmlFor: "atl-project", style: { display: "block", marginBottom: 8 } }, "Project directory"),
      h("input", { id: "atl-project", value: project, onChange: (event) => setProject(event.target.value), placeholder: "${PROJECTS}", required: true, disabled: busy, style: { width: "100%", padding: 12, border: "1px solid currentColor", borderRadius: 8, background: "transparent", color: "inherit", font: "inherit", marginBottom: 16 } }),
      h("p", { style: { opacity: 0.75 } }, "ATL keeps its records in one workspace; opening prepares ATL project state and starts no workers. Your workspace reopens automatically \u2014 register other repositories on the Projects page."),
      h("button", { type: "submit", disabled: busy || !project.trim(), style: buttonStyle }, busy ? "Opening\u2026" : "Open Control Plane"),
      error ? h("p", { role: "alert" }, error) : null
    )
  );
}
var dockButton = { minHeight: 36, padding: "5px 9px", borderRadius: 8, border: "1px solid color-mix(in srgb, currentColor 18%, transparent)", background: "transparent", color: "inherit", font: "inherit", cursor: "pointer" };
var dockAccent = { ...dockButton, borderColor: "#d9d0f4", background: "#f0ebff", color: "#5130a4", fontWeight: 600 };
function AtlSidebar({ layout, close }) {
  const [view, setView] = (0, import_react.useState)("tasks");
  const [panel, setPanel] = (0, import_react.useState)(recallPanel);
  const [error, setError] = (0, import_react.useState)("");
  const [retry, setRetry] = (0, import_react.useState)(0);
  (0, import_react.useEffect)(() => {
    const controller = new AbortController();
    async function connect() {
      try {
        const response = await fetch(new URL("api/atl/open", document.baseURI), {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ project: recallProject() || "" }),
          signal: controller.signal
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
  const frame = panel && new URL("api/atl/view", document.baseURI);
  if (frame) {
    frame.searchParams.set("id", panel.id);
    frame.searchParams.set("page", view);
  }
  return h(
    "section",
    { "aria-label": "ATL Plugin", style: { height: "100%", minHeight: 0, display: "flex", flexDirection: "column" } },
    h(
      "header",
      { style: { padding: 14, display: "grid", gap: 12, borderBottom: "1px solid color-mix(in srgb, currentColor 15%, transparent)" } },
      h(
        "div",
        { style: { display: "flex", gap: 8, alignItems: "start" } },
        h(
          "div",
          { style: { flex: 1, minWidth: 0 } },
          h("strong", { style: { fontSize: 16 } }, "ATL control center"),
          panel && h("div", { title: panel.project, style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", opacity: 0.72, fontSize: 12 } }, panel.project.split(/[\\/]/).at(-1))
        ),
        h("button", { type: "button", onClick: () => layout.selectPanel(PANEL), "aria-label": "Open ATL workspace", title: "Open ATL workspace", style: dockButton }, "\u2197"),
        close && h("button", { type: "button", onClick: close, "aria-label": "Close ATL panel", style: dockButton }, "\xD7")
      ),
      h(
        "nav",
        { "aria-label": "ATL views", style: { display: "flex", flexWrap: "wrap", gap: 6 } },
        ...views.map(([id, label]) => h("button", { key: id, type: "button", "aria-current": view === id ? "page" : void 0, style: view === id ? dockAccent : dockButton, onClick: () => setView(id) }, label))
      )
    ),
    error ? h(
      "div",
      { style: { padding: 12 } },
      h("p", { role: "alert" }, error),
      h("button", { type: "button", onClick: () => {
        setError("");
        setRetry((value) => value + 1);
      } }, "Retry")
    ) : frame ? h("iframe", { title: `ATL ${views.find(([id]) => id === view)[1]}`, src: frame.href, style: { border: 0, width: "100%", flex: 1, minHeight: 0 }, allow: "clipboard-write" }) : h("p", { role: "status", style: { padding: 12 } }, "Opening ATL workspace\u2026")
  );
}
function apply(ctx, { previewFixture = null } = {}) {
  ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: PANEL }, () => h(AtlPanel, { returnToConversation: () => ctx.layout.selectPanel(null) })));
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL, order: 15, label: () => "ATL" }, ({ size = 20 }) => h("span", { "aria-hidden": true, style: { fontSize: size, fontWeight: 700 } }, "\u25C7")));
  ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
    name: "conversation.input.right",
    id: "atl-composer-control",
    order: 25,
    inject: (sessionId) => ({ sessionId })
  }, ({ sessionId }) => h(AtlComposerControl, { key: sessionId, sessionId, previewFixture })));
  ctx.slots.inject("conversation.input.dock", () => ctx.slots.register({
    name: "conversation.input.dock",
    id: "atl-composer-preview",
    order: 25,
    inject: (sessionId) => ({ sessionId })
  }, ({ sessionId }) => h(AtlComposerDock, { key: sessionId, sessionId, previewFixture })));
  if (ctx.sidebarRightTabs?.register) {
    ctx.effect(() => ctx.sidebarRightTabs.register({
      id: SIDEBAR,
      kind: SIDEBAR_KIND,
      title: () => "ATL",
      guide: [{ id: "open", order: 30, title: () => "ATL", description: () => "Open planning, tasks, and overnight work" }]
    }));
    ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDEBAR }, ({ useTabInfo }) => {
      const close = useTabInfo?.().tab.actions.close;
      return h(AtlSidebar, { layout: ctx.layout, close });
    }));
    if (ctx.sidebarRight?.openTab) {
      const name = "conversation.session.header.utilities";
      ctx.slots.inject(name, () => ctx.slots.register({ name, id: SIDEBAR, order: 30 }, () => h("button", {
        type: "button",
        "aria-label": "Open ATL plugin",
        onClick: () => ctx.sidebarRight.openTab(SIDEBAR_KIND),
        style: { minHeight: 32, padding: "4px 10px", borderRadius: 8, border: "1px solid #d9d0f4", background: "#f0ebff", color: "#5130a4", font: "inherit", fontWeight: 600, cursor: "pointer" }
      }, "ATL")));
    }
  }
  ctx.slots.inject("plugins.bundle.config", () => ctx.slots.register({ name: "plugins.bundle.config", key: "@depie99/atl-plugin" }, () => h("section", { style: { padding: "20px 0" } }, h("h2", null, "ATL Control Plane"), h("p", null, "Open the embedded workspace to manage your work."), h("button", { type: "button", onClick: () => ctx.layout.selectPanel(PANEL) }, "Open Control Plane"))));
}
return module.exports;}});
