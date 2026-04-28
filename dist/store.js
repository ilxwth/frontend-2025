import { configureStore, createSlice } from '@reduxjs/toolkit';
import { createInitialState, 
// all pure state-transforming functions
renamePresentation, addSlide, removeSlide, moveSlide, addText, addImage, removeText, removeImage, updateSelection, changeSlideBackground, editText, moveElement, moveElements, resizeElement, changeFontSize, changeFontFamily, undo, redo, createEmptyPresentation, } from './types.js';
import { slides as defaultSlides, presentationTitle } from './data.js';
const initialPresentation = {
    id: 'p0',
    title: presentationTitle,
    slides: defaultSlides,
    selection: { slideId: defaultSlides[0]?.id ?? null, elementId: null },
};
const initialState = createInitialState(initialPresentation);
const editorSlice = createSlice({
    name: 'editor',
    initialState,
    reducers: {
        renamePresentationAction: (state, action) => renamePresentation(state, action.payload),
        addSlideAction: (state, action) => addSlide(state, action.payload),
        removeSlideAction: (state, action) => removeSlide(state, action.payload),
        moveSlideAction: (state, action) => moveSlide(state, action.payload.from, action.payload.to),
        addTextAction: (state, action) => addText(state, action.payload.slideId, action.payload.elementData),
        addImageAction: (state, action) => addImage(state, action.payload.slideId, action.payload.elementData),
        removeTextAction: (state, action) => removeText(state, action.payload.slideId, action.payload.elementId),
        removeImageAction: (state, action) => removeImage(state, action.payload.slideId, action.payload.elementId),
        updateSelectionAction: (state, action) => updateSelection(state, action.payload),
        changeSlideBackgroundAction: (state, action) => changeSlideBackground(state, action.payload.slideId, action.payload.background),
        editTextAction: (state, action) => editText(state, action.payload),
        moveElementAction: (state, action) => moveElement(state, action.payload),
        moveElementsAction: (state, action) => moveElements(state, action.payload),
        resizeElementAction: (state, action) => resizeElement(state, action.payload),
        // move + resize in a single action to preserve single undo entry
        moveAndResizeAction: (state, action) => {
            const { slideId, elementId, size, deltaPos } = action.payload;
            let curState = state;
            if (deltaPos && (deltaPos.x !== 0 || deltaPos.y !== 0)) {
                const slide = curState.presentation.slides.find(s => s.id === slideId);
                const element = slide?.elements.find(e => e.id === elementId);
                if (element?.position) {
                    const newPosition = {
                        x: Math.max(0, Math.round(element.position.x + deltaPos.x)),
                        y: Math.max(0, Math.round(element.position.y + deltaPos.y)),
                    };
                    curState = moveElement(curState, {
                        slideId,
                        elementId,
                        position: newPosition,
                    });
                }
            }
            return resizeElement(curState, { slideId, elementId, size });
        },
        changeFontSizeAction: (state, action) => changeFontSize(state, action.payload),
        changeFontFamilyAction: (state, action) => changeFontFamily(state, action.payload),
        undoAction: (state) => undo(state),
        redoAction: (state) => redo(state),
        createEmptyPresentationAction: (state, action) => createInitialState(action?.payload?.title
            ? createEmptyPresentation(action.payload.title)
            : undefined),
    },
});
export const { renamePresentationAction, addSlideAction, removeSlideAction, moveSlideAction, addTextAction, addImageAction, removeTextAction, removeImageAction, updateSelectionAction, changeSlideBackgroundAction, editTextAction, moveElementAction, moveElementsAction, resizeElementAction, moveAndResizeAction, changeFontSizeAction, changeFontFamilyAction, undoAction, redoAction, } = editorSlice.actions;
export const store = configureStore({
    reducer: {
        editor: editorSlice.reducer,
    },
});
export const selectEditor = (state) => state.editor;
export default store;
