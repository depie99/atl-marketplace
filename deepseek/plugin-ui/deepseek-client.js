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

// deepseek/plugins/deepseek-client.mjs
var deepseek_client_exports = {};
__export(deepseek_client_exports, {
  AtlPanel: () => AtlPanel,
  apply: () => apply2,
  inject: () => inject
});
module.exports = __toCommonJS(deepseek_client_exports);
var import_react2 = __toESM(require("react"), 1);

// deepseek/plugins/atl-trust-client.mjs
var import_react = __toESM(require("react"), 1);

// deepseek/dsh/web/styles.mjs
var ATL_STYLE_ELEMENT_ID = "atl-trust-styles";
var ATL_MARK_GRADIENT = "linear-gradient(135deg, var(--dsw-alias-state-done-primary) 0%, var(--dsw-alias-state-business-primary) 100%)";
var ATL_CSS = `
[data-atl] { box-sizing: border-box; font: inherit; }
[data-atl="card"] {
  container-type: inline-size;
  margin: 16px 0 0;
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  /* No overflow clip: an expanded row's detail must never be cut by the card. */
  overflow: visible;
}
[data-atl="card-stopped"] {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 4px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
[data-atl="card-header"] {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: start;
  gap: 8px 12px;
  padding: 12px 16px;
}
[data-atl="card-header"] > [data-atl="mark"] { grid-column: 1; grid-row: 1; margin-top: 2px; }
[data-atl="card-header"] [data-atl="card-summary"] { grid-column: 2 / 4; grid-row: 1; }

[data-atl="card-summary"] {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
[data-atl="card-title"] {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--dsw-alias-label-primary);
}
[data-atl="card-sub"] {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary);
}
[data-atl="rung-pill"] {
  white-space: nowrap;
  height: 20px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  line-height: 20px;
  color: var(--dsw-alias-state-done-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-done-primary) 12%, transparent);
}
[data-atl="evidence-row"] {
  display: grid;
  grid-template-columns: 18px minmax(84px, 152px) minmax(120px, 1fr) minmax(0, auto) 14px;
  gap: 12px;
  align-items: center;
  width: 100%;
  padding: 8px;
  border: 0;
  border-top: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  text-align: start;
  cursor: pointer;
}
[data-atl="evidence-row"]:hover { background: var(--dsw-alias-bg-layer-2); }
[data-atl="evidence-row"][data-status="stale"] {
  background: linear-gradient(90deg, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent), transparent);
}
[data-atl="evidence-row"][data-status="failed"] { color: var(--dsw-alias-state-error-primary); }
[data-atl="evidence-glyph"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 12px;
  height: 12px;
  color: var(--dsw-alias-state-done-primary);
}
[data-atl="evidence-glyph"] svg { display: block; }
[data-atl="evidence-row"][data-status="stale"] [data-atl="evidence-glyph"] { color: var(--dsw-alias-state-warn-primary); }
[data-atl="evidence-row"][data-status="failed"] [data-atl="evidence-glyph"] { color: var(--dsw-alias-state-error-primary); }

[data-atl="evidence-chip"] {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11.5px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary);
  background: var(--dsw-alias-bg-layer-2);
}
[data-atl="evidence-chevron"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-tertiary);
  transition: transform .16s cubic-bezier(.22,1,.36,1);
}
[data-atl="evidence-row"]:focus-visible { outline: 2px solid var(--dsw-alias-state-done-primary); outline-offset: -2px; }
[data-atl="evidence-row"]:hover [data-atl="evidence-chevron"] { color: var(--dsw-alias-label-secondary); }
[data-atl="evidence-row"][aria-expanded="true"] [data-atl="evidence-chevron"] { transform: rotate(90deg); }
[data-atl="evidence-detail"] {
  margin: -2px 8px 6px 38px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  display: grid;
  grid-template-columns: 96px 1fr;
  gap: 2px 12px;
  font-size: 11.5px;
  color: var(--dsw-alias-label-secondary);
}
[data-atl="evidence-detail"] dt { color: var(--dsw-alias-label-tertiary); }
[data-atl="evidence-detail"] dd { margin: 0; overflow-wrap: anywhere; }
[data-atl="evidence-answer-full"] { max-height: 180px; overflow: auto; }
[data-atl="verify-chip-text"] {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
[data-atl="recheck-button"][data-emphasis="primary"],
[data-atl="open-receipt-button"][data-emphasis="primary"] {
  background: var(--dsw-alias-state-done-primary);
  border-color: transparent;
  color: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-state-done-primary) 40%, transparent);
}
[data-atl="recheck-button"][data-emphasis="secondary"] { background: transparent; color: var(--dsw-alias-label-secondary); }

[data-atl="verdict-line-open"] {
  flex: none;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-state-done-primary);
  font: inherit;
  font-weight: 500;
  cursor: pointer;
}
[data-atl="verdict-line-open"]:hover { text-decoration: underline; }
[data-atl="verdict-line-open"]:focus-visible { outline: 2px solid var(--dsw-alias-state-done-primary); outline-offset: 2px; border-radius: 4px; }
[data-atl="card-actions"] { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 0 16px 12px; }
[data-atl="spinner"] {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid color-mix(in srgb, currentColor 30%, transparent);
  border-top-color: currentColor;
  animation: atl-spin .7s linear infinite;
}
@keyframes atl-spin { to { transform: rotate(360deg); } }
[data-atl="junction"] {
  margin: 10px 0 0;
  border-top: 1px solid var(--dsw-alias-border-l1);
  padding-top: 10px;
  font-size: 12.5px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  /* The host approval band is shorter than this detail: scroll inside it so the
     diff, the could-break line and the rung note are reachable, never clipped. */
  max-height: 260px;
  overflow-y: auto;
  overscroll-behavior: contain;
}
[data-atl="junction-meta"] {
  font-size: 10.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-tertiary);
}
[data-atl="junction-change"] {
  margin-top: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  padding: 6px 0;
  max-height: 180px;
  overflow: auto;
}
[data-atl="junction-file"] {
  padding: 0 10px 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: var(--cp);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
[data-atl="junction-need"] {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}
[data-atl="junction-strips"] { display: grid; gap: 12px; margin-top: 14px; }
[data-atl="junction-strip"] {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}
[data-atl="junction-strip-label"] { padding-top: 9px; font-size: 12.5px; color: var(--cp); }
[data-atl="junction-break"] {
  margin: 12px 0 0;
  font-size: 12.5px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
[data-atl="junction-break-label"] { color: var(--amb); font-weight: 600; }
[data-atl="junction"] [data-atl="proof-cell"] { cursor: default; }
[data-atl="junction-note"] {
  margin: 12px 0 0;
  font-size: 12px;
  line-height: 17px;
  color: var(--cp);
  text-align: end;
}
[data-atl="junction-line"] {
  padding: 0 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  line-height: 16px;
  white-space: pre;
  color: var(--dsw-alias-label-secondary);
}
[data-atl="junction-line"][data-kind="add"] {
  color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 55%, var(--dsw-alias-label-primary));
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent);
}
[data-atl="junction-line"][data-kind="remove"] {
  color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 62%, var(--dsw-alias-label-primary));
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 14%, transparent);
}
[data-atl="recheck-button"]:focus-visible,
[data-atl="open-receipt-button"]:focus-visible {
  outline: 2px solid var(--dsw-alias-state-done-primary);
  outline-offset: 2px;
}
[data-atl="approval-command"] {
  margin: 10px 0 0;
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  line-height: 16px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: var(--dsw-alias-label-secondary);
}
[data-atl="gate-chip"][data-state="blocked"] { color: var(--dsw-alias-state-warn-primary); }
[data-atl="recheck-button"],
[data-atl="open-receipt-button"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  transition: background .14s ease, border-color .14s ease, box-shadow .14s ease, transform .06s ease;
}
[data-atl="open-receipt-button"] { background: transparent; color: var(--dsw-alias-label-secondary); }
[data-atl="open-receipt-button"]:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  color: var(--dsw-alias-label-primary);
}
[data-atl="recheck-button"]:hover:not(:disabled) { border-color: var(--dsw-alias-border-l1); }
[data-atl="recheck-button"]:active:not(:disabled),
[data-atl="open-receipt-button"]:active:not(:disabled) { transform: translateY(1px); }
[data-atl="recheck-button"]:focus-visible,
[data-atl="open-receipt-button"]:focus-visible {
  outline: 2px solid var(--dsw-alias-state-done-primary);
  outline-offset: 2px;
}
[data-atl="recheck-button"]:disabled { cursor: default; color: var(--dsw-alias-label-tertiary); }
[data-atl="recheck-button"][data-emphasis="primary"]:hover:not(:disabled) { filter: brightness(1.06); }
[data-atl="receipt-detail"] {
  margin: 0 12px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
  overflow: hidden;
}
[data-atl="receipt-head"] {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
[data-atl="receipt-title"] { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); }
[data-atl="receipt-close"] {
  margin-inline-start: auto;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}
[data-atl="receipt-close"]:hover { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); }
[data-atl="receipt-body"] { max-height: 300px; overflow: auto; padding: 12px; display: grid; gap: 10px; }
[data-atl="receipt-body"]::-webkit-scrollbar { width: 10px; }
[data-atl="receipt-body"]::-webkit-scrollbar-thumb { background: var(--dsw-alias-border-l2); border-radius: 6px; }
[data-atl="receipt-meta"],
[data-atl="receipt-rows"] {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 4px 12px;
  margin: 0;
  font-size: 12px;
  line-height: 18px;
}
[data-atl="receipt-meta"] dt,
[data-atl="receipt-rows"] dt { color: var(--dsw-alias-label-tertiary); }
[data-atl="receipt-meta"] dd,
[data-atl="receipt-rows"] dd {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
[data-atl="receipt-section"] { display: grid; gap: 8px; }
[data-atl="receipt-section-name"] { font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: var(--dsw-alias-label-tertiary); }
[data-atl="receipt-item"] { display: grid; gap: 4px; padding-top: 8px; border-top: 1px solid var(--dsw-alias-border-l1); }
[data-atl="receipt-item"]:first-child { padding-top: 0; border-top: 0; }
[data-atl="receipt-item-title"] { font-size: 12.5px; font-weight: 500; color: var(--dsw-alias-label-primary); }
[data-atl="open-receipt-button"] { background: transparent; }
[data-atl="recheck-button"] {
  border: 1px solid transparent;
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-bg-layer-1);
}
[data-atl="recheck-tint"] { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0; background: var(--dsw-alias-state-done-primary); animation: atl-recheck-tint 1.2s ease; }
@keyframes atl-recheck-tint { 0% { opacity: 0; } 15% { opacity: .07; } 100% { opacity: 0; } }
[data-atl="mark"] {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: ${ATL_MARK_GRADIENT};
  color: var(--dsw-alias-bg-layer-1);
  font-size: 11px;
  font-weight: 700;
}
[data-atl="mark"][data-size="sm"] { width: 16px; height: 16px; border-radius: 4px; font-size: 9px; }
[data-atl="mark"][data-size="xs"] { width: 14px; height: 14px; border-radius: 4px; font-size: 8px; }
[data-atl="gate-chip"] {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  min-width: 96px;
  max-width: 100%;
  flex: 0 1 auto;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 16px;
  white-space: nowrap;
  overflow: hidden;
}
[data-atl="gate-chip-text"] {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
[data-atl="verify-chip"] {
  display: inline-flex;
  min-width: 96px;
  max-width: 100%;
  overflow: hidden;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-done-primary) 35%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-done-primary) 10%, transparent);
  color: var(--dsw-alias-state-done-primary);
  font-size: 12px;
  line-height: 16px;
  cursor: pointer;
  white-space: nowrap;
}
[data-atl="recheck-strip"] {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 8px;
  padding: 6px 10px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
[data-atl="recheck-strip-text"] { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-atl="recheck-bar"] { flex: none; width: 120px; height: 4px; border-radius: 2px; background: var(--dsw-alias-border-l2); overflow: hidden; }
[data-atl="recheck-bar-fill"] { height: 100%; background: var(--dsw-alias-state-business-primary); transform-origin: left center; transition: transform .16s ease; }
[data-atl="recheck-percent"] { color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; }
[data-atl="strip-note"] { margin-inline-start: auto; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; }
[data-atl="trust-section"] { display: flex; flex-direction: column; }
[data-atl="trust-row"] {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  padding: 4px 8px;
  border-radius: 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
}
[data-atl="trust-row"] > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-atl="trust-row"] [data-atl="rung-pill"] { flex: none; }
[data-atl="trust-row"] [data-atl="row-meta"] { flex: none; white-space: nowrap; }
[data-atl="trust-row"]:hover { background: var(--dsw-alias-bg-layer-2); }
[data-atl="trust-row"] [data-atl="row-meta"] { margin-inline-start: auto; font-size: 12px; color: var(--dsw-alias-label-tertiary); }
[data-atl="trust-action"] { display: flex; align-items: center; gap: 8px; padding: 4px 8px 0; font-size: 13px; }
[data-atl="trust-action-link"] {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-state-done-primary);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
[data-atl="section-count"] { color: var(--dsw-alias-label-tertiary); font-size: 12px; }
[data-atl="panel-dot"] {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
[data-atl="panel-dot"] [data-atl="panel-dot-core"] {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-warn-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-warn-primary) 24%, transparent);
}
[data-atl="panel-dot"][data-tone="accent"] [data-atl="panel-dot-core"] { background: var(--dsw-alias-state-done-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-done-primary) 24%, transparent); }
[data-atl="hover-card"] { display: flex; flex-direction: column; }
[data-atl="session-lead-dot"] {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-done-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-done-primary) 18%, transparent);
}
[data-atl="session-lead-dot"][data-hidden="1"] { visibility: hidden; }
[data-atl="command-view"] {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
[data-atl="command-view"] code { color: var(--dsw-alias-label-primary); font-size: 12px; }
[data-atl="command-note"] { margin-inline-start: auto; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; }
[data-atl="trust-tab"] {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  height: 100%;
  overflow: auto;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
}
[data-atl="trust-tab"] h2 { margin: 0; font-size: 16px; font-weight: 600; }
[data-atl="trust-tab"] h3 { margin: 0; font-size: 12px; font-weight: 500; color: var(--dsw-alias-label-tertiary); }
[data-atl="ladder-row"] { display: flex; align-items: center; gap: 8px; height: 28px; padding: 0 8px; border-radius: 8px; color: var(--dsw-alias-label-secondary); }
[data-atl="ladder-row"][data-state="earned"] { background: color-mix(in srgb, var(--dsw-alias-state-done-primary) 12%, transparent); color: var(--dsw-alias-label-primary); }
[data-atl="ladder-name"] { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-atl="ladder-meta"] { font-size: 11.5px; color: var(--dsw-alias-label-tertiary); }
[data-atl="receipt-row"] { display: flex; align-items: center; gap: 8px; height: 28px; padding: 0 8px; color: var(--dsw-alias-label-secondary); }
[data-atl="plugin-card"] {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
}
[data-atl="plugin-card-copy"] { flex: 1 1 220px; min-width: 0; }
@container (max-width: 420px) {
  [data-atl="evidence-row"] {
    grid-template-columns: 18px minmax(84px, 152px) minmax(0, 1fr) 14px;
    gap: 8px;
  }
  [data-atl="evidence-chip"] { display: none; }
}
[data-atl="plugin-card-title"] { font-size: 14px; font-weight: 600; }
[data-atl="plugin-card-version"] { margin-inline-start: 6px; font-size: 11.5px; color: var(--dsw-alias-label-tertiary); }
[data-atl="plugin-card-desc"] { font-size: 12px; color: var(--dsw-alias-label-secondary); }
[data-atl="settings-sheet"] {
  flex: 1 0 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 14px;
  padding: 14px 0 0;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
[data-atl="settings-note"] { padding: 0 0 10px; font-size: 12px; color: var(--dsw-alias-label-tertiary); border-bottom: 1px solid var(--dsw-alias-border-l1); }
[data-atl="settings-toggle"] { display: flex; align-items: center; gap: 12px; padding: 12px 0; }
[data-atl="settings-toggle"] + [data-atl="settings-toggle"] { border-top: 1px solid var(--dsw-alias-border-l1); }
[data-atl="settings-toggle"] [data-atl="toggle-copy"] { flex: 1; min-width: 0; }
[data-atl="toggle-label"] { display: block; font-size: 13px; line-height: 18px; color: var(--dsw-alias-label-primary); }
[data-atl="toggle-desc"] { display: block; margin-top: 2px; font-size: 11.5px; line-height: 16px; color: var(--dsw-alias-label-tertiary); }
[data-atl="settings-toggle-control"] {
  flex: none; position: relative; width: 36px; height: 20px; padding: 0;
  border: 0; border-radius: 999px; color: transparent; font-size: 0; cursor: pointer;
  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 35%, transparent);
  transition: background .15s ease;
}
[data-atl="settings-toggle-control"]::after {
  content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px;
  border-radius: 50%; background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent);
  transition: transform .15s ease;
}
[data-atl="settings-toggle-control"][data-on="1"] { background: var(--dsw-alias-button-primary-fill); }
[data-atl="settings-toggle-control"][data-on="1"]::after { transform: translateX(16px); }
[data-atl="settings-toggle-control"]:focus-visible { outline: 2px solid var(--dsw-alias-button-primary-fill); outline-offset: 2px; }
[data-atl="settings-footer"] { margin-top: 8px; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l1); font-size: 12px; color: var(--dsw-alias-label-tertiary); }
/* ------------------------------------------------------------------------- */
/* The Proof Ledger \u2014 claims left, proof right, one line open                 */
/* ------------------------------------------------------------------------- */
[data-atl="card"][data-atl-scope] {
  position: relative;
  border-radius: 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-layer-2) 52%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 132px);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent),
    0 24px 48px -36px color-mix(in srgb, var(--dsw-alias-label-primary) 45%, transparent);
  overflow: clip;
  animation: atl-settle 220ms cubic-bezier(.22,1,.36,1);
}
@keyframes atl-settle {
  from { opacity: 0; transform: translateY(5px) scale(.996); }
  to { opacity: 1; transform: none; }
}
[data-atl="card"][data-atl-scope] [data-atl="card-header"] {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: 16px;
  padding: 18px 18px 12px;
}

[data-atl="card"][data-atl-scope="tab"] [data-atl="card-title"] { -webkit-line-clamp: 3; }
[data-atl="card"] [data-atl="card-title"] {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin: 7px 0 0;
  font-size: 15.5px;
  line-height: 21px;
  font-weight: 600;
  letter-spacing: -0.011em;
  color: var(--dsw-alias-label-primary);
}
[data-atl="card"] [data-atl="card-sub"] {
  margin-top: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary);
}
[data-atl="card"] [data-atl="rung-pill"] {
  height: 22px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: transparent;
  font-size: 11px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: var(--dsw-alias-label-secondary);
}
[data-atl="card"] [data-atl="evidence-row"] {
  display: grid;
  grid-template-columns: 14px minmax(84px, 118px) minmax(0, 1fr) minmax(56px, 104px) 12px;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 42px;
  padding: 0 10px;
  border: 0;
  border-top: 1px solid var(--dsw-alias-border-l1);
  border-radius: 0;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12.5px;
  line-height: 18px;
  text-align: start;
  cursor: pointer;
}
[data-atl="card"] [data-atl="evidence-row"]:first-child { border-top-color: transparent; }
[data-atl="card"] [data-atl="evidence-row"]:hover { background: var(--dsw-alias-bg-layer-2); }
[data-atl="card"] [data-atl="evidence-row"][data-open="1"] {
  background: var(--dsw-alias-bg-layer-2);
  border-radius: 10px 10px 0 0;
  border-top-color: transparent;
}
[data-atl="card"] [data-atl="evidence-question"] { font-weight: 500; color: var(--dsw-alias-label-secondary); white-space: nowrap; }
[data-atl="card"] [data-atl="evidence-row"][data-open="1"] [data-atl="evidence-question"] { color: var(--dsw-alias-label-primary); font-size: 13.5px; }
[data-atl="card"] [data-atl="evidence-chip"] {
  justify-self: end;
  max-width: 132px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 2px 6px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 5px;
  background: transparent;
  font-size: 10.5px;
  line-height: 14px;
  color: var(--dsw-alias-label-tertiary);
}
[data-atl="card"] [data-atl="evidence-row"][data-artifact="0"] [data-atl="evidence-chip"] {
  border-style: dashed;
  clip-path: polygon(0 0, 100% 0, 100% 58%, calc(100% - 6px) 100%, 0 100%);
}
[data-atl="card"] [data-atl="evidence-glyph"] { width: 12px; height: 12px; color: var(--dsw-alias-label-tertiary); }
[data-atl="card"] [data-atl="evidence-row"][data-status="ok"] [data-atl="evidence-glyph"],
[data-atl="card"] [data-atl="evidence-row"][data-status="verified"] [data-atl="evidence-glyph"] { color: var(--dsw-alias-state-done-primary); }
[data-atl="card"] [data-atl="evidence-row"][data-status="stale"] [data-atl="evidence-glyph"] { color: var(--dsw-alias-state-warn-primary); }
[data-atl="card"] [data-atl="evidence-row"][data-status="failed"] [data-atl="evidence-glyph"] { color: var(--dsw-alias-state-error-primary); }
[data-atl="card"] [data-atl="evidence-chevron"] { color: var(--dsw-alias-label-tertiary); transition: transform 180ms cubic-bezier(.22,1,.36,1); }
[data-atl="card"] [data-atl="evidence-row"][data-open="1"] [data-atl="evidence-chevron"] { transform: rotate(90deg); }
[data-atl="card"] [data-atl="evidence-detail"] {
  margin: 0 10px;
  padding: 2px 12px 14px 34px;
  border-radius: 0 0 10px 10px;
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: inset 2px 0 0 color-mix(in srgb, var(--dsw-alias-state-done-primary) 34%, transparent);
  display: block;
  animation: atl-open 170ms cubic-bezier(.22,1,.36,1);
}
@keyframes atl-open {
  from { opacity: 0; transform: translateY(-3px); }
  to { opacity: 1; transform: none; }
}
[data-atl="card"] [data-atl="evidence-answer-full"] {
  margin: 0;
  font-size: 15px;
  line-height: 23px;
  letter-spacing: -0.003em;
  color: var(--dsw-alias-label-primary);
  overflow-wrap: anywhere;
}
[data-atl="card"] [data-atl="card-actions"] { display: flex; align-items: center; justify-content: flex-end; gap: 6px; padding: 0; }
[data-atl="card"] [data-atl="open-receipt-button"],
[data-atl="card"] [data-atl="verdict-line-open"] {
  height: 32px;
  padding: 0 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
}
[data-atl="card"] [data-atl="open-receipt-button"]:hover,
[data-atl="card"] [data-atl="verdict-line-open"]:hover { background: var(--dsw-alias-bg-layer-2); }
[data-atl="card"] [data-atl="recheck-button"] {
  height: 32px;
  padding: 0 14px;
  border: 0;
  border-radius: 9px;
  background: var(--dsw-alias-label-primary);
  color: var(--dsw-alias-bg-layer-1);
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
[data-atl="card"] [data-atl="recheck-button"]:hover:not(:disabled) { filter: brightness(1.05); }
[data-atl="card"] [data-atl="recheck-button"]:disabled { opacity: .55; cursor: default; }
@container (max-width: 430px) {
  [data-atl="card"] [data-atl="card-header"] { grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 16px 14px 10px; }
  [data-atl="card"] [data-atl="evidence-row"] {
    grid-template-columns: 12px minmax(0, 1fr) 12px;
    grid-template-areas: "g c ch" "g a ch";
    height: auto;
    padding: 10px;
    row-gap: 2px;
  }
  [data-atl="card"] [data-atl="evidence-glyph"] { grid-area: g; }
  [data-atl="card"] [data-atl="evidence-question"] { grid-area: c; }
  [data-atl="card"] [data-atl="evidence-chip"] { display: none; }
  [data-atl="card"] [data-atl="evidence-chevron"] { grid-area: ch; }
  [data-atl="card"] [data-atl="evidence-detail"] { padding-left: 24px; }
}
/* Softer trust-tab sections: no dashboard boxes, no heavy earned fill. */
[data-atl="ladder-row"] { height: 26px; padding: 0 2px; border-radius: 0; background: none; }
[data-atl="ladder-row"][data-state="earned"] { background: none; color: var(--dsw-alias-label-primary); }
[data-atl="ladder-row"][data-state="earned"] [data-atl="ladder-name"]::before {
  content: "";
  display: inline-block;
  width: 4px;
  height: 4px;
  margin-inline-end: 7px;
  border-radius: 50%;
  background: var(--dsw-alias-state-done-primary);
  vertical-align: 2px;
}
[data-atl="ladder-name"] { font-size: 12.5px; }
[data-atl="ladder-meta"] { font-size: 11px; }
[data-atl="receipt-row"] { height: 30px; border-radius: 6px; }
[data-atl="receipt-row"]:hover { background: var(--dsw-alias-bg-layer-2); }
[data-atl="trust-tab"] h3 { font-size: 11px; font-weight: 500; letter-spacing: 0.02em; color: var(--dsw-alias-label-tertiary); }

/* ------------------------------------------------------------------------- */
/* Native ATL: one card, three strips                                        */
/* ------------------------------------------------------------------------- */
[data-atl="card"][data-atl-scope], [data-atl="trust-tab"], [data-atl="junction"] {
  --atl: var(--dsw-alias-state-done-primary);
  --atb: color-mix(in srgb, var(--atl) 9%, transparent);
  --amb: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 74%, var(--dsw-alias-label-primary));
  --ambf: var(--dsw-alias-state-warn-primary);
  --amb-bg: color-mix(in srgb, var(--ambf) 11%, transparent);
  --rose: var(--dsw-alias-state-error-primary);
  --rose-bg: color-mix(in srgb, var(--rose) 7%, transparent);
  --sf: var(--dsw-alias-bg-layer-1);
  --sf2: var(--dsw-alias-bg-layer-2);
  --bd: var(--dsw-alias-border-l1);
  --tx: var(--dsw-alias-label-primary);
  --t2: var(--dsw-alias-label-secondary);
  --cp: var(--dsw-alias-label-tertiary);
  --on: var(--dsw-alias-bg-layer-1);
  --sh: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent), 0 10px 30px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}
[data-atl="card"][data-atl-scope] {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 20px;
  border: 1px solid var(--bd);
  border-radius: 16px;
  background: var(--sf);
  box-shadow: var(--sh);
  container-type: inline-size;
  animation: atl-settle 200ms cubic-bezier(.22,1,.36,1);
}
[data-atl="card"][data-atl-scope] [data-atl="card-header"] {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr) auto;
  gap: 14px;
  align-items: start;
  padding: 0;
}
[data-atl="card"][data-atl-scope] [data-atl="card-summary"] { display: block; grid-column: 2; grid-row: 1; min-width: 0; }
[data-atl="card"][data-atl-scope] [data-atl="mark"] { width: 32px; height: 32px; border-radius: 9px; background: var(--atl); color: var(--on); font: 600 15px/1 inherit; display: grid; place-items: center; grid-column: 1; grid-row: 1; }
[data-atl="card"][data-atl-scope] [data-atl="card-title"] {
  display: block;
  -webkit-line-clamp: unset;
  overflow: visible;
  margin: 0;
  font-size: 17px;
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--tx);
}
[data-atl="card"][data-atl-scope] [data-atl="card-sub"] {
  margin: 2px 0 0;
  overflow: visible;
  white-space: normal;
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--t2);
}
[data-atl="card"][data-atl-scope] [data-atl="card-actions"] { display: flex; align-items: flex-start; gap: 8px; padding: 0; grid-column: 3; grid-row: 1; }
[data-atl="card"][data-atl-scope] [data-atl="verdict-line-open"],
[data-atl="card"][data-atl-scope] [data-atl="open-receipt-button"],
[data-atl="trust-tab"] [data-atl="open-receipt-button"] {
  height: 36px;
  padding: 0 14px;
  border: 1px solid var(--bd);
  border-radius: 10px;
  background: var(--sf);
  color: var(--tx);
  font: 500 13.5px/1 inherit;
  cursor: pointer;
}
[data-atl="card"][data-atl-scope] [data-atl="recheck-button"],
[data-atl="trust-tab"] [data-atl="recheck-button"] {
  height: 36px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: var(--tx);
  color: var(--sf);
  font: 600 13.5px/1 inherit;
  cursor: pointer;
}
[data-atl="card"][data-atl-scope] [data-atl="recheck-button"]:disabled { opacity: .55; cursor: default; }
[data-atl="card-rows"] { display: flex; flex-direction: column; gap: 14px; }
[data-atl="card-line"] { display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 14px; align-items: start; }
[data-atl="card-line-label"] { padding-top: 9px; font-size: 12.5px; color: var(--cp); }
[data-atl="rung-track"] { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px 4px; padding-top: 9px; }
[data-atl="rung-seg"] { display: block; height: 8px; border-radius: 3px; border: 1px solid var(--bd); background: var(--sf2); }
[data-atl="rung-seg"][data-state="earned"] { background: var(--atl); border-color: var(--atl); }
[data-atl="rung-seg"][data-state="next"] { background: var(--amb-bg); border: 1.5px solid var(--ambf); }
[data-atl="rung-seg"][data-state="capped"] {
  background: repeating-linear-gradient(135deg, var(--atl) 0 2px, transparent 2px 5px);
  border-color: var(--atl);
}
[data-atl="rung-earned"], [data-atl="rung-next"] { grid-row: 2; font-size: 12.5px; font-weight: 500; white-space: nowrap; }
[data-atl="rung-earned"] { justify-self: end; color: var(--atl); }
[data-atl="rung-next"] { justify-self: start; color: var(--amb); }
[data-atl="proof-track"] { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
[data-atl="proof-cell"] {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
  padding: 10px;
  border: 0;
  border-radius: 10px;
  background: var(--sf2);
  color: var(--tx);
  font: inherit;
  font-size: 13px;
  text-align: start;
  cursor: pointer;
}
[data-atl="proof-cell"]:focus-visible { outline: 2px solid var(--atl); outline-offset: 2px; }
[data-atl="proof-label"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-atl="proof-method"] {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  color: var(--cp);
}
[data-atl="proof-cell"][data-state="missing"] { background: var(--amb-bg); outline: 1.5px dashed var(--ambf); outline-offset: -1.5px; }
[data-atl="proof-cell"][data-state="stale"] { background: var(--amb-bg); outline: 1.5px solid var(--ambf); outline-offset: -1.5px; }
[data-atl="proof-cell"][data-state="failed"] { background: var(--rose-bg); outline: 1.5px solid var(--rose); outline-offset: -1.5px; }
[data-atl="proof-cell"][data-state="missing"] [data-atl="proof-method"],
[data-atl="proof-cell"][data-state="stale"] [data-atl="proof-method"] { color: var(--amb); }
[data-atl="proof-cell"][data-state="failed"] [data-atl="proof-method"] { color: var(--rose); }
[data-atl="valid-track"] { display: flex; align-items: center; gap: 14px; padding-top: 4px; min-width: 0; }
[data-atl="valid-ticks"] { display: flex; gap: 3px; flex: 0 1 160px; }
[data-atl="valid-tick"] { flex: 1 1 0; height: 6px; border-radius: 2px; border: 1px solid var(--bd); background: var(--sf2); }
[data-atl="valid-tick"][data-on="1"] { background: var(--atl); border-color: var(--atl); }
[data-atl="valid-track"][data-state="warn"] [data-atl="valid-tick"][data-on="1"] { background: var(--ambf); border-color: var(--ambf); }
[data-atl="valid-track"][data-state="void"] [data-atl="valid-ticks"] { height: 0; border-top: 2px dotted var(--rose); align-self: center; }
[data-atl="valid-track"][data-state="void"] [data-atl="valid-tick"] { display: none; }
[data-atl="valid-text"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; color: var(--t2); }
[data-atl="card"] [data-atl="evidence-detail"] { display: block; margin: 0 0 8px; }
[data-atl="trust-tab"] { display: flex; flex-direction: column; gap: 20px; padding: 20px 24px; container-type: inline-size; }
[data-atl="trust-head"] { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
[data-atl="trust-title"] { font-size: 17px; font-weight: 600; color: var(--tx); }
[data-atl="trust-sub"] { font-size: 12.5px; color: var(--cp); }
[data-atl="trust-block"] { display: flex; flex-direction: column; gap: 8px; }
[data-atl="trust-statement"] { font-size: 14px; font-weight: 600; color: var(--tx); }
[data-atl="trust-tab"] [data-atl="rung-track"] { padding-top: 0; }
[data-atl="ladder"] { display: flex; flex-direction: column; gap: 4px; margin-top: 2px; }
[data-atl="ladder-row"] { display: flex; gap: 10px; align-items: center; height: auto; padding: 7px 10px; border-radius: 8px; background: none; color: var(--cp); font-size: 13.5px; }
[data-atl="ladder-row"] b { font-weight: 600; }
[data-atl="ladder-row"][data-state="next"] { outline: 1.5px solid var(--ambf); background: var(--amb-bg); color: var(--amb); }
[data-atl="ladder-row"][data-state="earned"] { background: var(--atb); color: var(--atl); }
[data-atl="ladder-row"] [data-atl="ladder-meta"] { margin-inline-start: auto; font-size: 12.5px; }
[data-atl="ladder-more"] { align-self: flex-start; padding: 4px 2px; border: 0; background: none; color: var(--cp); font: inherit; font-size: 12.5px; cursor: pointer; }
[data-atl="trust-why"] { font-size: 12.5px; color: var(--cp); }
[data-atl="trust-section-head"] { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
[data-atl="trust-section-title"] { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; font-weight: 600; color: var(--tx); }
[data-atl="receipt-meta"] { margin-bottom: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; color: var(--cp); }
[data-atl="receipt-item"] { border-top: 1px solid var(--bd); }
[data-atl="receipt-item"] [data-atl="evidence-row"] {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) auto 14px;
  gap: 10px;
  align-items: center;
  width: 100%;
  height: auto;
  padding: 9px 0;
  border: 0;
  background: none;
  color: var(--tx);
  font: inherit;
  font-size: 13.5px;
  text-align: start;
  cursor: pointer;
}
[data-atl="receipt-item"] [data-atl="evidence-question"] { font-weight: 400; white-space: normal; }
[data-atl="receipt-item"] [data-atl="evidence-chip"] {
  justify-self: end;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 2px 8px;
  border: 0;
  border-radius: 6px;
  background: var(--sf2);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  color: var(--cp);
}
[data-atl="receipt-item"][data-open="1"] [data-atl="evidence-row"] { border-top-color: transparent; }
[data-atl="receipt-item"] [data-atl="evidence-detail"] {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 4px 0 8px;
  padding: 12px 14px;
  border: 1.5px dashed var(--ambf);
  border-radius: 12px;
  background: var(--amb-bg);
  box-shadow: none;
}
[data-atl="receipt-item"][data-status="ok"] [data-atl="evidence-detail"],
[data-atl="receipt-item"][data-status="verified"] [data-atl="evidence-detail"] {
  border: 1px solid var(--bd);
  background: var(--sf2);
}
[data-atl="receipt-item"] [data-atl="evidence-answer-full"] { margin: 0; font-size: 13px; line-height: 1.5; color: var(--tx); }
[data-atl="receipt-run"] {
  margin: 0 0 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12.5px;
  line-height: 18px;
  color: var(--amb);
}
[data-atl="receipt-run"] code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12.5px; color: var(--amb); white-space: pre-wrap; overflow-wrap: anywhere; }
[data-atl="run-it"] { align-self: start; width: auto; height: 30px; padding: 0 12px; border: 1px solid var(--bd); border-radius: 9px; background: var(--sf); color: var(--tx); font: 500 12.5px/1 inherit; cursor: pointer; }
[data-atl="receipt-row"] { display: grid; grid-template-columns: 96px minmax(0, 1fr) auto; gap: 10px; align-items: center; height: auto; width: 100%; padding: 7px 0; border: 0; border-top: 1px solid var(--bd); background: transparent; color: var(--tx); font: inherit; font-size: 13.5px; text-align: start; cursor: pointer; }
[data-atl="receipt-empty"] { margin: 6px 0 0; font-size: 12.5px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
[data-atl="receipt-id"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12.5px; color: var(--cp); }
[data-atl="receipt-dots"] { display: flex; gap: 6px; }
[data-atl="receipt-dot"] { width: 14px; height: 14px; border-radius: 50%; border: 1.5px dashed var(--ambf); background: transparent; }
[data-atl="receipt-dot"][data-on="1"] { border: 1.5px solid var(--atl); background: var(--atl); }
[data-atl="receipt-row"] [data-atl="receipt-meta"] { margin: 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; color: var(--cp); }
[data-atl="trust-tab"] > [data-atl="trust-block"] > [data-atl="receipt-meta"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@container (max-width: 430px) {
  [data-atl="card"][data-atl-scope] { padding: 14px; gap: 14px; }
  [data-atl="card"][data-atl-scope] [data-atl="card-header"] { grid-template-columns: 32px minmax(0, 1fr); }
  [data-atl="card"][data-atl-scope] [data-atl="card-actions"] { grid-column: 1 / -1; grid-row: 2; justify-content: flex-end; }
  [data-atl="card"][data-atl-scope] [data-atl="card-title"] { font-size: 15.5px; }
  [data-atl="card-line"] { grid-template-columns: 44px minmax(0, 1fr); gap: 10px; }
  [data-atl="card-line-label"] { padding-top: 8px; font-size: 11.5px; }
  [data-atl="proof-cell"] { padding: 7px; gap: 6px; font-size: 10.5px; }
  [data-atl="proof-method"] { display: none; }
  [data-atl="proof-label"] { white-space: nowrap; overflow: visible; text-overflow: clip; letter-spacing: -0.01em; line-height: 1.2; }
  [data-atl="rung-earned"], [data-atl="rung-next"] { font-size: 10.5px; }
  [data-atl="valid-ticks"] { flex-basis: 110px; }
  [data-atl="valid-text"] { font-size: 11.5px; }
  [data-atl="trust-tab"] { padding: 14px; gap: 16px; }
  [data-atl="trust-tab"] [data-atl="receipt-item"] [data-atl="evidence-chip"] { display: none; }
  [data-atl="trust-tab"] [data-atl="evidence-row"] { grid-template-columns: 20px minmax(0, 1fr) 14px; }
}
[data-atl="chip-rung"] { display: inline-flex; gap: 2px; margin-inline-end: 6px; }
[data-atl="chip-rung"] i { width: 4px; height: 8px; border-radius: 1.5px; background: var(--dsw-alias-border-l2); }
[data-atl="chip-rung"] i[data-on="1"] { background: var(--dsw-alias-state-done-primary); }
[data-atl="chip-rung"] i[data-on="next"] { background: transparent; border: 1px solid var(--dsw-alias-state-warn-primary); }
/* Evidence intake: the tab's own form (the plugin's only write surface). */
[data-atl="trust-actions"] { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
[data-atl="evidence-open"] {
  background: transparent;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  color: var(--dsw-alias-label-secondary);
  padding: 6px 10px;
  font-size: 12.5px;
  cursor: pointer;
}
[data-atl="evidence-open"]:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); }
[data-atl="evidence-form"] {
  display: grid;
  gap: 10px;
  padding: 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
}
[data-atl="evidence-form-head"] { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
[data-atl="evidence-form-note"] { font-size: 11.5px; color: var(--dsw-alias-label-tertiary); text-align: end; }
[data-atl="evidence-field"] { display: grid; gap: 6px; }
[data-atl="evidence-field-label"] { font-size: 11.5px; font-weight: 500; color: var(--dsw-alias-label-secondary); }
[data-atl="evidence-field"] input,
[data-atl="evidence-field"] textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 6px 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  line-height: 18px;
}
[data-atl="evidence-field"] textarea { min-height: 48px; resize: vertical; }
[data-atl="evidence-field"] input::placeholder,
[data-atl="evidence-field"] textarea::placeholder { color: var(--dsw-alias-label-tertiary); }
[data-atl="evidence-form-actions"] { display: flex; gap: 8px; justify-content: flex-end; }
[data-atl="evidence-save"] {
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-bg-layer-1);
}
[data-atl="evidence-save"]:disabled { cursor: default; opacity: .6; }
[data-atl="evidence-cancel"] {
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 12.5px;
  cursor: pointer;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
}
[data-atl="evidence-cancel"]:hover { color: var(--dsw-alias-label-primary); }
[data-atl="evidence-open"]:focus-visible,
[data-atl="evidence-save"]:focus-visible,
[data-atl="evidence-cancel"]:focus-visible,
[data-atl="evidence-field"] input:focus-visible,
[data-atl="evidence-field"] textarea:focus-visible { outline: 2px solid var(--dsw-alias-border-l2); outline-offset: 1px; }
/* QA review lanes (#175): lane rung, review rate, reason and referee controls. */
[data-atl="lanes-section"] { display: flex; flex-direction: column; gap: 12px; }
[data-atl="lanes-head"] { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
[data-atl="lanes-policy"] { font-size: 11.5px; color: var(--dsw-alias-label-tertiary); }
[data-atl="lane-create-form"],
[data-atl="lane-outcome-form"],
[data-atl="lane-decision-form"] { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
[data-atl="lanes-section"] input,
[data-atl="lanes-section"] select {
  min-width: 0;
  padding: 5px 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
}
[data-atl="lanes-section"] input { flex: 1 1 110px; }
[data-atl="lanes-section"] button {
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  padding: 5px 10px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
[data-atl="lanes-section"] button:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); }
[data-atl="lane-create"] { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-bg-layer-1); border-color: transparent; }
[data-atl="lanes-list"] { display: flex; flex-direction: column; gap: 10px; }
[data-atl="lane-card"] { display: flex; flex-direction: column; gap: 8px; padding: 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; }
[data-atl="lane-card-head"] { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
[data-atl="lane-title"] { font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
[data-atl="lane-badges"] { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
[data-atl="lane-rung"], [data-atl="lane-rate"] { padding: 1px 6px; border-radius: 5px; background: var(--dsw-alias-bg-layer-2); font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
[data-atl="lane-counts"] { font-size: 11.5px; color: var(--dsw-alias-label-tertiary); white-space: nowrap; }
[data-atl="lane-reason"] { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
[data-atl="lane-pending"] { display: flex; flex-direction: column; gap: 6px; padding: 8px; border-radius: 8px; background: var(--dsw-alias-bg-layer-2); font-size: 12px; color: var(--dsw-alias-label-secondary); }
[data-atl="lane-pending-row"] { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
[data-atl="lane-decision"] { display: flex; flex-direction: column; gap: 6px; }
[data-atl="lane-decision-result"] { padding: 8px; border-radius: 8px; background: var(--dsw-alias-bg-layer-2); font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
[data-atl="lane-decision-result"] strong { color: var(--dsw-alias-label-primary); }
[data-atl="lanes-section"] input:focus-visible,
[data-atl="lanes-section"] select:focus-visible,
[data-atl="lanes-section"] button:focus-visible { outline: 2px solid var(--dsw-alias-border-l2); outline-offset: 1px; }
/* Browser surfaces belong to the system too. */
[data-atl] ::selection { background: color-mix(in srgb, var(--dsw-alias-state-done-primary) 30%, transparent); color: var(--dsw-alias-label-primary); }
[data-atl] textarea,
[data-atl] input { caret-color: var(--dsw-alias-state-done-primary); }
@media (prefers-reduced-motion: reduce) {
  [data-atl] { animation: none !important; transition: none !important; }
}
`;
function installAtlStyles(documentLike = globalThis.document) {
  if (!documentLike) return () => {
  };
  const existing = documentLike.getElementById(ATL_STYLE_ELEMENT_ID);
  const element = documentLike.createElement("style");
  element.id = ATL_STYLE_ELEMENT_ID;
  element.textContent = ATL_CSS;
  if (existing && existing.parentNode) existing.parentNode.replaceChild(element, existing);
  else documentLike.head.appendChild(element);
  return () => {
    if (element.parentNode) element.parentNode.removeChild(element);
  };
}

