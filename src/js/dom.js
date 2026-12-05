// Ambiente (app Tauri ou navegador) e os elementos fixos da página.
export const $ = id => document.getElementById(id);
export const root = document.documentElement;
export const TAURI = window.__TAURI__;
if (TAURI || location.protocol === 'file:' || location.hash === '#app') root.classList.add('standalone');
if (TAURI) root.classList.add('tauri', 'booting');
export const win = TAURI ? TAURI.window.getCurrentWindow() : null;

export const app = $('app'), scroller = $('scroller'), stage = $('stage'), doc = $('doc'), under = $('under'), ghosts = $('ghosts');
export const selBar = $('selBar'), hoverBar = $('hoverBar'), tint = $('tint');
export const editor = $('editor'), edScroll = $('edScroll'), edCm = $('edCm'), edCtxTop = $('edCtxTop'), edCtxBot = $('edCtxBot'), edInfo = $('edInfo');
export const alertBox = $('alert');
export const findBar = $('find'), findInput = $('findInput'), replaceInput = $('replaceInput'), findEntry = $('findEntry'), findCount = $('findCount'), findRuler = $('findRuler'), btnFind = $('btnFind');
export const menu = $('menu'), btnMenu = $('btnMenu'), hints = $('hints'), hintsInner = $('hintsInner'), toasts = $('toasts'), backdrop = $('backdrop'), drop = $('drop');
