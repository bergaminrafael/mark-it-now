// Ponto de entrada do pacote do CodeMirror 6 (gerado em src/vendor/codemirror.js por `npm run vendor`).
// O app só carrega esse arquivo quando o usuário começa a interagir com os blocos.
export { EditorState, EditorSelection, Prec } from '@codemirror/state';
export { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection } from '@codemirror/view';
export { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
export { syntaxHighlighting, HighlightStyle } from '@codemirror/language';
export { markdown, markdownLanguage } from '@codemirror/lang-markdown';
export { tags } from '@lezer/highlight';