// deepseek/dsh/web/turn.mjs
var CLEAN_KINDS = /* @__PURE__ */ new Set(["completed"]);
var DIRTY_WORDS = /* @__PURE__ */ new Set([
  "failed",
  "error",
  "aborted",
  "cancelled",
  "canceled",
  "interrupted",
  "quota",
  "timeout",
  "blocked",
  "max-tokens",
  "forked"
]);
function turnEndKind(turn) {
  const end = turn && turn.end && typeof turn.end === "object" ? turn.end : null;
  const data = end && end.data && typeof end.data === "object" ? end.data : null;
  const reason = data && data.reason && typeof data.reason === "object" ? data.reason : null;
  return reason && typeof reason.kind === "string" ? reason.kind.toLowerCase() : null;
}
function turnFinishedCleanly(turn) {
  if (!turn || turn.status !== "closed") return false;
  const end = turn.end && typeof turn.end === "object" ? turn.end : null;
  if (turn.error || end && end.error || turn.ok === false || end && end.ok === false || turn.failed === true) {
    return false;
  }
  const kind = turnEndKind(turn);
  if (kind !== null) return CLEAN_KINDS.has(kind);
  const words = [];
  [turn.reason, turn.outcome, end && end.reason, end && end.status, end && end.outcome].forEach((value) => {
    if (typeof value === "string") words.push(value.toLowerCase());
  });
  return !words.some((value) => DIRTY_WORDS.has(value));
}

