import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {
  EditorState,
  Presentation,
  TextElement,
  ImageElement,
  ObjectSelection,
  SlideBackground,
  Position,
  Size,
} from './types.js';
import {
  createInitialState,
  renamePresentation,
  addSlide,
  removeSlide,
  moveSlide,
  addText,
  addImage,
  removeText,
  removeImage,
  updateSelection,
  changeSlideBackground,
  editText,
  moveElement,
  moveElements,
  resizeElement,
  changeFontSize,
  changeFontFamily,
  undo,
  redo,
  createEmptyPresentation,
} from './types.js';
import { slides as defaultSlides, presentationTitle } from './data.js';

const initialPresentation: Presentation = {
  id: 'p0',
  title: presentationTitle,
  slides: defaultSlides,
  selection: { slideId: defaultSlides[0]?.id ?? null, elementId: null },
};

const initialState: EditorState = createInitialState(initialPresentation);

const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    renamePresentationAction: (
      state: EditorState,
      action: PayloadAction<string>
    ): EditorState => renamePresentation(state, action.payload),
    addSlideAction: (
      state: EditorState,
      action: PayloadAction<{ afterSlideId?: string } | undefined>
    ): EditorState => addSlide(state, action.payload),
    removeSlideAction: (
      state: EditorState,
      action: PayloadAction<string>
    ): EditorState => removeSlide(state, action.payload),
    moveSlideAction: (
      state: EditorState,
      action: PayloadAction<{ from: number; to: number }>
    ): EditorState => moveSlide(state, action.payload.from, action.payload.to),
    addTextAction: (
      state: EditorState,
      action: PayloadAction<{
        slideId: string;
        elementData: Omit<TextElement, 'id'>;
      }>
    ): EditorState =>
      addText(state, action.payload.slideId, action.payload.elementData),
    addImageAction: (
      state: EditorState,
      action: PayloadAction<{
        slideId: string;
        elementData: Omit<ImageElement, 'id'>;
      }>
    ): EditorState =>
      addImage(state, action.payload.slideId, action.payload.elementData),
    removeTextAction: (
      state: EditorState,
      action: PayloadAction<{ slideId: string; elementId: string }>
    ): EditorState =>
      removeText(state, action.payload.slideId, action.payload.elementId),
    removeImageAction: (
      state: EditorState,
      action: PayloadAction<{ slideId: string; elementId: string }>
    ): EditorState =>
      removeImage(state, action.payload.slideId, action.payload.elementId),
    updateSelectionAction: (
      state: EditorState,
      action: PayloadAction<ObjectSelection>
    ): EditorState => updateSelection(state, action.payload),
    changeSlideBackgroundAction: (
      state: EditorState,
      action: PayloadAction<{ slideId: string; background: SlideBackground }>
    ): EditorState =>
      changeSlideBackground(
        state,
        action.payload.slideId,
        action.payload.background
      ),
    editTextAction: (
      state: EditorState,
      action: PayloadAction<{
        slideId: string;
        elementId: string;
        newText: string;
      }>
    ): EditorState => editText(state, action.payload),
    moveElementAction: (
      state: EditorState,
      action: PayloadAction<{
        slideId: string;
        elementId: string;
        position: Position;
      }>
    ): EditorState => moveElement(state, action.payload),
    moveElementsAction: (
      state: EditorState,
      action: PayloadAction<{
        slideId: string;
        moves: { elementId: string; position: Position }[];
      }>
    ): EditorState => moveElements(state, action.payload),
    resizeElementAction: (
      state: EditorState,
      action: PayloadAction<{ slideId: string; elementId: string; size: Size }>
    ): EditorState => resizeElement(state, action.payload),
    // move + resize in a single action to preserve single undo entry
    moveAndResizeAction: (
      state: EditorState,
      action: PayloadAction<{
        slideId: string;
        elementId: string;
        size: Size;
        deltaPos?: { x: number; y: number };
      }>
    ): EditorState => {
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
    changeFontSizeAction: (
      state: EditorState,
      action: PayloadAction<{
        slideId: string;
        elementId: string;
        fontSize: number;
      }>
    ): EditorState => changeFontSize(state, action.payload),
    changeFontFamilyAction: (
      state: EditorState,
      action: PayloadAction<{
        slideId: string;
        elementId: string;
        fontFamily: string;
      }>
    ): EditorState => changeFontFamily(state, action.payload),
    undoAction: (state: EditorState): EditorState => undo(state),
    redoAction: (state: EditorState): EditorState => redo(state),
    createEmptyPresentationAction: (
      state: EditorState,
      action: PayloadAction<{ title?: string } | undefined>
    ): EditorState =>
      createInitialState(
        action?.payload?.title
          ? createEmptyPresentation(action.payload.title)
          : undefined
      ),
  },
});

export const {
  renamePresentationAction,
  addSlideAction,
  removeSlideAction,
  moveSlideAction,
  addTextAction,
  addImageAction,
  removeTextAction,
  removeImageAction,
  updateSelectionAction,
  changeSlideBackgroundAction,
  editTextAction,
  moveElementAction,
  moveElementsAction,
  resizeElementAction,
  moveAndResizeAction,
  changeFontSizeAction,
  changeFontFamilyAction,
  undoAction,
  redoAction,
} = editorSlice.actions;

export const store = configureStore({
  reducer: {
    editor: editorSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const selectEditor = (state: RootState) => state.editor as EditorState;
export default store;
