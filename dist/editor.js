import { createInitialState } from './types.js';
import { slides, presentationTitle } from './data.js';
const initialPresentation = {
    id: 'p0',
    title: presentationTitle,
    slides,
    selection: { slideId: slides[0]?.id ?? null, elementId: null },
};
let editor = createInitialState(initialPresentation);
export function getEditor() {
    return editor;
}
export function setEditor(newEditor) {
    editor = newEditor;
}
/**
 * @param {Function} modifyFn
 * @param {Object} payload
 */
export function dispatch(modifyFn, payload) {
    const newEditor = modifyFn(editor, payload);
    setEditor(newEditor);
}