// deepseek/plugins/atl-trust-client.mjs
var h = import_react.default.createElement;
var { useEffect, useRef, useState } = import_react.default;
var PACKAGE = "@depie99/dsh-atl-trust";
var TRUST_TAB_ID = PACKAGE + "/trust";
var TRUST_TAB_KIND = "atl-trust";
var SECTION_ID = "atl-trust";
var POLL_MS = 1e3;
var EVIDENCE_QUESTIONS = [
  "What changed?",
  "Why?",
  "What could break?",
  "Downstream impact?",
  "Objective achieved?"
];
var EVIDENCE_KEYS = [
  "what-changed",
  "why",
  "what-could-break",
  "downstream-impact",
  "objective-achieved"
];
var RUNG_NAMES = [
  "Assist",
  "Safe implementer",
  "Feedback loop",
  "Behavior verifier",
  "Bounded investigator",
  "Coordinated delivery"
];
function statusIcon(status) {
  const svg = { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" };
  if (status === "ok") return h("svg", svg, h("path", { d: "M2.6 6.4 4.8 8.6 9.4 3.7" }));
  if (status === "failed") return h("svg", svg, h("path", { d: "M3.4 3.4l5.2 5.2M8.6 3.4 3.4 8.6" }));
  if (status === "stale") {
    return h(
      "svg",
      svg,
      h("circle", { cx: 6, cy: 6, r: 4.2 }),
      h("path", { d: "M6 1.8a4.2 4.2 0 0 1 0 8.4z", fill: "currentColor", stroke: "none" })
    );
  }
  return h("svg", svg, h("circle", { cx: 6, cy: 6, r: 4.2, "stroke-dasharray": "1.8 2.2" }));
}
function chevronIcon() {
  return h("svg", { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M4.6 2.6 8 6l-3.4 3.4" }));
}
function closeIcon() {
  return h("svg", { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "aria-hidden": "true" }, h("path", { d: "M3 3l6 6M9 3 3 9" }));
}
var STATUS_DOT = { ok: "done", stale: "warning", failed: "error", missing: "idle" };
var snapshots = /* @__PURE__ */ new Map();
var watchers = /* @__PURE__ */ new Map();
var pollTimer = null;
var seqCounter = 0;
function snapshotKey(sessionId) {
  return sessionId || "__current__";
}
function notify(key) {
  const set = watchers.get(key);
  if (!set) return;
  for (const fn of [...set]) {
    try {
      fn();
    } catch {
    }
  }
}
function endpoint(path) {
  try {
    return new URL(path, document.baseURI).href;
  } catch {
    return path;
  }
}
function previewDataset() {
  try {
    const search = new URLSearchParams(location.search).get("atl") || "";
    if (search) return search;
    const hash = location.hash && location.hash.length > 1 ? location.hash.slice(1) : "";
    return (hash ? new URLSearchParams(hash).get("atl") : "") || "";
  } catch {
    return "";
  }
}
async function refresh(key) {
  const sessionId = key === "__current__" ? "" : key;
  const query = new URLSearchParams();
  if (sessionId) query.set("session", sessionId);
  const preview = previewDataset();
  if (preview) query.set("preview", preview);
  const url = endpoint("api/atl/trust/snapshot" + (query.toString() ? "?" + query.toString() : ""));
  let snapshot = null;
  try {
    const response = await fetch(url, { headers: { accept: "application/json" }, credentials: "same-origin" });
    if (response.ok) {
      const body = await response.json();
      if (body && typeof body === "object" && body.healthy === true) snapshot = body;
    }
  } catch {
    snapshot = null;
  }
  snapshots.set(key, { snapshot, seq: ++seqCounter });
  notify(key);
}
function ensurePolling() {
  if (pollTimer !== null) return;
  pollTimer = setInterval(() => {
    for (const key of watchers.keys()) {
      if (document.hidden) return;
      void refresh(key);
    }
  }, POLL_MS);
}
function stopPollingIfIdle() {
  if (pollTimer === null || watchers.size > 0) return;
  clearInterval(pollTimer);
  pollTimer = null;
}
function useSnapshot(sessionId) {
  const key = snapshotKey(sessionId);
  const [, force] = useState(0);
  useEffect(() => {
    let set = watchers.get(key);
    if (!set) {
      set = /* @__PURE__ */ new Set();
      watchers.set(key, set);
    }
    const notify2 = () => {
      force((value) => value + 1);
    };
    set.add(notify2);
    ensurePolling();
    void refresh(key);
    return () => {
      set.delete(notify2);
      stopPollingIfIdle();
    };
  }, [key]);
  const entry = snapshots.get(key);
  return entry ? entry.snapshot : null;
}
async function postAction(body) {
  try {
    const response = await fetch(endpoint("api/atl/trust/action"), {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body)
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) return result;
    for (const delay of [250, 900]) {
      setTimeout(() => {
        for (const key of watchers.keys()) void refresh(key);
      }, delay);
    }
    return result;
  } catch {
    return null;
  }
}
function rungOf(snapshot) {
  const rung = snapshot?.rung;
  if (!rung || typeof rung !== "object") return { level: 0, label: "L0", name: RUNG_NAMES[0], boundBy: "unknown" };
  const level = Number.isFinite(rung.level) ? rung.level : 0;
  return {
    level,
    cap: rung.cap === void 0 ? null : rung.cap,
    ceiling: Number.isFinite(rung.ceiling) ? rung.ceiling : 7,
    label: typeof rung.label === "string" ? rung.label : "L" + level,
    name: RUNG_NAMES[Math.max(0, Math.min(RUNG_NAMES.length - 1, level))],
    boundBy: typeof rung.boundBy === "string" ? rung.boundBy : "unknown"
  };
}
function verdictOf(snapshot) {
  return snapshot && snapshot.verdict && typeof snapshot.verdict === "object" ? snapshot.verdict : null;
}
function hasVerdict(snapshot) {
  const verdict = verdictOf(snapshot);
  return Boolean(verdict && verdict.itemId && verdict.status !== "none");
}
function isFiveOfFive(snapshot) {
  const verdict = verdictOf(snapshot);
  return Boolean(verdict && verdict.status === "verified" && verdict.total === 5 && verdict.passed === 5);
}
function recheckRunning(snapshot) {
  return Boolean(snapshot && snapshot.recheck && snapshot.recheck.running);
}
function gatesOpen(snapshot) {
  const gates = snapshot && Array.isArray(snapshot.gates) ? snapshot.gates : [];
  return gates.filter((gate) => !gate || gate.covered !== true);
}
function questionsOf(snapshot) {
  const rows = snapshot && Array.isArray(snapshot.questions) ? snapshot.questions : [];
  return rows;
}
function surfaceEnabled(snapshot, ids) {
  const config = snapshot && snapshot.config && typeof snapshot.config === "object" ? snapshot.config : {};
  const toggles = config.toggles && typeof config.toggles === "object" ? config.toggles : null;
  if (toggles) {
    for (const wanted of ids) {
      if (typeof toggles[wanted] === "boolean") return toggles[wanted];
    }
  }
  const list = Array.isArray(config.surfaces) ? config.surfaces : [];
  if (list.length === 0) return true;
  for (const wanted of ids) {
    const row = list.find((item) => {
      const id = String(item && item.id ? item.id : "");
      return id.toLowerCase() === wanted.toLowerCase();
    });
    if (row) return row.enabled !== false;
  }
  return true;
}
function usePassPulse(running, verified) {
  const [active, setActive] = useState(false);
  const wasRunning = useRef(false);
  useEffect(() => {
    const settled = wasRunning.current && !running;
    wasRunning.current = running;
    if (!settled || !verified) return void 0;
    setActive(true);
    const timer = setTimeout(() => {
      setActive(false);
    }, 1200);
    return () => {
      clearTimeout(timer);
    };
  }, [running, verified]);
  return active;
}
function mark(size = "") {
  return h("span", { "data-atl": "mark", "data-size": size || void 0, "aria-hidden": "true" }, "A");
}
function shortFact(value) {
  const text = String(value || "");
  if (!text) return "";
  const parts = text.split(/[\\/]/).filter(Boolean);
  const base = parts.length > 0 ? parts[parts.length - 1] : text;
  return base.length > 48 ? base.slice(0, 47) : base;
}
function clockOf(ms) {
  if (!Number.isFinite(ms)) return "";
  try {
    return new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  } catch {
    return "";
  }
}
function daysAgoOf(ms) {
  if (!Number.isFinite(ms)) return null;
  return Math.max(0, Math.floor((Date.now() - ms) / 864e5));
}
function labelOf(questions, key) {
  const row = (Array.isArray(questions) ? questions : []).find((question) => question && question.key === key);
  return row && row.label ? String(row.label) : String(key || "");
}
var latestTurnNumber = /* @__PURE__ */ new Map();
function TrustAutoOpen(props) {
  const snapshot = useSnapshot(props.sessionId);
  const item = snapshot && snapshot.trustTab && snapshot.trustTab.itemId ? String(snapshot.trustTab.itemId) : "";
  const seen = useRef(item);
  useEffect(() => {
    if (!item || item === seen.current) return;
    seen.current = item;
    openTrustTab(props.ctx, item);
  }, [item]);
  return null;
}
function openTrustTab(ctx, itemId) {
  try {
    if (!ctx || !ctx.sidebarRight || typeof ctx.sidebarRight.openTab !== "function") return;
    ctx.sidebarRight.openTab(TRUST_TAB_KIND, itemId ? { params: { itemId } } : {});
  } catch {
  }
}
function turnVerdict(snapshot, verdict) {
  const receipt = snapshot && snapshot.turnReceipt && typeof snapshot.turnReceipt === "object" ? snapshot.turnReceipt : null;
  const live = questionsOf(snapshot);
  const frozen = receipt && receipt.questions && receipt.itemId === verdict.itemId ? receipt.questions : null;
  const questions = frozen || live;
  const passed = Number.isFinite(receipt && receipt.passed) && frozen ? receipt.passed : questions.filter((question) => question && (question.status === "ok" || question.status === "verified")).length;
  const total = Number.isFinite(receipt && receipt.total) ? receipt.total : Number.isFinite(verdict.total) ? verdict.total : 5;
  const status = frozen ? receipt.ok ? "verified" : "failed" : String(verdict.status);
  return {
    questions,
    passed,
    total,
    status,
    frozen: Boolean(frozen),
    detail: frozen && receipt.detail ? receipt.detail : null,
    treeHash: frozen && receipt.treeHash ? receipt.treeHash : verdict.treeHash
  };
}
function TurnTailCard(props) {
  const snapshot = useSnapshot(props.sessionId);
  const running = recheckRunning(snapshot);
  const complete = isFiveOfFive(snapshot);
  usePassPulse(running, complete);
  const turn = props.turn;
  if (!snapshot) return null;
  if (!turn || turn.status !== "closed") return null;
  if (!turnFinishedCleanly(turn)) return null;
  if (!surfaceEnabled(snapshot, ["verdict"])) return null;
  const key = props.sessionId || "__current__";
  const number = Number.isFinite(turn.turn) ? turn.turn : null;
  if (number !== null) {
    const seen = latestTurnNumber.get(key);
    if (seen === void 0 || number > seen) latestTurnNumber.set(key, number);
    if (number < latestTurnNumber.get(key)) return null;
  }
  if (!hasVerdict(snapshot)) {
    return h("div", { "data-atl": "card-stopped" }, mark("sm"), h("span", null, "No changes \xB7 nothing to verify"));
  }
  const verdict = verdictOf(snapshot);
  const rung = rungOf(snapshot);
  const state = turnVerdict(snapshot, verdict);
  return h(NativeCard, {
    scope: "turn",
    itemId: String(verdict.itemId),
    questions: state.questions,
    passed: state.passed,
    total: state.total,
    status: state.status,
    detail: state.detail,
    treeHash: state.treeHash,
    rung,
    verdict,
    running,
    sessionId: props.sessionId,
    ctx: props.ctx,
    receiptHref: snapshot.receipt && typeof snapshot.receipt.href === "string" ? snapshot.receipt.href : ""
  });
}
var PROOF_LABELS = ["Changed", "Why", "Could break", "Downstream", "Objective"];
var PROOF_METHODS = ["diff", "note", "check", "scope", "test"];
function proofState(question) {
  const status = question && question.status ? question.status : "missing";
  if (status === "ok" || status === "verified") return "ok";
  if (status === "stale") return "stale";
  if (status === "failed") return "failed";
  return "missing";
}
function proofIcon(state) {
  const common = { width: 16, height: 16, viewBox: "0 0 16 16", "aria-hidden": "true", style: { flex: "0 0 auto" } };
  if (state === "ok") {
    return h(
      "svg",
      common,
      h("circle", { cx: 8, cy: 8, r: 8, fill: "var(--atl)" }),
      h("path", { d: "M4.6 8.2l2.4 2.4 4.4-4.9", fill: "none", stroke: "var(--on)", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" })
    );
  }
  if (state === "failed") {
    return h(
      "svg",
      common,
      h("circle", { cx: 8, cy: 8, r: 8, fill: "var(--rose)" }),
      h("path", { d: "M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2", stroke: "var(--on)", strokeWidth: 1.8, strokeLinecap: "round" })
    );
  }
  if (state === "stale") {
    return h(
      "svg",
      common,
      h("circle", { cx: 8, cy: 8, r: 6.9, fill: "none", stroke: "var(--ambf)", strokeWidth: 1.8 }),
      h("path", { d: "M8 1.1a6.9 6.9 0 0 1 0 13.8z", fill: "var(--ambf)" })
    );
  }
  return h("svg", common, h("circle", { cx: 8, cy: 8, r: 6.9, fill: "none", stroke: "var(--ambf)", strokeWidth: 1.8, strokeDasharray: "3.2 2.6" }));
}
function RungTrack({ rung, status }) {
  const level = rung && Number.isFinite(rung.level) ? Math.max(0, Math.min(5, rung.level)) : 0;
  const lapsed = status === "stale";
  const segments = [];
  for (let i = 0; i < 6; i += 1) {
    let state = "empty";
    if (i <= level) state = lapsed && i === level ? "capped" : "earned";
    else if (i === level + 1) state = lapsed ? "capped" : "next";
    segments.push(h("i", { key: i, "data-atl": "rung-seg", "data-state": state }));
  }
  return h(
    "div",
    { "data-atl": "rung-track" },
    ...segments,
    h("span", { "data-atl": "rung-earned", style: { gridColumn: String(level + 1) } }, "L" + level + " earned"),
    level < 5 ? h("span", { "data-atl": "rung-next", style: { gridColumn: String(level + 2) } }, "L" + (level + 1) + (lapsed ? " lapsed" : " needed")) : null
  );
}
function ProofTrack({ questions, onOpen }) {
  const Cell = typeof onOpen === "function" ? "button" : "div";
  return h(
    "div",
    { "data-atl": "proof-track" },
    ...PROOF_LABELS.map((label, index) => {
      const question = questions[index];
      const state = proofState(question);
      const answer = question && typeof question.answer === "string" ? question.answer : "";
      const method = state === "missing" ? question && question.status === "missing" ? "not run" : "no artifact" : state === "stale" ? "stale" : state === "failed" ? "failed" : PROOF_METHODS[index];
      return h(Cell, {
        key: label,
        "data-atl": "proof-cell",
        "data-state": state,
        title: label + (answer ? " \xB7 " + answer : " \xB7 no answer"),
        ...Cell === "button" ? { type: "button", onClick: () => onOpen(index) } : {}
      }, proofIcon(state), h("span", { "data-atl": "proof-label" }, label), h("small", { "data-atl": "proof-method" }, method));
    })
  );
}
function ValidTrack({ verdict, status, treeHash, explain }) {
  const daysLeft = verdict && Number.isFinite(verdict.expiresInDays) ? verdict.expiresInDays : null;
  const voided = status === "stale";
  const filled = voided ? 0 : daysLeft === null ? 7 : Math.max(0, Math.min(7, Math.ceil(daysLeft)));
  const warn = !voided && daysLeft !== null && daysLeft <= 2;
  const tail = explain ? " \xB7 valid until a covered file changes" : treeHash ? " \xB7 tree " + treeHash : "";
  const text = voided ? "Void \xB7 tree moved" : daysLeft === null ? "No expiry recorded" : daysLeft + " day" + (daysLeft === 1 ? "" : "s") + " left" + tail;
  return h(
    "div",
    { "data-atl": "valid-track", "data-state": voided ? "void" : warn ? "warn" : "ok" },
    h(
      "span",
      { "data-atl": "valid-ticks", "aria-hidden": "true" },
      ...Array.from({ length: 7 }, (_, i) => h("i", { key: i, "data-atl": "valid-tick", "data-on": !voided && i < filled ? "1" : "0" }))
    ),
    h("span", { "data-atl": "valid-text" }, text)
  );
}
function nativeCopy(status, questions, rung, verdict) {
  const rows = Array.isArray(questions) ? questions : [];
  const missing = rows.filter((q) => q && q.status === "missing");
  const next = "L" + Math.min(5, (rung.level || 0) + 1);
  if (status === "failed") return { title: "Re-sit failed.", sub: "The check did not pass. Your rung stays at " + rung.label + "." };
  if (status === "stale") return { title: "Evidence is stale.", sub: "The tree moved after this was recorded. Re-sit runs the checks again." };
  if (missing.length === 1) return { title: "One proof from " + next + ".", sub: missing[0].label + " has no artifact yet. Re-sit runs the check and records it." };
  if (missing.length > 1) return { title: missing.length + " proofs from " + next + ".", sub: "Next: " + missing[0].label + "." };
  if (status === "verified") {
    const days = verdict && Number.isFinite(verdict.expiresInDays) ? verdict.expiresInDays : null;
    if (days !== null && days <= 2) return { title: "Valid for " + days + " more day" + (days === 1 ? "" : "s") + ".", sub: "All five proofs hold. Re-sit renews them before they lapse." };
    return { title: "Nothing is held.", sub: "All five proofs are on this tree." };
  }
  return { title: "Nothing is held.", sub: "All five proofs are on this tree." };
}
function fetchReceipt(itemId, href, setText) {
  const preview = previewDataset();
  const raw = href || "api/atl/trust/receipt?item=" + encodeURIComponent(itemId);
  const target = new URL(raw, document.baseURI);
  if (preview) target.searchParams.set("preview", preview);
  void fetch(target.href, { headers: { accept: "application/json" }, credentials: "same-origin" }).then((response) => response.ok ? response.json() : null).then((body) => {
    setText(body && typeof body.markdown === "string" && body.markdown ? body.markdown : "Receipt unavailable.");
  }).catch(() => {
    setText("Receipt unavailable.");
  });
}
function NativeCard(props) {
  const { scope, itemId, questions, status, rung, running, sessionId, ctx, detail, verdict } = props;
  const [receiptText, setReceiptText] = useState("");
  const copy = nativeCopy(status, questions, rung, verdict);
  const openReceipt = () => {
    if (receiptText) {
      setReceiptText("");
      return;
    }
    fetchReceipt(itemId, props.receiptHref, setReceiptText);
  };
  return h(
    "div",
    {
      "data-atl": "card",
      "data-atl-scope": scope,
      "data-item": itemId,
      "data-status": status,
      title: "Receipt " + itemId + (detail ? " \xB7 " + detail : "")
    },
    props.tint ? h("div", { "data-atl": "recheck-tint", "data-pulse": running ? "0" : "1", "aria-hidden": "true" }) : null,
    h(
      "div",
      { "data-atl": "card-header" },
      mark("lg"),
      h(
        "div",
        { "data-atl": "card-summary" },
        h("h2", { "data-atl": "card-title" }, copy.title),
        h("p", { "data-atl": "card-sub" }, copy.sub)
      ),
      h(
        "div",
        { "data-atl": "card-actions" },
        scope === "turn" ? h("button", { type: "button", "data-atl": "verdict-line-open", "data-emphasis": "ghost", onClick: () => openTrustTab(ctx, itemId) }, "Details") : null,
        h("button", {
          type: "button",
          "data-atl": "recheck-button",
          "data-emphasis": "primary",
          disabled: running,
          onClick: () => {
            void postAction({ action: "recheck", itemId, sessionId: sessionId || null });
          }
        }, running ? h(import_react.default.Fragment, null, h("span", { "data-atl": "spinner", "aria-hidden": "true" }), "Re-verifying\u2026") : "Re-verify evidence")
      )
    ),
    h(
      "div",
      { "data-atl": "card-rows" },
      h("div", { "data-atl": "card-line" }, h("span", { "data-atl": "card-line-label" }, "Rung"), h(RungTrack, { rung, status })),
      h("div", { "data-atl": "card-line" }, h("span", { "data-atl": "card-line-label" }, "Proof"), h(ProofTrack, { questions, onOpen: () => openTrustTab(ctx, itemId) })),
      h("div", { "data-atl": "card-line" }, h("span", { "data-atl": "card-line-label" }, "Valid"), h(ValidTrack, { verdict, status, treeHash: props.treeHash }))
    ),
    receiptText ? h(ReceiptView, { text: receiptText, onClose: () => setReceiptText("") }) : null
  );
}
function approvalCommandOf(useChat, callId) {
  return useChat((chat) => {
    for (const node of chat.nodes.values()) {
      const root = node && node.kind === "tool-call" ? node.data.root : void 0;
      if (root === void 0 || root.callId !== callId || "kind" in root || root.phase !== "start") continue;
      try {
        const args = JSON.parse(root.argsRaw);
        const command = root.name === "terminal_send" ? args.text : args.command;
        return typeof command === "string" && command.length > 0 ? command : null;
      } catch {
        return null;
      }
    }
    return null;
  });
}
function ApprovalDetailWithChat(props) {
  const command = approvalCommandOf(props.useChat, props.callId);
  return h(ApprovalDetailBody, { ...props, command });
}
function ApprovalDetail(props) {
  return props && typeof props.useChat === "function" ? h(ApprovalDetailWithChat, props) : h(ApprovalDetailBody, props);
}
function ApprovalDetailBody(props) {
  const snapshot = useSnapshot(props.sessionId);
  const fallback = props.command ? h("pre", { "data-atl": "approval-command" }, String(props.command)) : null;
  if (!snapshot) return fallback;
  if (!surfaceEnabled(snapshot, ["gate"])) return null;
  const openGates = gatesOpen(snapshot).filter((entry) => entry && entry.kind === "gate");
  const gate = openGates.length > 0 ? openGates[openGates.length - 1] : null;
  if (!gate) return fallback;
  const questions = questionsOf(snapshot);
  const rung = rungOf(snapshot);
  const verdict = verdictOf(snapshot) || {};
  const status = String(verdict.status || "missing");
  const level = Number.isFinite(rung.level) ? Math.max(0, Math.min(5, rung.level)) : 0;
  const nextLabel = "L" + Math.min(5, level + 1);
  const missingKeys = Array.isArray(gate.missing) && gate.missing.length > 0 ? gate.missing : questions.filter((question) => question && question.status === "missing").map((question) => question.key);
  const staleKeys = Array.isArray(gate.stale) ? gate.stale : [];
  const failedKeys = Array.isArray(gate.failed) ? gate.failed : [];
  const need = failedKeys.length > 0 ? "The last re-sit failed on " + labelOf(questions, failedKeys[0]) + "." : staleKeys.length > 0 ? staleKeys.length + " answer" + (staleKeys.length === 1 ? " is" : "s are") + " stale; a re-sit re-records them." : missingKeys.length === 0 ? "All five proofs hold; the " + nextLabel + " cap holds this call." : missingKeys.length === 1 ? "One proof is missing: " + labelOf(questions, missingKeys[0]) : missingKeys.length + " proofs are missing; next is " + labelOf(questions, missingKeys[0]) + ".";
  const preview = typeof gate.preview === "string" ? gate.preview : "";
  const lines = preview ? preview.split("\n") : [];
  const file = typeof gate.title === "string" ? gate.title.replace(/^edit\s+/, "") : "";
  const breakRow = questions.find((question) => question && question.key === "what-could-break");
  const breakAnswer = breakRow && typeof breakRow.answer === "string" ? breakRow.answer : "";
  return h(
    "div",
    { "data-atl": "junction", "data-item": gate.itemId ? String(gate.itemId) : void 0, "data-status": status },
    h("div", { "data-atl": "junction-meta" }, "Needs your approval" + (gate.itemId ? " \xB7 " + String(gate.itemId) : "")),
    h("p", { "data-atl": "junction-need" }, need),
    h(
      "div",
      { "data-atl": "junction-strips" },
      h(
        "div",
        { "data-atl": "junction-strip" },
        h("span", { "data-atl": "junction-strip-label" }, "Rung"),
        h(RungTrack, { rung, status })
      ),
      h(
        "div",
        { "data-atl": "junction-strip" },
        h("span", { "data-atl": "junction-strip-label" }, "Proof"),
        h(ProofTrack, { questions })
      ),
      h(
        "div",
        { "data-atl": "junction-strip" },
        h("span", { "data-atl": "junction-strip-label" }, "Valid"),
        h(ValidTrack, { verdict, status, treeHash: verdict.treeHash })
      )
    ),
    lines.length > 0 ? h(
      "div",
      { "data-atl": "junction-change" },
      h("div", { "data-atl": "junction-file", title: file || "Proposed change" }, file || "Proposed change"),
      ...lines.map((line, index) => h("div", {
        key: "l" + index,
        "data-atl": "junction-line",
        "data-kind": line.indexOf("+ ") === 0 ? "add" : line.indexOf("- ") === 0 ? "remove" : "context"
      }, line))
    ) : null,
    breakAnswer ? h(
      "p",
      { "data-atl": "junction-break" },
      h("span", { "data-atl": "junction-break-label" }, "Could break: "),
      breakAnswer
    ) : null,
    h("p", { "data-atl": "junction-note" }, "Recorded as approved by you. Not refunded. It does not raise your rung.")
  );
}
function GateChip(props) {
  const snapshot = useSnapshot(props.sessionId);
  if (!snapshot) return null;
  if (!surfaceEnabled(snapshot, ["gate"])) return null;
  const rung = rungOf(snapshot);
  const gates = gatesOpen(snapshot);
  if (gates.length > 0) {
    const gate = gates[0] || {};
    const rawWhat = typeof gate.title === "string" && gate.title ? gate.title : "a call";
    const whyRaw = typeof gate.why === "string" && gate.why ? gate.why : "needs more evidence";
    const full = "ATL is holding this call \u2014 " + rawWhat + ": " + whyRaw;
    return h(
      "span",
      {
        "data-atl": "gate-chip",
        "data-state": "blocked",
        title: full
      },
      mark("xs"),
      h(
        "span",
        { "data-atl": "chip-rung", "aria-hidden": "true" },
        ...Array.from({ length: 6 }, (_, i) => h("i", { key: i, "data-on": i <= rung.level ? "1" : i === rung.level + 1 ? "next" : "0" }))
      ),
      h("span", { "data-atl": "gate-chip-text" }, "ATL holding " + rawWhat + " \xB7 " + whyRaw)
    );
  }
  return h("span", {
    "data-atl": "gate-chip",
    "data-state": "open",
    title: "conversation.input.left \xB7 after the host permission control"
  }, mark("xs"), "ATL gate \xB7 " + rung.label);
}
function VerifyChip(props) {
  const snapshot = useSnapshot(props.sessionId);
  const input = typeof props.useInput === "function" ? props.useInput((state) => state) : props.input;
  if (!snapshot) return null;
  if (!surfaceEnabled(snapshot, ["verdict", "gate"])) return null;
  if (!hasVerdict(snapshot) || isFiveOfFive(snapshot) || recheckRunning(snapshot)) return null;
  const empty = !input || (input.draft || "").trim() === "" && (input.attachmentIds || []).length === 0;
  if (!empty) return null;
  const verdict = verdictOf(snapshot);
  const itemId = String(verdict.itemId);
  const chipLabel = itemId.length > 22 ? "/verify" : "/verify " + itemId;
  return h("button", {
    type: "button",
    "data-atl": "verify-chip",
    title: "Run the evidence recheck for " + itemId,
    onClick: () => {
      void postAction({ action: "recheck", itemId, sessionId: props.sessionId || null });
    }
  }, mark("xs"), h("span", { "data-atl": "verify-chip-text" }, chipLabel));
}
function RecheckDock(props) {
  const snapshot = useSnapshot(props.sessionId);
  const toastText = snapshot && snapshot.toast && typeof snapshot.toast.text === "string" ? snapshot.toast.text : "";
  const toastTone = snapshot && snapshot.toast ? snapshot.toast.tone : null;
  const shownRef = useRef("");
  const [toast, setToast] = useState(null);
  useEffect(() => {
    if (!toastText) {
      if (toast) setToast(null);
      return;
    }
    if (shownRef.current === toastText) return;
    shownRef.current = toastText;
    setToast({ text: toastText, tone: toastTone });
  }, [toastText, toastTone]);
  if (!snapshot) return null;
  const running = recheckRunning(snapshot);
  if (running) {
    const recheck = snapshot.recheck;
    const percent = Number.isFinite(recheck.percent) ? Math.max(0, Math.min(100, recheck.percent)) : 0;
    const label = typeof recheck.label === "string" && recheck.label ? recheck.label : "atl verify";
    return h(
      "div",
      { "data-atl": "recheck-strip", role: "status" },
      mark("xs"),
      h("span", { "data-atl": "recheck-strip-text" }, "Rechecking receipt " + label.replace(/^atl verify /, "") + (verdictOf(snapshot) && verdictOf(snapshot).treeHash ? " on " + String(verdictOf(snapshot).treeHash) : "")),
      h(
        "span",
        { "data-atl": "recheck-bar", "aria-hidden": "true" },
        h("span", { "data-atl": "recheck-bar-fill", style: { transform: "scaleX(" + percent / 100 + ")" } })
      ),
      h("span", { "data-atl": "recheck-percent" }, percent + "%"),
      h("span", { "data-atl": "strip-note" }, "ctx.jobs")
    );
  }
  if (!toast) return null;
  return h(ToastNotice, {
    text: toast.text,
    tone: toast.tone,
    onDone: () => {
      setToast(null);
    }
  });
}
function ToastNotice(props) {
  const icon = props.tone === "success" ? h("span", { "aria-hidden": "true" }, "\u2713") : h("span", { "aria-hidden": "true" }, "\u2715");
  const primitives = loadPrimitives();
  if (primitives && typeof primitives.Toast === "function") {
    return h(primitives.Toast, {
      text: props.text,
      icon,
      tone: props.tone === "success" ? "success" : void 0,
      onDone: props.onDone
    });
  }
  return h("div", { role: "alert", "data-atl": "toast", style: {} }, icon, props.text);
}
var primitivesCache;
function loadPrimitives() {
  if (primitivesCache !== void 0) return primitivesCache;
  primitivesCache = null;
  for (const spec of ["@deepseek-ai/dsh-client-ui-primitives/client", "@deepseek-ai/dsh-client-ui-primitives"]) {
    try {
      const loaded = require(spec);
      if (loaded && typeof loaded === "object") {
        primitivesCache = loaded;
        return loaded;
      }
    } catch {
    }
  }
  return primitivesCache;
}
function Hover(props) {
  const primitives = loadPrimitives();
  if (props.disabled) return h(import_react.default.Fragment, null, props.anchor);
  if (primitives && typeof primitives.HoverCard === "function") {
    return h(primitives.HoverCard, { anchor: props.anchor, content: props.content, openDelayMs: 250, grouped: true });
  }
  return h("span", { title: typeof props.fallbackTitle === "string" ? props.fallbackTitle : void 0 }, props.anchor);
}
function panelDetails(props) {
  return {
    title: props.title,
    lines: props.lines,
    status: props.status,
    facts: props.facts
  };
}
function TrustRow(props) {
  return h(Hover, {
    anchor: h("div", { "data-atl": "trust-row", "data-row": props.row }, props.anchorChildren, h("span", { "data-atl": "row-meta" }, props.meta)),
    content: h("div", { "data-atl": "hover-card" }, props.renderFactorySlot("conversation.session.panel.details", panelDetails(props.details))),
    fallbackTitle: props.details.title + (props.details.lines && props.details.lines.length ? " \u2014 " + props.details.lines.join(" \xB7 ") : "")
  });
}
function TrustSection(props) {
  const snapshot = useSnapshot(props.sessionId);
  if (!snapshot) return null;
  if (!surfaceEnabled(snapshot, ["panel"])) return null;
  if (!hasVerdict(snapshot) && gatesOpen(snapshot).length === 0) return null;
  const rung = rungOf(snapshot);
  const verdict = verdictOf(snapshot);
  const gates = gatesOpen(snapshot);
  const gate = gates.length > 0 ? gates[0] : null;
  const passed = verdict && Number.isFinite(verdict.passed) ? verdict.passed : 0;
  const total = verdict && Number.isFinite(verdict.total) ? verdict.total : 5;
  const tree = verdict && verdict.treeHash ? String(verdict.treeHash) : "";
  const itemId = verdict && verdict.itemId ? String(verdict.itemId) : "";
  const receiptStatus = recheckRunning(snapshot) ? "rechecking" : verdict ? String(verdict.status) : "none";
  const rows = [];
  rows.push(h(TrustRow, {
    key: "rung",
    row: "rung",
    meta: "earned",
    anchorChildren: [h("span", { key: "pill", "data-atl": "rung-pill" }, rung.label + " " + rung.name), h("span", { key: "name" }, rung.name)],
    details: {
      title: rung.label + " " + rung.name,
      lines: ["Safe autonomy for this path", "Rung capped by " + rung.boundBy],
      status: { state: "done", label: "earned" },
      facts: [{ kind: "duration", label: "level " + rung.level + " of 5" }]
    },
    renderFactorySlot: props.renderFactorySlot
  }));
  if (gate) {
    rows.push(h(TrustRow, {
      key: "status",
      row: "gate",
      meta: String(gate.why || "needs more evidence"),
      anchorChildren: [h("span", { key: "glyph", "data-atl": "evidence-glyph", "aria-hidden": "true" }, "\u25CF"), h("span", { key: "label" }, "Gate \xB7 " + String(gate.title || "edit"))],
      details: {
        title: "Gate \xB7 " + String(gate.title || "edit"),
        lines: [String(gate.why || "Requested by the agent"), "Waiting in the composer"],
        status: { state: "warning", label: "Waiting in the composer" },
        facts: [{ kind: "duration", label: gate.missing && gate.missing.length ? gate.missing.join(", ") : "needs more evidence" }]
      },
      renderFactorySlot: props.renderFactorySlot
    }));
  } else if (verdict) {
    rows.push(h(TrustRow, {
      key: "status",
      row: "verdict",
      meta: tree,
      anchorChildren: [h("span", { key: "glyph", "data-atl": "evidence-glyph", "aria-hidden": "true" }, statusIcon(verdict.status === "verified" ? "ok" : verdict.status === "failed" ? "failed" : "stale")), h("span", { key: "label" }, passed + " of " + total + " answers verified")],
      details: {
        title: "Verdict " + itemId,
        lines: [String(verdict.title || ""), tree ? "Tree " + tree : "this session"],
        status: { state: STATUS_DOT[verdict.status === "verified" ? "ok" : verdict.status === "failed" ? "failed" : "stale"] || "idle", label: String(verdict.status) },
        facts: [{ kind: "duration", label: (verdict.ageDays != null ? verdict.ageDays : 0) + " days old" }]
      },
      renderFactorySlot: props.renderFactorySlot
    }));
  }
  rows.push(h(TrustRow, {
    key: "receipt",
    row: "receipt",
    meta: tree || "this session",
    anchorChildren: [h("span", { key: "glyph", "data-atl": "evidence-glyph", "aria-hidden": "true" }, statusIcon(receiptStatus === "verified" ? "ok" : receiptStatus === "failed" ? "failed" : "stale")), h("span", { key: "label" }, "Receipt " + (itemId || "the selected receipt") + " \xB7 " + receiptStatus)],
    details: {
      title: "Receipt " + (itemId || "the selected receipt") + (verdict && verdict.title ? " \xB7 " + String(verdict.title) : ""),
      lines: [String(verdict && verdict.title ? verdict.title : "Trust receipt"), tree ? "Tree " + tree : "this session"],
      status: { state: STATUS_DOT[receiptStatus === "verified" ? "ok" : receiptStatus === "failed" ? "failed" : "stale"] || "warning", label: receiptStatus },
      facts: [{ kind: "duration", label: (verdict && verdict.ageDays != null ? verdict.ageDays : 0) + " days old" }]
    },
    renderFactorySlot: props.renderFactorySlot
  }));
  rows.push(h(
    "div",
    { key: "action", "data-atl": "trust-action", "data-row": "action" },
    recheckRunning(snapshot) ? h("span", { "data-atl": "trust-action-link" }, "Rechecking\u2026") : isFiveOfFive(snapshot) ? h("span", { "data-atl": "trust-action-link" }, "Evidence is current") : [
      h("button", {
        key: "recheck",
        type: "button",
        "data-atl": "trust-action-link",
        "data-atl-action": "recheck",
        onClick: () => {
          void postAction({ action: "recheck", itemId: itemId || null, sessionId: props.sessionId || null });
        }
      }, "Recheck now"),
      h("button", {
        key: "verify",
        type: "button",
        "data-atl": "trust-action-link",
        "data-atl-action": "verify",
        onClick: () => {
          void postAction({ action: "recheck", itemId: itemId || null, sessionId: props.sessionId || null });
        }
      }, "/verify")
    ]
  ));
  return h(
    "div",
    { "data-atl": "trust-section" },
    h(
      "div",
      { "data-atl": "trust-open-row" },
      h("button", { type: "button", "data-atl": "trust-open", onClick: () => openTrustTab(props.ctx, itemId || null) }, "Open Trust")
    ),
    ...rows
  );
}
function SectionCount(props) {
  const snapshot = useSnapshot(props.sessionId);
  if (!snapshot) return null;
  const gate = gatesOpen(snapshot).length;
  const verdict = verdictOf(snapshot);
  const passed = verdict && Number.isFinite(verdict.passed) ? verdict.passed : 0;
  const total = verdict && Number.isFinite(verdict.total) ? verdict.total : 5;
  const text = gate > 0 ? gate + (gate === 1 ? " gate open" : " gates open") : passed + " of " + total;
  return h("span", { "data-atl": "section-count" }, text);
}
function PanelIndicator(props) {
  const snapshot = useSnapshot(props.sessionId);
  if (!snapshot) return null;
  if (props.panelShown) return null;
  const pending = gatesOpen(snapshot).length > 0;
  const verified = isFiveOfFive(snapshot);
  if (!pending && verified) return null;
  if (!hasVerdict(snapshot) && !pending) return null;
  const tone = pending ? "accent" : "warn";
  return h(
    "span",
    { "data-atl": "panel-dot", "data-tone": tone, "aria-label": pending ? "ATL gate pending" : "ATL evidence needs attention" },
    h("span", { "data-atl": "panel-dot-core", "aria-hidden": "true" })
  );
}
function SessionLeadDot(props) {
  const snapshot = useSnapshot(props.sessionId);
  if (!snapshot) return null;
  const pending = gatesOpen(snapshot).length > 0;
  const verified = isFiveOfFive(snapshot);
  const hidden = pending || verified || !hasVerdict(snapshot);
  return h("span", {
    "data-atl": "session-lead-dot",
    "data-hidden": hidden ? "1" : "0",
    title: "sidebar.session.row.leading \xB7 idle rows only",
    "aria-hidden": "true"
  });
}
function commandView(ctx, commandName, openTrust) {
  return function CommandRow(props) {
    const opened = useRef(false);
    useEffect(() => {
      if (!openTrust || opened.current) return;
      opened.current = true;
      const itemId = props.node && typeof props.node.args === "string" ? props.node.args.trim().split(/\s+/)[0] : "";
      try {
        ctx.sidebarRight.openTab(TRUST_TAB_KIND, itemId ? { params: { itemId } } : {});
      } catch {
      }
    }, []);
    const node = props.node || {};
    const outcome = node.outcome || null;
    const text = outcome && typeof outcome.text === "string" ? outcome.text : outcome ? "" : "Running\u2026";
    return h(
      "div",
      { "data-atl": "command-view", "data-command": commandName },
      mark("sm"),
      h("code", null, "/" + commandName + (node.args ? " " + String(node.args).trim() : "")),
      h("span", null, text),
      h("span", { "data-atl": "command-note" }, "commandview \xB7 no model turn")
    );
  };
}
function EvidenceForm({ itemId, questions, sessionId, onDone }) {
  const existing = Array.isArray(questions) ? questions : [];
  const [item, setItem] = useState(itemId || "");
  const [rows, setRows] = useState(() => EVIDENCE_KEYS.map((key, index) => {
    const question = existing[index];
    const fact = question && Array.isArray(question.facts) && question.facts[0] ? shortFact(question.facts[0]) : "";
    return {
      key,
      answer: question && typeof question.answer === "string" ? question.answer : "",
      artifact: fact
    };
  }));
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const update = (index, patch) => setRows((old) => old.map((row, i) => i === index ? Object.assign({}, row, patch) : row));
  const save = async () => {
    const name = item.trim();
    if (!name) {
      setNote("Name the item first, for example T-001.");
      return;
    }
    const answers = rows.filter((row) => row.answer.trim()).map((row) => {
      const out = { question: row.key, answer: row.answer.trim() };
      if (row.artifact.trim()) out.artifact = row.artifact.trim();
      return out;
    });
    if (answers.length === 0) {
      setNote("Write at least one answer.");
      return;
    }
    setBusy(true);
    setNote("");
    const result = await postAction({ action: "record-evidence", itemId: name, answers, sessionId: sessionId || null });
    if (!result || result.error) {
      setBusy(false);
      setNote(result && result.error ? String(result.error) : "Could not record the evidence.");
      return;
    }
    if (result.complete) {
      setNote("Saved. Running the check\u2026");
      await postAction({ action: "recheck", itemId: name, sessionId: sessionId || null });
      setBusy(false);
      if (onDone) onDone();
      return;
    }
    setBusy(false);
    setNote("Saved " + answers.length + " proof" + (answers.length === 1 ? "" : "s") + "; " + (EVIDENCE_KEYS.length - answers.length) + " to go.");
  };
  return h(
    "div",
    { "data-atl": "evidence-form" },
    h(
      "div",
      { "data-atl": "evidence-form-head" },
      h("div", { "data-atl": "trust-section-title" }, "Record evidence"),
      h("span", { "data-atl": "evidence-form-note", role: "status" }, note)
    ),
    h(
      "label",
      { "data-atl": "evidence-field" },
      h("span", { "data-atl": "evidence-field-label" }, "Item"),
      h("input", {
        value: item,
        placeholder: "T-001",
        "aria-label": "Item id",
        onChange: (event) => setItem(event.target.value)
      })
    ),
    ...rows.map((row, index) => h(
      "div",
      { key: row.key, "data-atl": "evidence-field", "data-key": row.key },
      h("span", { "data-atl": "evidence-field-label" }, EVIDENCE_QUESTIONS[index]),
      h("textarea", {
        rows: 2,
        value: row.answer,
        placeholder: "What actually happened, in one or two sentences.",
        "aria-label": EVIDENCE_QUESTIONS[index],
        onChange: (event) => update(index, { answer: event.target.value })
      }),
      h("input", {
        value: row.artifact,
        placeholder: "evidence/" + row.key + ".md (optional)",
        "aria-label": "Artifact for " + EVIDENCE_QUESTIONS[index],
        onChange: (event) => update(index, { artifact: event.target.value })
      })
    )),
    h(
      "div",
      { "data-atl": "evidence-form-actions" },
      h(
        "button",
        { type: "button", "data-atl": "evidence-save", "data-emphasis": "primary", disabled: busy, onClick: () => {
          void save();
        } },
        busy ? "Saving\u2026" : "Save & run check"
      ),
      onDone ? h("button", { type: "button", "data-atl": "evidence-cancel", onClick: onDone }, "Cancel") : null
    )
  );
}
function LaneOutcomeForm(props) {
  const lane = props.lane;
  const sessionId = props.sessionId;
  const [changeId, setChangeId] = useState("");
  const [checkerId, setCheckerId] = useState("qa-checker");
  const [kind, setKind] = useState("clean");
  const [source, setSource] = useState("check");
  const [attribution, setAttribution] = useState("confirmed");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    if (!changeId.trim() || !checkerId.trim()) return;
    setBusy(true);
    await postAction({
      action: "lane-record-outcome",
      lane: lane.lane,
      changeId: changeId.trim(),
      checkerId: checkerId.trim(),
      kind,
      source,
      attribution,
      sessionId: sessionId || null
    });
    setBusy(false);
    setChangeId("");
  };
  return h(
    "form",
    { "data-atl": "lane-outcome-form", onSubmit: (event) => {
      void submit(event);
    } },
    h("input", { "data-atl": "lane-change", value: changeId, placeholder: "Change id", "aria-label": "Change id", onChange: (event) => setChangeId(event.target.value) }),
    h("input", { "data-atl": "lane-checker", value: checkerId, placeholder: "Checker id", "aria-label": "Checker id", onChange: (event) => setCheckerId(event.target.value) }),
    h(
      "select",
      { "data-atl": "lane-kind", value: kind, "aria-label": "Outcome kind", onChange: (event) => setKind(event.target.value) },
      h("option", { value: "clean" }, "Clean check"),
      h("option", { value: "defect" }, "Defect")
    ),
    h(
      "select",
      { "data-atl": "lane-source", value: source, "aria-label": "Outcome source", onChange: (event) => setSource(event.target.value) },
      h("option", { value: "check" }, "Completed check"),
      h("option", { value: "post-merge" }, "Post-merge defect"),
      h("option", { value: "revert" }, "Confirmed revert"),
      h("option", { value: "fixup" }, "Fix-up")
    ),
    h(
      "select",
      { "data-atl": "lane-attribution", value: attribution, "aria-label": "Attribution", onChange: (event) => setAttribution(event.target.value) },
      h("option", { value: "confirmed" }, "Attributable now"),
      h("option", { value: "disputed" }, "Disputed (pending QA)")
    ),
    h("button", { type: "submit", "data-atl": "lane-record", disabled: busy }, busy ? "Recording\u2026" : "Record outcome")
  );
}
function LaneReviewPanel(props) {
  const lane = props.lane;
  const sessionId = props.sessionId;
  const checkerFamilies = props.checkerFamilies && typeof props.checkerFamilies === "object" ? props.checkerFamilies : {};
  const familyNames = Object.keys(checkerFamilies);
  const [lookupChange, setLookupChange] = useState("");
  const [decisions, setDecisions] = useState(null);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [review, setReview] = useState({ changeId: "", revision: "", verdict: "approved", reviewer: "" });
  const [readyRow, setReadyRow] = useState({ changeId: "", revision: "" });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);
  const list = async (event) => {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    setLookupBusy(true);
    const result = await postAction({
      action: "lane-decisions",
      lane: lane.lane,
      changeId: lookupChange.trim() || void 0,
      sessionId: sessionId || null
    });
    setDecisions(Array.isArray(result && result.decisions) ? result.decisions : []);
    setLookupBusy(false);
  };
  const completeReview = async (event) => {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    if (!review.changeId.trim() || !review.revision.trim()) return;
    setBusy(true);
    const result = await postAction({
      action: "lane-complete-review",
      lane: lane.lane,
      changeId: review.changeId.trim(),
      revision: review.revision.trim(),
      verdict: review.verdict,
      reviewer: review.reviewer.trim() || void 0,
      sessionId: sessionId || null
    });
    setBusy(false);
    setNote(result && !result.error ? "Completed review recorded for " + review.changeId.trim() + " @ " + review.revision.trim() + "." : result && result.error || "Could not record the completed review.");
  };
  const markReady = async (event) => {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    if (!readyRow.changeId.trim() || !readyRow.revision.trim()) return;
    setBusy(true);
    const result = await postAction({
      action: "lane-mark-ready",
      lane: lane.lane,
      changeId: readyRow.changeId.trim(),
      revision: readyRow.revision.trim(),
      sessionId: sessionId || null
    });
    setBusy(false);
    setNote(result && result.ready ? result.reason || "Marked ready." : result && (result.reason || result.error) || "Not ready.");
  };
  return h(
    "div",
    { "data-atl": "lane-review-panel" },
    familyNames.length > 0 ? h("div", { "data-atl": "lane-families" }, "Checker families: " + familyNames.map((key) => key + " \u2192 " + checkerFamilies[key]).join(", ")) : null,
    h(
      "form",
      { "data-atl": "lane-decisions-form", onSubmit: (event) => {
        void list(event);
      } },
      h("input", { "data-atl": "lane-decisions-change", value: lookupChange, placeholder: "Change id (empty lists all)", "aria-label": "Change id to look up", onChange: (event) => setLookupChange(event.target.value) }),
      h("button", { type: "submit", "data-atl": "lane-decisions-list", disabled: lookupBusy }, lookupBusy ? "Listing\u2026" : "List recorded decisions")
    ),
    decisions !== null ? decisions.length === 0 ? h("div", { "data-atl": "lane-decisions-empty" }, "No recorded decision. Decisions are created when a change is handed off to QA with its revision locked.") : h(
      "div",
      { "data-atl": "lane-decisions-result" },
      decisions.map((row, index) => h(
        "div",
        { key: "decision-" + index, "data-atl": "lane-decision-row", "data-review-required": row.reviewRequired ? "true" : "false", "data-ready": row.ready ? "true" : "false" },
        h("strong", null, row.manual ? "Manual review" : row.reviewRequired ? "Review required" : "Not selected"),
        h("span", null, " \xB7 " + row.changeId + " @ " + (row.revision || "?")),
        h("span", null, row.ready ? " \xB7 Ready" : row.reviewComplete ? " \xB7 Review done, not ready" : " \xB7 Awaiting review"),
        h("span", null, " \xB7 " + row.reason)
      ))
    ) : null,
    h(
      "form",
      { "data-atl": "lane-review-complete-form", onSubmit: (event) => {
        void completeReview(event);
      } },
      h("input", { "data-atl": "lane-review-complete-change", value: review.changeId, placeholder: "Change id", "aria-label": "Reviewed change id", onChange: (event) => setReview({ ...review, changeId: event.target.value }) }),
      h("input", { "data-atl": "lane-review-complete-revision", value: review.revision, placeholder: "Revision", "aria-label": "Reviewed revision", onChange: (event) => setReview({ ...review, revision: event.target.value }) }),
      h(
        "select",
        { "data-atl": "lane-review-complete-verdict", value: review.verdict, "aria-label": "Review verdict", onChange: (event) => setReview({ ...review, verdict: event.target.value }) },
        h("option", { value: "approved" }, "Approved"),
        h("option", { value: "changes-requested" }, "Changes requested")
      ),
      h("input", { "data-atl": "lane-review-complete-reviewer", value: review.reviewer, placeholder: "Reviewer (optional)", "aria-label": "Reviewer", onChange: (event) => setReview({ ...review, reviewer: event.target.value }) }),
      h("button", { type: "submit", "data-atl": "lane-review-complete", disabled: busy }, busy ? "Saving\u2026" : "Record completed review")
    ),
    h(
      "form",
      { "data-atl": "lane-ready-form", onSubmit: (event) => {
        void markReady(event);
      } },
      h("input", { "data-atl": "lane-ready-change", value: readyRow.changeId, placeholder: "Change id", "aria-label": "Ready change id", onChange: (event) => setReadyRow({ ...readyRow, changeId: event.target.value }) }),
      h("input", { "data-atl": "lane-ready-revision", value: readyRow.revision, placeholder: "Revision", "aria-label": "Ready revision", onChange: (event) => setReadyRow({ ...readyRow, revision: event.target.value }) }),
      h("button", { type: "submit", "data-atl": "lane-mark-ready", disabled: busy }, busy ? "Marking\u2026" : "Mark ready")
    ),
    note ? h("div", { "data-atl": "lane-review-note" }, note) : null
  );
}
function LaneCard(props) {
  const lane = props.lane;
  const sessionId = props.sessionId;
  const resolve = (pending2, resolution) => {
    void postAction({
      action: "lane-resolve-outcome",
      lane: lane.lane,
      targetEventId: pending2.eventId || void 0,
      targetObservationKey: pending2.observationKey || void 0,
      resolution,
      sessionId: sessionId || null
    });
  };
  const pending = Array.isArray(lane.pending) ? lane.pending : [];
  const counts = lane.counts && typeof lane.counts === "object" ? lane.counts : {};
  const defectCount = counts.defects || 0;
  const followUpCount = counts.followUp || 0;
  return h(
    "div",
    { "data-atl": "lane-card", "data-lane": lane.key, "data-rung": lane.rung },
    h(
      "div",
      { "data-atl": "lane-card-head" },
      h(
        "div",
        null,
        h("div", { "data-atl": "lane-title" }, lane.label),
        h(
          "div",
          { "data-atl": "lane-badges" },
          h("span", { "data-atl": "lane-rung" }, "Rung " + lane.labelRung),
          h("span", { "data-atl": "lane-rate" }, lane.reviewRate + "% review")
        )
      ),
      h(
        "span",
        { "data-atl": "lane-counts" },
        (counts.clean || 0) + " clean \xB7 " + defectCount + " " + (defectCount === 1 ? "defect" : "defects") + ((counts.pending || 0) > 0 ? " \xB7 " + counts.pending + " pending" : "") + (followUpCount > 0 ? " \xB7 " + followUpCount + " follow-up" : "")
      )
    ),
    h("div", { "data-atl": "lane-reason" }, lane.reason || ""),
    pending.length > 0 ? h(
      "div",
      { "data-atl": "lane-pending" },
      ...pending.map((entry, index) => h(
        "div",
        { key: "pending-" + index, "data-atl": "lane-pending-row" },
        h("span", null, entry.kind + " on " + entry.changeId + " by " + entry.checkerId + " (disputed)"),
        h("button", { type: "button", "data-atl": "lane-resolve-confirm", onClick: () => resolve(entry, "confirmed") }, "Confirm"),
        h("button", { type: "button", "data-atl": "lane-resolve-reject", onClick: () => resolve(entry, "rejected") }, "Reject")
      ))
    ) : null,
    h(LaneOutcomeForm, { lane, sessionId }),
    h(LaneReviewPanel, { lane, sessionId, checkerFamilies: props.checkerFamilies })
  );
}
function LaneSection(props) {
  const snapshot = props.snapshot;
  const sessionId = props.sessionId;
  const data = snapshot && snapshot.lanes && typeof snapshot.lanes === "object" ? snapshot.lanes : null;
  if (!data || !data.policy) return null;
  const items = Array.isArray(data.items) ? data.items : [];
  const [repository, setRepository] = useState("synthetic-repo");
  const [taskKind, setTaskKind] = useState("feature_work");
  const [model, setModel] = useState("synthetic-model");
  const [busy, setBusy] = useState(false);
  const create = async (event) => {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    if (!repository.trim() || !taskKind.trim() || !model.trim()) return;
    setBusy(true);
    await postAction({
      action: "lane-create",
      lane: { repository: repository.trim(), taskKind: taskKind.trim(), model: model.trim() },
      sessionId: sessionId || null
    });
    setBusy(false);
  };
  return h(
    "div",
    { "data-atl": "lanes-section" },
    h(
      "div",
      { "data-atl": "lanes-head" },
      h("div", { "data-atl": "trust-section-title" }, "QA review lanes"),
      h("div", { "data-atl": "lanes-policy" }, "Policy v" + data.policy.version + " \xB7 positive floor " + data.policy.floorPercent + "% at every rung")
    ),
    h(
      "form",
      { "data-atl": "lane-create-form", onSubmit: (event) => {
        void create(event);
      } },
      h("input", { "data-atl": "lane-repo", value: repository, placeholder: "Repository", "aria-label": "Lane repository", onChange: (event) => setRepository(event.target.value) }),
      h("input", { "data-atl": "lane-task-kind", value: taskKind, placeholder: "Task kind", "aria-label": "Lane task kind", onChange: (event) => setTaskKind(event.target.value) }),
      h("input", { "data-atl": "lane-model", value: model, placeholder: "Model", "aria-label": "Lane model", onChange: (event) => setModel(event.target.value) }),
      h("button", { type: "submit", "data-atl": "lane-create", disabled: busy }, busy ? "Creating\u2026" : "Create lane")
    ),
    items.length === 0 ? h("p", { "data-atl": "lanes-empty" }, "No lanes yet. A new lane starts at L0 with 100% review.") : h(
      "div",
      { "data-atl": "lanes-list" },
      ...items.map((lane) => h(LaneCard, { key: lane.key, lane, sessionId, checkerFamilies: data.checkerFamilies }))
    )
  );
}
function TrustTabBody(props) {
  const snapshot = useSnapshot(props.sessionId);
  const info = typeof props.useTabInfo === "function" ? props.useTabInfo() : null;
  const params = info && info.tab && info.tab.navigation ? info.tab.navigation.params : null;
  const requested = params && typeof params.itemId === "string" ? params.itemId : "";
  const [allRungs, setAllRungs] = useState(false);
  const [openRow, setOpenRow] = useState(null);
  const [receiptText, setReceiptText] = useState("");
  const [recording, setRecording] = useState(false);
  if (!snapshot) return null;
  const verdict = verdictOf(snapshot);
  const rung = rungOf(snapshot);
  const trust = snapshot.trustTab && typeof snapshot.trustTab === "object" ? snapshot.trustTab : null;
  const selectedBySession = !trust || trust.selectedBySession !== false;
  const questions = questionsOf(snapshot);
  const ladder = trust && Array.isArray(trust.ladder) && trust.ladder.length > 0 ? trust.ladder : RUNG_NAMES.map((label, level) => ({ level, label: "L" + level, name: label, earned: level <= rung.level, why: level === rung.level ? "you are here" : "held" }));
  const receipts = trust && Array.isArray(trust.receipts) ? trust.receipts : [];
  const itemId = requested || (verdict && verdict.itemId ? String(verdict.itemId) : "");
  const canAct = Boolean(itemId);
  const showForm = recording || !canAct;
  const running = recheckRunning(snapshot);
  const status = verdict ? String(verdict.status) : "missing";
  const missing = questions.filter((q) => q && q.status === "missing");
  const nextLevel = Math.min(5, rung.level + 1);
  const nextLabel = "L" + nextLevel;
  const ceiling = Number.isFinite(rung.ceiling) ? rung.ceiling : 5;
  const capWords = { context: "the evidence scope", freshness: "freshness", irreversibility: "irreversibility" };
  const statement = status === "stale" ? rung.label + " earned. " + nextLabel + " lapsed with the tree." : status === "failed" ? rung.label + " earned. The last re-sit failed." : missing.length > 0 ? rung.label + " earned. " + nextLabel + " needs " + missing.length + " more proof" + (missing.length === 1 ? "" : "s") + "." : rung.level >= 5 ? rung.label + " earned. This is the top rung." : rung.label + " earned. " + (nextLevel > ceiling ? nextLabel + " is held by the task-class ceiling." : rung.cap && rung.cap !== "class" ? nextLabel + " is held by " + (capWords[rung.cap] || "a cap") + "." : nextLabel + " is covered.");
  const byLevel = new Map(ladder.map((entry, index) => [Number.isFinite(entry.level) ? entry.level : index, entry]));
  const currentRow = byLevel.get(rung.level);
  const nextRow = byLevel.get(nextLevel);
  const visible = allRungs ? ladder : [nextRow, currentRow].filter(Boolean);
  const recheck = () => {
    void postAction({ action: "recheck", itemId, sessionId: props.sessionId || null });
  };
  const openReceipt = () => {
    if (receiptText) {
      setReceiptText("");
      return;
    }
    fetchReceipt(itemId, snapshot.receipt && typeof snapshot.receipt.href === "string" ? snapshot.receipt.href : "", setReceiptText);
  };
  const reason = trust && Array.isArray(trust.whyNot) && trust.whyNot.length > 0 ? typeof trust.whyNot[0] === "string" ? trust.whyNot[0] : String(trust.whyNot[0].text || "") : "";
  const recordedClock = verdict && Number.isFinite(verdict.recordedAt) ? clockOf(verdict.recordedAt) : "";
  const receiptMeta = [
    verdict && verdict.by ? String(verdict.by) : "",
    verdict && verdict.treeHash ? "tree " + String(verdict.treeHash) : "",
    recordedClock ? "recorded " + recordedClock : verdict && Number.isFinite(verdict.ageDays) ? verdict.ageDays + "d ago" : ""
  ].filter(Boolean).join(" \xB7 ");
  const receiptRows = receipts.length > 0 ? receipts : verdict && verdict.itemId ? [{ itemId: String(verdict.itemId), ok: status === "verified", passed: verdict.passed, total: verdict.total, updatedAt: verdict.recordedAt }] : [];
  return h(
    "div",
    { "data-atl": "trust-tab", "data-item": itemId || void 0 },
    h(
      "div",
      { "data-atl": "trust-head" },
      h(
        "div",
        null,
        h("div", { "data-atl": "trust-title" }, "Trust"),
        h("div", { "data-atl": "trust-sub" }, "Feedback loop \xB7 this workspace")
      ),
      h(
        "div",
        { "data-atl": "trust-actions" },
        canAct ? h("button", {
          type: "button",
          "data-atl": "evidence-open",
          "data-emphasis": "ghost",
          onClick: () => setRecording((value) => !value)
        }, recording ? "Hide form" : "Record evidence") : null,
        canAct && selectedBySession ? h("button", {
          type: "button",
          "data-atl": "recheck-button",
          "data-emphasis": "primary",
          disabled: running,
          onClick: recheck
        }, running ? "Re-verifying\u2026" : "Re-verify evidence") : null
      )
    ),
    h(
      "div",
      { "data-atl": "trust-block" },
      h("div", { "data-atl": "trust-statement" }, statement),
      h(RungTrack, { rung, status }),
      h(
        "div",
        { "data-atl": "ladder" },
        ...visible.map((entry) => {
          const level = Number.isFinite(entry.level) ? entry.level : 0;
          const name = entry.name || RUNG_NAMES[Math.max(0, Math.min(5, level))];
          const isCurrent = level === rung.level;
          const isNext = level === nextLevel && !isCurrent;
          const storedWhy = entry.why && String(entry.why).trim() ? String(entry.why) : "";
          const meta = isCurrent ? "you are here" : storedWhy || (isNext ? "next" : "held");
          return h(
            "div",
            { key: "ladder-" + level, "data-atl": "ladder-row", "data-state": isCurrent ? "earned" : isNext ? "next" : "held" },
            h("b", null, "L" + level),
            h("span", { "data-atl": "ladder-name" }, name),
            h("span", { "data-atl": "ladder-meta" }, meta)
          );
        }),
        h("button", { type: "button", "data-atl": "ladder-more", onClick: () => setAllRungs((value) => !value) }, allRungs ? "Show less" : "Show all 6 rungs")
      ),
      reason ? h("div", { "data-atl": "trust-why" }, reason) : null
    ),
    h(LaneSection, { snapshot, sessionId: props.sessionId }),
    showForm ? h(EvidenceForm, {
      itemId: selectedBySession ? itemId : "",
      questions: selectedBySession ? questions : [],
      sessionId: props.sessionId,
      onDone: canAct ? () => setRecording(false) : void 0
    }) : null,
    canAct && !selectedBySession ? h(
      "div",
      { "data-atl": "trust-block" },
      h("div", { "data-atl": "trust-section-title" }, "No receipt selected in this session"),
      h("p", { "data-atl": "receipt-empty" }, "The ladder is the workspace\u2019s. Pick a receipt below to work on it here, or record evidence.")
    ) : null,
    canAct && selectedBySession ? h(
      "div",
      { "data-atl": "trust-block" },
      h(
        "div",
        { "data-atl": "trust-section-head" },
        h("div", { "data-atl": "trust-section-title" }, "Receipt " + itemId),
        h("button", { type: "button", "data-atl": "open-receipt-button", "data-emphasis": "ghost", onClick: openReceipt }, receiptText ? "Hide" : "Receipt")
      ),
      h(
        import_react.default.Fragment,
        null,
        h("div", { "data-atl": "receipt-meta", title: receiptMeta }, receiptMeta),
        ...questions.map((question, index) => {
          const state = proofState(question);
          const missingIndex = questions.findIndex((q) => q && q.status === "missing");
          const activeRow = openRow === null ? missingIndex >= 0 ? missingIndex : -1 : openRow;
          const open = activeRow === index;
          const fact = question && question.key ? String(question.key) + ".md" : question && Array.isArray(question.facts) && question.facts[0] ? shortFact(question.facts[0]) : "";
          const label = question && question.label ? question.label : EVIDENCE_QUESTIONS[index];
          return h(
            "div",
            { key: "row-" + index, "data-atl": "receipt-item", "data-open": open ? "1" : "0", "data-status": question && question.status ? question.status : "missing" },
            h(
              "button",
              {
                type: "button",
                "data-atl": "evidence-row",
                "data-status": question && question.status ? question.status : "missing",
                "aria-expanded": open ? "true" : "false",
                onClick: () => setOpenRow((value) => value === index ? -1 : index)
              },
              proofIcon(state),
              h("span", { "data-atl": "evidence-question" }, label),
              h("span", { "data-atl": "evidence-chip" }, fact || (state === "missing" ? "no artifact" : "\u2014")),
              h("span", { "data-atl": "evidence-chevron", "aria-hidden": "true" }, chevronIcon())
            ),
            open ? h(
              "div",
              { "data-atl": "evidence-detail" },
              state !== "ok" && state !== "verified" ? h(
                "div",
                { "data-atl": "receipt-run" },
                h("code", { title: "Runs the evidence recheck for " + (itemId || "this receipt") }, "$ /verify")
              ) : null,
              h("p", { "data-atl": "evidence-answer-full" }, question && question.answer ? String(question.answer) : "Not run. " + nextLabel + " needs this proof, and nothing else."),
              state !== "ok" && state !== "verified" ? h("button", { type: "button", "data-atl": "run-it", onClick: recheck }, "Run it") : null
            ) : null
          );
        }),
        h(ValidTrack, { verdict, status, explain: true })
      ),
      receiptText ? h(ReceiptView, { text: receiptText, onClose: () => setReceiptText("") }) : null
    ) : null,
    receiptRows.length > 0 ? h(
      "div",
      { "data-atl": "trust-block" },
      h("div", { "data-atl": "trust-section-title" }, "Receipts"),
      ...receiptRows.slice(0, 5).map((receipt, index) => {
        const fullId = String(receipt && receipt.itemId ? receipt.itemId : "");
        const shortId = fullId.length > 18 ? fullId.slice(0, 17) + "\u2026" : fullId;
        const passed = Number.isFinite(receipt && receipt.passed) ? receipt.passed : receipt && receipt.ok ? 5 : 4;
        const total = Number.isFinite(receipt && receipt.total) ? receipt.total : 5;
        const age = daysAgoOf(receipt && receipt.updatedAt);
        const rawRung = receipt && receipt.rung ? String(receipt.rung) : "";
        const rungLabel = rawRung ? /^L\d/.test(rawRung) ? rawRung : "L" + rawRung : "verified";
        const meta = passed >= total ? [rungLabel, age !== null ? age + "d ago" : ""].filter(Boolean).join(" \xB7 ") : passed + " of " + total;
        return h(
          "button",
          {
            key: "receipt-" + index,
            type: "button",
            "data-atl": "receipt-row",
            title: "Work on " + fullId + " in this session",
            onClick: () => {
              void postAction({ action: "select-item", itemId: fullId, sessionId: props.sessionId || null });
            }
          },
          h("span", { "data-atl": "receipt-id", title: fullId }, shortId),
          h("span", { "data-atl": "receipt-dots" }, ...Array.from({ length: total }, (_, i) => h("span", { key: i, "data-atl": "receipt-dot", "data-on": i < passed ? "1" : "0" }))),
          h("span", { "data-atl": "receipt-meta" }, meta)
        );
      })
    ) : null
  );
}
var CONFIG_TOGGLES = [
  { key: "verdict", label: "Verdict in chat", desc: "Verdict card after each finished turn", slot: "conversation.chat.turnTail" },
  { key: "gate", label: "Gate indicators", desc: "Show the gate status and approval detail where the host supports them", slot: "conversation.approval.detail \xB7 conversation.input.left" },
  { key: "panel", label: "Session panel section", desc: "Trust section and row details", slot: "conversation.session.panel.*" }
];
function snapshotToggle(snapshot, id) {
  const config = snapshot && snapshot.config && typeof snapshot.config === "object" ? snapshot.config : null;
  if (!config) return null;
  if (config.toggles && typeof config.toggles[id] === "boolean") return config.toggles[id];
  const list = Array.isArray(config.surfaces) ? config.surfaces : [];
  const row = list.find((item) => item && String(item.id) === id);
  return row && typeof row.enabled === "boolean" ? row.enabled : null;
}
function receiptValue(key, value) {
  const text = String(value == null ? "" : value);
  if (/^Recorded$/i.test(key)) {
    return text.replace(/\s*\(ts\s+\d+\)\s*$/i, "").replace(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}):\d{2}\.\d+Z$/, "$1 $2").replace("T", " ").replace(/\.\d+Z$/, "").replace(/Z$/, "");
  }
  if (/^Tree hash$/i.test(key) && text.length > 18) return text.slice(0, 18) + "\u2026";
  if (/^Tree$/i.test(key) && text.length > 18) return text.slice(0, 18) + "\u2026";
  return text;
}
function parseReceipt(markdown) {
  const out = { title: "", meta: [], sections: [] };
  let section = null;
  let item = null;
  const lines = String(markdown || "").split("\n");
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("### ")) {
      item = { title: line.slice(4).trim(), rows: [] };
      if (!section) {
        section = { name: "", items: [] };
        out.sections.push(section);
      }
      section.items.push(item);
      continue;
    }
    if (line.startsWith("## ")) {
      section = { name: line.slice(3).trim(), items: [] };
      out.sections.push(section);
      item = null;
      continue;
    }
    if (line.startsWith("# ")) {
      out.title = line.slice(2).trim();
      continue;
    }
    if (line.startsWith("- ")) {
      const body = line.slice(2);
      const at = body.indexOf(": ");
      const row = at > 0 ? [body.slice(0, at), body.slice(at + 2)] : [body, ""];
      if (item) item.rows.push(row);
      else out.meta.push(row);
    }
  }
  return out;
}
function ReceiptView({ text, onClose }) {
  const parsed = parseReceipt(text);
  const rows = (list, prefix) => list.map((row, index) => h(
    import_react.default.Fragment,
    { key: prefix + index },
    h("dt", null, row[0]),
    h("dd", { title: row[1] }, receiptValue(row[0], row[1]))
  ));
  return h(
    "div",
    { "data-atl": "receipt-detail" },
    h(
      "div",
      { "data-atl": "receipt-head" },
      h("span", { "data-atl": "receipt-title" }, parsed.title || "Trust receipt"),
      h("button", { type: "button", "data-atl": "receipt-close", "aria-label": "Close receipt", onClick: onClose }, closeIcon())
    ),
    h(
      "div",
      { "data-atl": "receipt-body" },
      parsed.meta.length > 0 ? h(
        "dl",
        { "data-atl": "receipt-meta" },
        rows(parsed.meta.filter((row) => !/^(mode|verified|not verified|escalation|boundary mode)$/i.test(String(row[0]).trim())), "m")
      ) : null,
      parsed.sections.filter((section) => !/^boundary$/i.test(String(section.name || "").trim())).map((section, si) => h(
        "div",
        { key: "s" + si, "data-atl": "receipt-section" },
        section.name ? h("div", { "data-atl": "receipt-section-name" }, section.name) : null,
        section.items.map((entry, ii) => h(
          "div",
          { key: "i" + ii, "data-atl": "receipt-item" },
          h("div", { "data-atl": "receipt-item-title" }, entry.title),
          h(
            "dl",
            { "data-atl": "receipt-rows" },
            rows(entry.rows.filter((row) => !/^Tree$/i.test(String(row[0]).trim())), "r")
          )
        ))
      ))
    )
  );
}
function ToggleRow({ toggle, checked }) {
  return h("button", {
    type: "button",
    role: "switch",
    "aria-checked": checked ? "true" : "false",
    "aria-label": toggle.label,
    "data-toggle-key": toggle.key,
    "data-atl": "settings-toggle-control",
    "data-on": checked ? "1" : "0",
    onClick: () => {
      void postAction({ action: "toggle", id: toggle.key, enabled: !checked });
    }
  }, checked ? "On" : "Off");
}
function BundleConfig(props) {
  const { view } = props;
  if (view !== "page") return null;
  const snapshot = useSnapshot(void 0);
  if (!snapshot) return null;
  const toggles = CONFIG_TOGGLES.map((toggle) => {
    const checked = snapshotToggle(snapshot, toggle.key) === true;
    return h(
      "div",
      { key: toggle.key, "data-atl": "settings-toggle", "data-key": toggle.key },
      h(
        "span",
        { "data-atl": "toggle-copy" },
        h("span", { "data-atl": "toggle-label" }, toggle.label),
        h("span", { "data-atl": "toggle-desc" }, toggle.desc + " \xB7 " + toggle.slot)
      ),
      h(ToggleRow, { toggle, checked })
    );
  });
  return h(
    "div",
    { "data-atl": "plugin-card" },
    mark(),
    h(
      "div",
      { "data-atl": "plugin-card-copy" },
      h(
        "div",
        null,
        h("span", { "data-atl": "plugin-card-title" }, "Agent Trust Ladder"),
        h("span", { "data-atl": "plugin-card-version" }, (typeof __ATL_VERSION__ !== "undefined" ? __ATL_VERSION__ : "dev") + " \xB7 local")
      ),
      h("div", { "data-atl": "plugin-card-desc" }, "Review workspace evidence and the autonomy earned for each task class.")
    ),
    h(
      "div",
      { "data-atl": "settings-sheet" },
      h(
        "div",
        null,
        h("span", { "data-atl": "settings-note" }, "Changes apply live (plugins.bundle.config)")
      ),
      ...toggles,
      h(
        "div",
        { "data-atl": "settings-footer" },
        h("div", null, "That is the whole control plane."),
        h("div", null, "Everything else happens in chat with /trust, /verify and /gates.")
      )
    )
  );
}
function contribute(ctx, slot, options, Component) {
  try {
    ctx.slots.inject(slot, () => {
      try {
        return ctx.slots.register({ ...options, name: slot }, Component);
      } catch (error) {
        try {
          ctx.logger?.warn?.("atl: slot " + slot + " registration failed: " + (error && error.message ? error.message : String(error)));
        } catch {
        }
        return void 0;
      }
    });
  } catch (error) {
    try {
      ctx.logger?.warn?.("atl: slot " + slot + " unavailable: " + (error && error.message ? error.message : String(error)));
    } catch {
    }
  }
}
function apply(ctx) {
  ctx.effect(() => installAtlStyles());
  contribute(ctx, "conversation.chat.turnTail", { id: PACKAGE + "/verdict", order: 0 }, (props) => h(TurnTailCard, { ...props, ctx }));
  contribute(ctx, "conversation.approval.detail", { priority: -1 }, ApprovalDetail);
  contribute(ctx, "conversation.input.left", { id: PACKAGE + "/gate", order: 10 }, GateChip);
  contribute(ctx, "conversation.input.left", { id: PACKAGE + "/trust-auto", order: 999 }, (props) => h(TrustAutoOpen, { ...props, ctx }));
  contribute(ctx, "conversation.input.left", { id: PACKAGE + "/trust-open", order: 25 }, (props) => h("button", {
    type: "button",
    "data-atl": "trust-open-chip",
    style: { border: "1px solid currentColor", borderRadius: 8, padding: "2px 8px", background: "transparent", color: "inherit", fontSize: 12, cursor: "pointer" },
    onClick: () => openTrustTab(ctx, null)
  }, "Trust"));
  contribute(ctx, "conversation.input.left", { id: PACKAGE + "/verify", order: 20 }, VerifyChip);
  contribute(ctx, "conversation.input.dock", { id: PACKAGE + "/recheck", order: 0 }, RecheckDock);
  contribute(ctx, "conversation.session.panel.section", { id: SECTION_ID, order: 100, label: () => "Trust" }, (props) => h(TrustSection, { ...props, ctx }));
  contribute(ctx, "conversation.session.panel.section.actions", { key: SECTION_ID }, SectionCount);
  contribute(ctx, "conversation.session.panel.indicator", { id: PACKAGE + "/panel", order: 30 }, PanelIndicator);
  contribute(ctx, "conversation.chat.commandview", { key: "trust" }, commandView(ctx, "trust", true));
  contribute(ctx, "conversation.chat.commandview", { key: "verify" }, commandView(ctx, "verify", false));
  contribute(ctx, "conversation.chat.commandview", { key: "gates" }, commandView(ctx, "gates", false));
  contribute(ctx, "sidebar.session.row.leading", { id: PACKAGE + "/lead", order: 0 }, SessionLeadDot);
  try {
    ctx.effect(() => ctx.sidebarRightTabs.register({
      id: TRUST_TAB_ID,
      kind: TRUST_TAB_KIND,
      title: () => "Trust"
    }));
  } catch (error) {
    try {
      ctx.logger?.warn?.("atl: trust tab type unavailable: " + (error && error.message ? error.message : String(error)));
    } catch {
    }
  }
  contribute(ctx, "sidebar.right.pane.tab", { key: TRUST_TAB_ID }, (props) => h(TrustTabBody, { ...props, ctx }));
  contribute(ctx, "plugins.bundle.config", { key: PACKAGE }, BundleConfig);
}

