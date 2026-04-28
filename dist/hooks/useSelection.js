import { useMemo } from 'react';
export function useSelection(editor) {
    return editor?.presentation?.selection ?? editor?.selection;
}
export function useIsSlideSelected(editor, slideId) {
    return useMemo(() => {
        const sel = editor?.presentation?.selection ?? editor?.selection;
        return Boolean(sel?.slideId === slideId);
    }, [editor, slideId]);
}
export function useIsElementSelected(editor, slideId, elementId) {
    return useMemo(() => {
        const sel = editor?.presentation?.selection ?? editor?.selection;
        if (!sel || sel.slideId !== slideId)
            return false;
        if (sel.elementIds && elementId)
            return sel.elementIds.includes(elementId);
        return sel.elementId === elementId;
    }, [editor, slideId, elementId]);
}
