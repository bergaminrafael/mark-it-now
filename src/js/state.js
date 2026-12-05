// Estado compartilhado entre os módulos.

// src = markdown atual; saved = o que está no disco; sel = bloco selecionado; editing = mini editor aberto
export const state = {src:'', saved:'', sel:null, lastSel:null, hover:null, editing:null, undo:[], redo:[]};

// busca: matches = ocorrências no markdown ({s, e, line, el, range}); cur = atual; last = a atual quando a barra fechou
export const find = {open:false, replacing:false, re:null, error:'', src:null, matches:[], capped:false, cur:-1, anchor:0, gen:0, timer:0, dirty:false, pending:0, last:null};