// deepseek/plugins/deepseek-client.mjs
var h2 = import_react2.default.createElement;
var PANEL = "atl-control-plane";
var SURFACE_LABELS = [
  ["controlPlane", "Control Plane panel", "Sidebar entry and the embedded Control Plane."],
  ["tasksTab", "Task tab", "ATL Tasks tab in the right sidebar."],
  ["sendToAtl", "Send to ATL", "Per-message action that captures a draft."],
  ["approvalCard", "Approval card", "Owner-approval action card inside chat."]
];
var inject = ["slots", "layout", "sidebarRightTabs"];
function optionalClientService(ctx, name) {
  if (!ctx) return void 0;
  try {
    if (typeof ctx.reflect?.get === "function") return ctx.reflect.get(name);
    return ctx[name];
  } catch {
    return void 0;
  }
}
var livePanel = null;
function rememberPanel(value) {
  livePanel = { id: value.id, project: value.project, nativePanel: value.nativePanel === true };
}
function recallPanel() {
  return livePanel;
}
function forgetPanel() {
  livePanel = null;
}
function AtlPanel() {
  const [project, setProject] = (0, import_react2.useState)("");
  const [workspaces, setWorkspaces] = (0, import_react2.useState)([]);
  const [panel, setPanel] = (0, import_react2.useState)(recallPanel());
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [error, setError] = (0, import_react2.useState)("");
  const [auto, setAuto] = (0, import_react2.useState)(true);
  const restored = (0, import_react2.useRef)(false);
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
  (0, import_react2.useEffect)(() => {
    const controller = new AbortController();
    fetch(new URL("api/atl/workspaces", document.baseURI), { signal: controller.signal }).then((response) => response.json()).then((result) => {
      if (Array.isArray(result.workspaces)) {
        setWorkspaces(result.workspaces);
        setProject((current) => current || result.workspaces[0]?.path || "");
      }
    }).catch(() => {
    });
    return () => controller.abort();
  }, []);
  (0, import_react2.useEffect)(() => {
    if (restored.current) return;
    restored.current = true;
    const attached = recallPanel();
    const attachedId = attached?.id ?? null;
    const attachedPresentation = attached?.nativePanel;
    setBusy(true);
    openProject("").then((result) => {
      if (result.id !== attachedId || result.nativePanel !== attachedPresentation) setPanel(result);
    }).catch((failure) => {
      if (!recallPanel()) setError(failure.message);
    }).finally(() => {
      setBusy(false);
      setAuto(false);
    });
  }, []);
  const buttonStyle = { border: "1px solid currentColor", borderRadius: 8, padding: "8px 14px", color: "inherit", background: "transparent", cursor: "pointer" };
  if (panel) return h2(
    "section",
    { style: { display: "flex", flexDirection: "column", height: "100%", minHeight: 0 } },
    h2("div", { style: { display: "flex", alignItems: "center", gap: 12, padding: "8px 16px", flexShrink: 0 } }, h2("strong", null, "ATL"), h2("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }, title: panel.project }, panel.project), h2("button", { type: "button", style: buttonStyle, onClick: () => {
      forgetPanel();
      setPanel(null);
      setProject("");
      setError("");
    } }, "Change project")),
    panel.nativePanel ? h2(AtlTasksTab, { panel }) : h2("iframe", { title: "ATL Control Plane", src: new URL(`api/atl/view?id=${encodeURIComponent(panel.id)}`, document.baseURI).href, style: { border: 0, width: "100%", flex: 1, minHeight: 400 }, allow: "clipboard-write" })
  );
  if (auto && !error) return h2(
    "section",
    { style: { maxWidth: 680, margin: "48px auto", padding: 24, color: "inherit" } },
    h2("h1", null, "ATL Control Plane"),
    h2("p", { style: { opacity: 0.75 } }, "Opening your ATL workspace\u2026")
  );
  return h2(
    "section",
    { style: { maxWidth: 680, margin: "48px auto", padding: 24, color: "inherit" } },
    h2("h1", null, "ATL Control Plane"),
    h2("p", null, "Plan work, review tasks and manage runs inside DeepSeek Harness."),
    h2(
      "form",
      { onSubmit: open },
      h2("label", { htmlFor: "atl-project", style: { display: "block", marginBottom: 8 } }, "Host workspace"),
      h2("select", { id: "atl-project", value: project, onChange: (event) => setProject(event.target.value), required: true, disabled: busy || !workspaces.length, style: { width: "100%", padding: 12, border: "1px solid currentColor", borderRadius: 8, background: "transparent", color: "inherit", font: "inherit", marginBottom: 16 } }, ...workspaces.map((item) => h2("option", { key: item.id, value: item.path }, `${item.title} \u2014 ${item.path}`))),
      h2("p", { style: { opacity: 0.75 } }, workspaces.length ? "ATL opens a project registered in the host. Opening prepares ATL task state and starts no workers." : "Add a workspace in the host first, then reopen ATL."),
      h2("button", { type: "submit", disabled: busy || !project, style: { ...buttonStyle, cursor: busy || !project ? "not-allowed" : "pointer", opacity: busy || !project ? 0.55 : 1 } }, busy ? "Opening\u2026" : "Open workspace"),
      error ? h2("p", { role: "alert" }, error) : null
    )
  );
}
function AtlConfig(ctx) {
  const [report, setReport] = (0, import_react2.useState)(null);
  const [binding, setBinding] = (0, import_react2.useState)(null);
  const [chosen, setChosen] = (0, import_react2.useState)("");
  const [bindingNote, setBindingNote] = (0, import_react2.useState)("");
  const [workspace, setWorkspace] = (0, import_react2.useState)("");
  const [workspaces, setWorkspaces] = (0, import_react2.useState)([]);
  const [workspaceNote, setWorkspaceNote] = (0, import_react2.useState)("");
  const [workspaceSaving, setWorkspaceSaving] = (0, import_react2.useState)(false);
  const [surfaces, setSurfaces] = (0, import_react2.useState)({});
  const [surfacesNote, setSurfacesNote] = (0, import_react2.useState)("");
  const [surfacesSaving, setSurfacesSaving] = (0, import_react2.useState)(false);
  (0, import_react2.useEffect)(() => {
    const controller = new AbortController();
    fetch(new URL("api/atl/settings", document.baseURI), { signal: controller.signal }).then((response) => response.ok ? response.json() : Promise.reject(new Error(`Settings unavailable (${response.status})`))).then((result) => {
      setWorkspace(result.defaultWorkspace || "");
      setWorkspaces(result.workspaces || []);
      setSurfaces(result.surfaces || {});
    }).catch((error) => {
      if (error.name !== "AbortError") setWorkspaceNote(error.message);
    });
    return () => controller.abort();
  }, []);
  const saveSurfaces = async () => {
    setSurfacesSaving(true);
    setSurfacesNote("");
    try {
      const response = await fetch(new URL("api/atl/settings", document.baseURI), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ surfaces }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || `Could not save the surfaces (${response.status})`);
      setSurfaces(result.surfaces || surfaces);
      setSurfacesNote("Saved. Reload DSH to apply.");
    } catch (error) {
      setSurfacesNote(error.message);
    } finally {
      setSurfacesSaving(false);
    }
  };
  const saveWorkspace = async () => {
    setWorkspaceSaving(true);
    setWorkspaceNote("");
    try {
      const response = await fetch(new URL("api/atl/settings", document.baseURI), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ defaultWorkspace: workspace }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || `Could not save the default workspace (${response.status})`);
      setWorkspaces(result.workspaces || workspaces);
      setWorkspaceNote("Saved. The next ATL open uses this workspace.");
    } catch (error) {
      setWorkspaceNote(error.message);
    } finally {
      setWorkspaceSaving(false);
    }
  };
  (0, import_react2.useEffect)(() => {
    const controller = new AbortController();
    fetch(new URL("api/atl/integrations", document.baseURI), { signal: controller.signal }).then((response) => response.ok ? response.json() : Promise.reject(new Error(`Integration status unavailable (${response.status})`))).then(setReport).catch((error) => {
      if (error.name !== "AbortError") setReport({ error: error.message });
    });
    return () => controller.abort();
  }, []);
  const panelRequest = async (path, init = {}) => {
    const opened = await fetch(new URL("api/atl/open", document.baseURI), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ project: "" }) });
    const openedBody = await opened.json();
    if (!opened.ok) throw new Error(openedBody.error || `ATL connection failed (${opened.status})`);
    const response = await fetch(new URL("api/atl/request", document.baseURI), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: openedBody.id, path, ...init }) });
    const envelope = await response.json();
    if (!response.ok) throw new Error(envelope.error || `ATL request failed (${response.status})`);
    return { status: envelope.status, body: JSON.parse(atob(envelope.body || "e30=")), headers: envelope.headers || {} };
  };
  const loadBinding = () => {
    panelRequest("/api/providers").then(({ body }) => {
      setBinding(body);
      setChosen(body.defaultProvider || "");
    }).catch((error) => setBindingNote(error.message));
  };
  (0, import_react2.useEffect)(loadBinding, []);
  const saveBinding = () => {
    setBindingNote("");
    panelRequest("/", { method: "GET" }).then(({ body: html }) => {
      const csrf = String(html).match(/name=["']atl-csrf["']\s+content=["']([^"']+)["']/)?.[1] || "";
      if (!csrf) throw new Error("The panel session has no CSRF token yet; reopen this page.");
      return panelRequest("/api/providers", { method: "POST", headers: { "content-type": "application/json", "x-atl-csrf": csrf }, body: JSON.stringify({ action: "use", id: chosen }) });
    }).then(() => {
      setBindingNote(`Provider binding saved: ${chosen}`);
      loadBinding();
    }).catch((error) => setBindingNote(error.message));
  };
  const items = report ? [
    ["Native task panel", report.nativePanel ? "Enabled in this profile" : "Control Plane panel (interactive)"],
    ["Commands", Array.isArray(report.commands) ? report.commands.join(", ") || "Unavailable" : "Unavailable"],
    ["Directory picker", report.directoryPicker ? "Available" : "Unavailable"],
    ["Jobs", report.jobs ? "Available" : "Unavailable"],
    ["Action cards", report.actionCards === true ? "Available" : typeof report.actionCards === "string" ? report.actionCards : "Unavailable"],
    ["Approval service", report.approval ? "Available" : "Unavailable"],
    ...typeof report.hostProvider === "string" ? [["Host provider", report.hostProvider]] : []
  ] : [];
  const options = binding ? [...(binding.builtin || []).filter((worker) => worker.installed).map((worker) => ({ id: worker.id, label: `${worker.label} (built-in)` })), ...(binding.providers || []).map((provider) => ({ id: provider.id, label: `${provider.label || provider.id}${provider.ready === false ? " (not ready)" : ""}` }))] : [];
  return h2(
    "section",
    { style: { padding: 20, color: "inherit" } },
    h2("h2", null, "ATL plugin"),
    h2("p", null, "Choose which ATL surfaces appear in this host. Everything is off until you enable it; the plugin tools and slash commands stay available."),
    h2(
      "fieldset",
      { style: { border: "1px solid color-mix(in srgb, currentColor 18%, transparent)", borderRadius: 8, padding: 12, margin: "0 0 16px" } },
      h2("legend", null, "Surfaces"),
      ...SURFACE_LABELS.map(([key, label, detail]) => h2(
        "label",
        { key, style: { display: "flex", gap: 8, alignItems: "flex-start", padding: "4px 0" } },
        h2("input", { type: "checkbox", checked: surfaces[key] === true, onChange: (event) => setSurfaces((old) => ({ ...old, [key]: event.target.checked })) }),
        h2("span", null, h2("strong", null, label), h2("span", { style: { display: "block", fontSize: 12, opacity: 0.75 } }, detail))
      )),
      h2(
        "div",
        { style: { display: "flex", gap: 8, alignItems: "center", marginTop: 8 } },
        h2("button", { type: "button", onClick: saveSurfaces, disabled: surfacesSaving, style: { padding: "8px 14px" } }, surfacesSaving ? "Saving\u2026" : "Save surfaces"),
        surfacesNote ? h2("p", { role: "status" }, surfacesNote) : null
      )
    ),
    surfaces.controlPlane === true ? h2("button", { type: "button", onClick: () => ctx.layout.selectPanel(PANEL) }, "Open Control Plane") : null,
    h2("h3", null, "Default workspace"),
    h2("p", null, "Which workspace the ATL panel opens. Drawn from the host workspace registry."),
    h2(
      "div",
      { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" } },
      h2("label", { htmlFor: "atlDefaultWorkspace", style: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" } }, "Default workspace"),
      h2(
        "select",
        { id: "atlDefaultWorkspace", value: workspace, onChange: (event) => setWorkspace(event.target.value), style: { minWidth: 260, padding: 8 } },
        h2("option", { value: "" }, "Host active workspace"),
        ...workspaces.map((row) => h2("option", { key: row.path, value: row.path }, row.title))
      ),
      h2("button", { type: "button", onClick: saveWorkspace, disabled: workspaceSaving, style: { padding: "8px 14px" } }, workspaceSaving ? "Saving\u2026" : "Save workspace")
    ),
    workspaceNote ? h2("p", { role: "status" }, workspaceNote) : null,
    h2("h3", null, "Provider binding"),
    h2("p", null, "Which provider ATL uses for planning and task runs in this project."),
    h2(
      "div",
      null,
      h2(
        "select",
        { "aria-label": "Provider binding", value: chosen, onChange: (event) => setChosen(event.target.value), disabled: !options.length, style: { minWidth: 260, padding: 8 } },
        ...options.length ? options.map((option) => h2("option", { key: option.id, value: option.id }, option.label)) : [h2("option", { value: "" }, binding ? "No provider registered yet" : "Loading providers\u2026")]
      ),
      " ",
      h2("button", { type: "button", onClick: saveBinding, disabled: !chosen || chosen === binding?.defaultProvider, style: { padding: "8px 14px" } }, "Save binding"),
      bindingNote ? h2("p", { role: "status" }, bindingNote) : null
    ),
    h2("h3", null, "Host integrations"),
    report?.error ? h2("p", { role: "alert" }, report.error) : null,
    !report ? h2("p", { role: "status" }, "Checking host capabilities\u2026") : null,
    report ? h2("ul", { "aria-label": "ATL host integration status" }, ...items.map(([name, value]) => h2("li", { key: name }, h2("strong", null, `${name}: `), value))) : null
  );
}
function registerTasksOpener(ctx) {
  const sidebar = optionalClientService(ctx, "sidebarRight");
  if (!sidebar || typeof sidebar.openTab !== "function") return;
  const style = { display: "inline-flex", alignItems: "center", justifyContent: "center", width: 26, height: 26, padding: 0, border: 0, borderRadius: 6, background: "transparent", cursor: "pointer", opacity: 0.72 };
  const icon = h2(
    "svg",
    { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
    h2("path", { d: "M3 4h10M3 8h10M3 12h6" })
  );
  ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
    name: "conversation.input.left",
    id: "@depie99/atl-plugin/tasks-opener",
    order: 30
  }, () => h2("button", { type: "button", "aria-label": "Open ATL Tasks", title: "Open the ATL Tasks tab", onClick: () => sidebar.openTab("atl-tasks"), style }, icon)));
}
function AtlTasksTab(ctx) {
  const nativePanel = optionalClientService(ctx, "panel");
  const [state, setState] = (0, import_react2.useState)({ loading: true, error: "", tasks: [] });
  (0, import_react2.useEffect)(() => {
    let stopped = false, timer = null, failures = 0, panelId = nativePanel?.id || null, refreshing = false;
    const controller = new AbortController();
    const api = (path, init = {}) => fetch(new URL(path, document.baseURI), { ...init, signal: controller.signal });
    async function refresh2() {
      if (refreshing) return;
      if (stopped || document.hidden) {
        if (!stopped) timer = setTimeout(refresh2, 4e3);
        return;
      }
      refreshing = true;
      try {
        if (!panelId) {
          const opened = await api("api/atl/open", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ project: nativePanel?.project || "" }) });
          const openedBody = await opened.json();
          if (!opened.ok) throw new Error(openedBody.error || `ATL connection failed (${opened.status})`);
          panelId = openedBody.id;
        }
        const response = nativePanel ? await api("api/atl/native/tasks?id=" + encodeURIComponent(panelId)) : await api("api/atl/request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: panelId, path: "/api/snapshot", method: "GET" }) });
        const envelope = await response.json();
        if (!response.ok) throw new Error(envelope.error || `ATL snapshot failed (${response.status})`);
        const payload = nativePanel ? null : JSON.parse(atob(envelope.body || "e30="));
        const tasks = nativePanel ? envelope.tasks : Object.values(payload.state?.tasks || payload.snapshot?.state?.tasks || payload.snapshot?.tasks || {});
        if (!Array.isArray(tasks)) throw new Error("ATL did not return a task list.");
        if (!stopped) setState({ loading: false, error: "", tasks });
        failures = 0;
        timer = setTimeout(refresh2, 5e3);
      } catch (error) {
        if (stopped || error.name === "AbortError") return;
        failures++;
        if (!stopped) setState((old) => ({ ...old, loading: false, error: error.message }));
        if (failures >= 3) panelId = null;
        timer = setTimeout(refresh2, Math.min(2e4, 1e3 * 2 ** Math.min(failures, 4)));
      } finally {
        refreshing = false;
      }
    }
    const visible = () => {
      if (!document.hidden) {
        clearTimeout(timer);
        void refresh2();
      }
    };
    document.addEventListener("visibilitychange", visible);
    void refresh2();
    return () => {
      stopped = true;
      clearTimeout(timer);
      controller.abort();
      document.removeEventListener("visibilitychange", visible);
    };
  }, [nativePanel?.id, nativePanel?.project]);
  const buttonStyle = { border: "1px solid currentColor", borderRadius: 8, padding: "8px 14px", color: "inherit", background: "transparent", cursor: "pointer" };
  const active = state.tasks.filter((task) => !["done", "archived", "rejected"].includes(task.status));
  return h2(
    "section",
    { style: { padding: 16, color: "inherit", overflow: "auto", maxHeight: "100%" }, "aria-label": "ATL task status" },
    h2("header", { style: { display: "flex", alignItems: "center", gap: 10 } }, h2("h2", { style: { flex: 1 } }, "ATL Tasks"), nativePanel ? null : h2("button", { type: "button", onClick: () => ctx.layout.selectPanel(PANEL), style: buttonStyle }, "Open task workspace")),
    state.loading ? h2("p", { role: "status" }, "Loading tasks\u2026") : null,
    state.error ? h2("p", { role: "alert" }, state.error) : null,
    !state.loading && !state.error ? h2("p", null, `${active.length} active \xB7 ${state.tasks.length - active.length} completed`) : null,
    h2("ul", { style: { listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 } }, ...active.map((task) => h2("li", { key: task.id, style: { border: "1px solid color-mix(in srgb, currentColor 18%, transparent)", borderRadius: 8, padding: 10 } }, h2("strong", null, task.id), h2("span", { style: { marginLeft: 8, opacity: 0.7 } }, task.status), h2("div", { style: { marginTop: 4, overflowWrap: "anywhere" } }, task.title || "Untitled task")))),
    !state.loading && !state.error && !active.length ? h2("p", null, "No active tasks in this workspace.") : null
  );
}
function AtlApprovalCardBody({ proposal, decision, act, summary, fallback }) {
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [note, setNote] = (0, import_react2.useState)("");
  const [message, setMessage] = (0, import_react2.useState)("");
  const details = proposal?.details;
  if (!details || typeof details.taskId !== "string") return fallback;
  const phase = decision?.phase;
  const closed = phase === "approved" || phase === "denied";
  const run = async (verb) => {
    setBusy(true);
    setMessage("");
    try {
      const result = await act(verb, verb === "approve" && note.trim() ? { note: note.trim() } : void 0);
      if (result?.status === "refused") setMessage(result.reason || "The host refused the action.");
      else if (result?.status === "settled") setMessage(`Recorded: ${result.decision?.phase || verb}`);
      else if (result === void 0) setMessage("The result was lost; reopen the card to check its state.");
    } catch (error) {
      setMessage(error?.message || "The action failed.");
    } finally {
      setBusy(false);
    }
  };
  const buttonStyle = { border: "1px solid currentColor", borderRadius: 8, padding: "6px 12px", color: "inherit", background: "transparent", cursor: busy || closed ? "not-allowed" : "pointer", opacity: busy || closed ? 0.55 : 1 };
  return h2(
    "div",
    { style: { display: "grid", gap: 8 } },
    summary,
    h2("p", { style: { margin: 0, opacity: 0.75 } }, `Task ${details.taskId}${details.note ? ` \u2014 ${details.note}` : ""}`),
    phase ? h2("p", { role: "status", style: { margin: 0 } }, `Host decision: ${phase}`) : null,
    h2(
      "label",
      { htmlFor: `atl-approve-note-${proposal.cardId}`, style: { display: "grid", gap: 4 } },
      h2("span", { style: { fontSize: 12, opacity: 0.75 } }, "Optional note"),
      h2("input", { id: `atl-approve-note-${proposal.cardId}`, value: note, onChange: (event) => setNote(event.target.value), disabled: busy || closed, maxLength: 500, style: { padding: 8, border: "1px solid currentColor", borderRadius: 8, background: "transparent", color: "inherit", font: "inherit" } })
    ),
    h2(
      "div",
      { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
      h2("button", { type: "button", onClick: () => run("approve"), disabled: busy || closed, style: buttonStyle }, phase === "approved" ? "Approved" : "Approve"),
      h2("button", { type: "button", onClick: () => run("deny"), disabled: busy || closed, style: buttonStyle }, phase === "denied" ? "Denied" : "Deny")
    ),
    message ? h2("p", { role: "status", style: { margin: 0, opacity: 0.8 } }, message) : null
  );
}
function registerApprovalCard(ctx) {
  const locale = optionalClientService(ctx, "locale");
  const cards = optionalClientService(ctx, "actionCards");
  if (typeof locale?.register === "function") {
    ctx.effect(() => locale.register("atlCards", { en: { approve: "Approve", deny: "Deny", note: "Optional note" } }));
  }
  if (typeof cards?.register === "function") {
    ctx.effect(() => cards.register({ action: "atl-approve", locale: "atlCards", Body: AtlApprovalCardBody }));
  }
}
async function captureMessage({ sessionId, messageId, kind, text }) {
  const opened = await fetch(new URL("api/atl/open", document.baseURI), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ project: "" }) });
  const openedBody = await opened.json();
  if (!opened.ok) throw new Error(openedBody.error || `ATL connection failed (${opened.status})`);
  const shellResponse = await fetch(new URL("api/atl/request", document.baseURI), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: openedBody.id, path: "/", method: "GET" })
  });
  const shell = await shellResponse.json();
  if (!shellResponse.ok) throw new Error(shell.error || `ATL panel unavailable (${shellResponse.status})`);
  const html = shell.body ? atob(shell.body) : "";
  const csrf = String(html).match(/name=["']atl-csrf["']\s+content=["']([^"']+)["']/)?.[1] || "";
  if (!csrf) throw new Error("The ATL panel session has no CSRF token yet; reopen the panel.");
  const response = await fetch(new URL("api/atl/request", document.baseURI), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      id: openedBody.id,
      path: "/api/plan/conversation-capture",
      method: "POST",
      headers: { "content-type": "application/json", "x-atl-csrf": csrf },
      body: JSON.stringify({ sessionId, messageId, kind, text })
    })
  });
  const envelope = await response.json();
  if (!response.ok) throw new Error(envelope.error || `ATL capture failed (${response.status})`);
  const payload = JSON.parse(atob(envelope.body || "e30="));
  if (!payload.ok) throw new Error(payload.error || "ATL capture was refused.");
  return payload;
}
var CAPTURE_KINDS = [["plan", "Standard spec"], ["task", "Quick task"], ["investigate", "Bug investigation"], ["verify", "Verification"]];
var CAPTURE_STYLE_ID = "atl-capture-styles";
function ensureCaptureStyles() {
  if (typeof document === "undefined" || document.getElementById(CAPTURE_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = CAPTURE_STYLE_ID;
  style.textContent = [
    ".atl-cap{--atl-accent:var(--dsw-alias-state-business-primary);--atl-accent-strong:var(--dsw-alias-button-primary-fill);--atl-accent-bg:var(--dsw-alias-bg-layer-2);position:relative;display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}",
    ".atl-cap-glyph{font-size:14px;font-weight:700;line-height:1}",
    ".atl-cap-trigger{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;border:0;border-radius:7px;background:transparent;color:inherit;cursor:pointer;opacity:.72}",
    ".atl-cap-trigger:hover,.atl-cap-trigger:focus-visible{background:var(--atl-accent-bg);color:var(--atl-accent);opacity:1;outline:none}",
    ".atl-cap-trigger:focus-visible{box-shadow:0 0 0 2px var(--atl-accent)}",
    ".atl-cap-menu{position:absolute;bottom:calc(100% + 6px);left:0;min-width:196px;padding:5px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;box-shadow:0 12px 32px color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent);z-index:40}",
    ".atl-cap-item{display:block;width:100%;text-align:start;padding:7px 10px;border:0;border-radius:7px;background:transparent;color:inherit;font:inherit;font-size:12.5px;cursor:pointer}",
    ".atl-cap-item:hover,.atl-cap-item:focus-visible{background:var(--atl-accent-bg);color:var(--atl-accent);outline:none}",
    ".atl-cap-card{display:inline-flex;align-items:center;gap:10px;max-width:100%;padding:6px 8px 6px 10px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-inline-start:3px solid var(--atl-accent);border-radius:8px;color:var(--dsw-alias-label-primary);font-size:12px}",
    ".atl-cap-main{display:flex;align-items:baseline;gap:8px;min-width:0}",
    ".atl-cap-title{font-weight:600;color:var(--atl-accent)}",
    ".atl-cap-kind{color:var(--dsw-alias-label-secondary);font-size:11.5px}",
    ".atl-cap-id{color:var(--dsw-alias-label-secondary);font-size:10.5px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;max-width:132px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".atl-cap-actions{display:inline-flex;align-items:center;gap:8px}",
    ".atl-cap-link{border:0;background:transparent;color:var(--atl-accent);font:inherit;font-size:11.5px;font-weight:600;cursor:pointer;padding:0}",
    ".atl-cap-link:hover{color:var(--atl-accent-strong);text-decoration:underline}",
    ".atl-cap-link.muted{color:var(--dsw-alias-label-tertiary);font-weight:400}",
    ".atl-cap-hint{color:var(--dsw-alias-label-tertiary);font-size:10.5px}",
    ".atl-cap-error{color:var(--dsw-alias-state-error-primary);font-size:11px;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
  ].join("\n");
  document.head.appendChild(style);
}
var captureIcon = h2("span", { className: "atl-cap-glyph", "aria-hidden": true }, "\u25C7");
function SendToAtlAction({ sessionId, messageId, useChat, canOpenPanel, onOpenPanel }) {
  const [open, setOpen] = (0, import_react2.useState)(false);
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [saved, setSaved] = (0, import_react2.useState)(null);
  const [error, setError] = (0, import_react2.useState)("");
  const text = typeof useChat === "function" ? useChat((snapshot) => {
    for (const node of snapshot.nodes.values()) {
      const id = node.messageId || node.data?.messageId || node.data?.finalNode?.messageId;
      if (id !== messageId) continue;
      const blocks = node.data?.blocks || node.blocks;
      if (!Array.isArray(blocks)) continue;
      return blocks.filter((block) => block.kind === "text").map((block) => block.text).join("\n\n").trim();
    }
    return "";
  }) : "";
  if (!text) return null;
  ensureCaptureStyles();
  const send = async (kind) => {
    setOpen(false);
    setBusy(true);
    setError("");
    setSaved(null);
    try {
      const result = await captureMessage({ sessionId, messageId, kind, text });
      const label = CAPTURE_KINDS.find(([value]) => value === kind)?.[1] || kind;
      setSaved({ id: result.draft.id, label, existed: result.existed });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  };
  return h2(
    "span",
    { className: "atl-cap" },
    h2("button", {
      type: "button",
      className: "atl-cap-trigger",
      "aria-label": "Send to ATL",
      "aria-haspopup": "menu",
      "aria-expanded": open,
      title: "Send this answer to ATL",
      disabled: busy,
      onClick: () => setOpen((value) => !value),
      onKeyDown: (event) => {
        if (event.key === "Escape") setOpen(false);
      }
    }, busy ? h2("span", { style: { fontSize: 11 } }, "\u2026") : captureIcon),
    open ? h2(
      "div",
      { role: "menu", className: "atl-cap-menu", "aria-label": "Send to ATL target" },
      ...CAPTURE_KINDS.map(([value, label]) => h2("button", {
        key: value,
        role: "menuitem",
        type: "button",
        className: "atl-cap-item",
        onClick: () => send(value)
      }, label))
    ) : null,
    saved ? h2(
      "span",
      { className: "atl-cap-card", role: "status" },
      h2(
        "span",
        { className: "atl-cap-main" },
        h2("span", { className: "atl-cap-title" }, "Sent to ATL"),
        h2("span", { className: "atl-cap-kind" }, saved.label),
        h2("code", { className: "atl-cap-id", title: saved.id }, saved.id.length > 20 ? saved.id.slice(0, 20) + "\u2026" : saved.id)
      ),
      h2(
        "span",
        { className: "atl-cap-actions" },
        canOpenPanel ? h2("button", { type: "button", className: "atl-cap-link", onClick: onOpenPanel }, "Open ATL panel") : h2("span", { className: "atl-cap-hint" }, "Enable Control Plane to open it"),
        h2("button", { type: "button", className: "atl-cap-link muted", "aria-label": "Dismiss", onClick: () => setSaved(null) }, "\xD7")
      )
    ) : null,
    error ? h2("span", { role: "alert", className: "atl-cap-error", title: error }, "Failed") : null
  );
}
function registerSendToAtl(ctx, canOpenPanel = false) {
  const layout = optionalClientService(ctx, "layout");
  const openPanel = () => {
    try {
      layout?.selectPanel?.(PANEL);
    } catch {
    }
  };
  const Bound = (props) => h2(SendToAtlAction, { ...props, canOpenPanel, onOpenPanel: openPanel });
  ctx.slots.inject("conversation.chat.assistant-actions", () => ctx.slots.register({
    name: "conversation.chat.assistant-actions",
    id: "@depie99/atl-plugin/capture",
    order: 30
  }, Bound));
}
function readSettings() {
  try {
    const request = new XMLHttpRequest();
    request.open("GET", new URL("api/atl/settings", document.baseURI).href, false);
    request.send();
    return request.status === 200 ? JSON.parse(request.responseText) : null;
  } catch {
    return null;
  }
}
function registerSurfaces(ctx, surfaces = {}) {
  if (surfaces.controlPlane === true) {
    ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: PANEL }, AtlPanel));
    ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL, order: 15, label: () => "ATL" }, ({ size = 20 }) => h2("span", { "aria-hidden": true, style: { fontSize: size, fontWeight: 700 } }, "\u25C7")));
  }
  if (surfaces.tasksTab === true) {
    ctx.effect(() => ctx.sidebarRightTabs.register({ id: "@depie99/atl-plugin/tasks", kind: "atl-tasks", title: () => "ATL Tasks" }));
    ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: "@depie99/atl-plugin/tasks" }, () => AtlTasksTab(ctx)));
    registerTasksOpener(ctx);
  }
  if (surfaces.sendToAtl === true) registerSendToAtl(ctx, surfaces.controlPlane === true);
  if (surfaces.approvalCard === true) registerApprovalCard(ctx);
}
function apply2(ctx) {
  ctx.slots.inject("plugins.bundle.config", () => ctx.slots.register({ name: "plugins.bundle.config", key: "@depie99/atl-plugin" }, () => AtlConfig(ctx)));
  try {
    apply(ctx);
  } catch (error) {
    console.error("[ATL] trust client unavailable", error.message);
  }
  const settings = readSettings();
  registerSurfaces(ctx, settings?.surfaces || {});
}
return module.exports;}});
