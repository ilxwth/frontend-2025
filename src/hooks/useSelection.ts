import { useMemo } from 'react';
import type { Editor, ObjectSelection } from '../types.js';

export function useSelection(editor?: Editor): ObjectSelection | undefined {
  return editor?.presentation?.selection ?? editor?.selection;
}

export function useIsSlideSelected(editor?: Editor, slideId?: string) {
  return useMemo(() => {
    const sel = editor?.presentation?.selection ?? editor?.selection;
    return Boolean(sel?.slideId === slideId);
  }, [editor, slideId]);
}

export function useIsElementSelected(
  editor?: Editor,
  slideId?: string,
  elementId?: string
) {
  return useMemo(() => {
    const sel = editor?.presentation?.selection ?? editor?.selection;
    if (!sel || sel.slideId !== slideId) return false;
    if (sel.elementIds && elementId) return sel.elementIds.includes(elementId);
    return sel.elementId === elementId;
  }, [editor, slideId, elementId]);
}
