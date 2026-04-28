import { v4 as uuid } from 'uuid';

export type SimpleElement = {
  id: string;
  type: 'text' | 'image';
  text?: string;
  src?: string;
};
export type SimpleSlide = {
  id: string;
  title?: string;
  elements: SimpleElement[];
};
export type SimplePresentation = { title: string; slides: SimpleSlide[] };

export type Position = { x: number; y: number };
export type Size = { width: number; height: number };
export type Style = { fontFamily?: string; fontSize?: number; color?: string };

export type BaseElement = {
  id: string;
  position: Position;
  size: Size;
  color?: string;
};

export type TextElement = BaseElement & {
  type: 'text';
  text: string;
  style: Style;
};

export type ImageElement = BaseElement & {
  type: 'image';
  src: string;
};

export type Element = TextElement | ImageElement;

export type SlideBackground =
  | { type: 'color'; value: string }
  | { type: 'image'; value: string }
  | { type: 'none' };

export type Slide = {
  id: string;
  title?: string;
  background: SlideBackground;
  elements: Element[];
};

export type SlidesCollection = Slide[];

export type ObjectSelection = {
  slideId: string | null;
  elementId: string | null;
  // When multiple elements are selected, list their ids here (no real grouping)
  elementIds?: string[];
};

export type Presentation = {
  id: string;
  title: string;
  slides: SlidesCollection;
  selection: ObjectSelection;
};

export const isTextElement = (el: Element): el is TextElement =>
  el.type === 'text';

export const isImageElement = (el: Element): el is ImageElement =>
  el.type === 'image';

export type Command = {
  execute: () => Presentation;
  undo: () => Presentation;
};

export type EditorState = {
  presentation: Presentation;
  selection: ObjectSelection;
  history: Command[];
  historyIndex: number;
};

const createCommand = (
  oldPresentation: Presentation,
  newPresentation: Presentation
): Command => ({
  execute: () => newPresentation,
  undo: () => oldPresentation,
});

const updateHistory = (state: EditorState, command: Command): EditorState => {
  const newHistory = state.history.slice(0, state.historyIndex + 1);
  newHistory.push(command);

  return {
    ...state,
    presentation: command.execute(),
    selection: command.execute().selection,
    history: newHistory,
    historyIndex: newHistory.length - 1,
  };
};

const updateSlide = (
  p: Presentation,
  slideId: string,
  updater: (s: Slide) => Slide
): Presentation => ({
  ...p,
  slides: p.slides.map(s => (s.id === slideId ? updater(s) : s)),
});

export const renamePresentation = (
  state: EditorState,
  newTitle: string
): EditorState => {
  const oldPresentation = state.presentation;
  const newPresentation = { ...oldPresentation, title: newTitle };

  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

export const addSlide = (
  state: EditorState,
  payload?: { afterSlideId?: string }
): EditorState => {
  const oldPresentation = state.presentation;
  const newSlide: Slide = {
    id: uuid(),
    background: { type: 'color', value: '#ffffff' },
    elements: [],
  };

  let slides: Slide[];
  if (payload && payload.afterSlideId) {
    const idx = oldPresentation.slides.findIndex(
      s => s.id === payload.afterSlideId
    );
    if (idx >= 0) {
      slides = [
        ...oldPresentation.slides.slice(0, idx + 1),
        newSlide,
        ...oldPresentation.slides.slice(idx + 1),
      ];
    } else {
      slides = [...oldPresentation.slides, newSlide];
    }
  } else {
    slides = [...oldPresentation.slides, newSlide];
  }

  const newPresentation = {
    ...oldPresentation,
    slides,
    selection: { slideId: newSlide.id, elementId: null },
  };

  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

export const removeSlide = (
  state: EditorState,
  slideId: string
): EditorState => {
  const oldPresentation = state.presentation;
  const newSlides = oldPresentation.slides.filter(s => s.id !== slideId);

  const newPresentation = {
    ...oldPresentation,
    slides: newSlides,
    selection:
      oldPresentation.selection.slideId === slideId
        ? { slideId: newSlides[0]?.id ?? null, elementId: null }
        : oldPresentation.selection,
  };

  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

export const moveSlide = (
  state: EditorState,
  from: number,
  to: number
): EditorState => {
  const oldPresentation = state.presentation;

  if (
    from < 0 ||
    to < 0 ||
    from >= oldPresentation.slides.length ||
    to >= oldPresentation.slides.length ||
    from === to
  ) {
    return state;
  }

  const slides = [...oldPresentation.slides];
  const [moved] = slides.splice(from, 1);
  slides.splice(to, 0, moved);

  const newPresentation = { ...oldPresentation, slides };
  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

export const addText = (
  state: EditorState,
  slideId: string,
  elementData: Omit<TextElement, 'id'>
): EditorState => {
  const oldPresentation = state.presentation;
  const newId = uuid();
  const newElement: TextElement = { ...elementData, id: newId };

  const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
    ...slide,
    elements: [...slide.elements, newElement],
  }));

  const updatedPresentation = {
    ...newPresentation,
    selection: { slideId, elementId: newId },
  };

  return updateHistory(
    state,
    createCommand(oldPresentation, updatedPresentation)
  );
};

export const addImage = (
  state: EditorState,
  slideId: string,
  elementData: Omit<ImageElement, 'id'>
): EditorState => {
  const oldPresentation = state.presentation;
  const newId = uuid();
  const newElement: ImageElement = { ...elementData, id: newId };

  const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
    ...slide,
    elements: [...slide.elements, newElement],
  }));

  const updatedPresentation = {
    ...newPresentation,
    selection: { slideId, elementId: newId },
  };

  return updateHistory(
    state,
    createCommand(oldPresentation, updatedPresentation)
  );
};

export const removeText = (
  state: EditorState,
  slideId: string,
  elementId: string
): EditorState => {
  const oldPresentation = state.presentation;

  const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
    ...slide,
    elements: slide.elements.filter(e => e.id !== elementId),
  }));

  const updatedPresentation = {
    ...newPresentation,
    selection:
      oldPresentation.selection.elementId === elementId
        ? { ...oldPresentation.selection, elementId: null }
        : oldPresentation.selection,
  };

  return updateHistory(
    state,
    createCommand(oldPresentation, updatedPresentation)
  );
};

export const removeImage = removeText;

export const moveElement = (
  state: EditorState,
  payload: { slideId: string; elementId: string; position: Position }
): EditorState => {
  const { slideId, elementId, position } = payload;
  const oldPresentation = state.presentation;

  const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
    ...slide,
    elements: slide.elements.map(e =>
      e.id === elementId ? { ...e, position } : e
    ),
  }));

  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

// Move multiple elements in a single action (one undo entry)
export const moveElements = (
  state: EditorState,
  payload: {
    slideId: string;
    moves: { elementId: string; position: Position }[];
  }
): EditorState => {
  const { slideId, moves } = payload;
  const oldPresentation = state.presentation;

  const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
    ...slide,
    elements: slide.elements.map(e => {
      const m = moves.find(mv => mv.elementId === e.id);
      return m ? { ...e, position: m.position } : e;
    }),
  }));

  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

export const resizeElement = (
  state: EditorState,
  payload: { slideId: string; elementId: string; size: Size }
): EditorState => {
  const { slideId, elementId, size } = payload;
  const oldPresentation = state.presentation;

  const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
    ...slide,
    elements: slide.elements.map(e =>
      e.id === elementId ? { ...e, size } : e
    ),
  }));

  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

export const editText = (
  state: EditorState,
  payload: { slideId: string; elementId: string; newText: string }
): EditorState => {
  const { slideId, elementId, newText } = payload;
  const oldPresentation = state.presentation;

  const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
    ...slide,
    elements: slide.elements.map(e =>
      e.id === elementId && isTextElement(e) ? { ...e, text: newText } : e
    ),
  }));

  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

export const changeFontSize = (
  state: EditorState,
  payload: { slideId: string; elementId: string; fontSize: number }
): EditorState => {
  const { slideId, elementId, fontSize } = payload;
  const oldPresentation = state.presentation;

  const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
    ...slide,
    elements: slide.elements.map(e =>
      e.id === elementId && isTextElement(e)
        ? { ...e, style: { ...e.style, fontSize } }
        : e
    ),
  }));

  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

export const changeFontFamily = (
  state: EditorState,
  payload: { slideId: string; elementId: string; fontFamily: string }
): EditorState => {
  const { slideId, elementId, fontFamily } = payload;
  const oldPresentation = state.presentation;

  const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
    ...slide,
    elements: slide.elements.map(e =>
      e.id === elementId && isTextElement(e)
        ? { ...e, style: { ...e.style, fontFamily } }
        : e
    ),
  }));

  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

export const changeSlideBackground = (
  state: EditorState,
  slideId: string,
  background: SlideBackground
): EditorState => {
  const oldPresentation = state.presentation;

  const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
    ...slide,
    background,
  }));

  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

export const updateSelection = (
  state: EditorState,
  selection: ObjectSelection
): EditorState => {
  const oldPresentation = state.presentation;
  const newPresentation = { ...oldPresentation, selection };

  return updateHistory(state, createCommand(oldPresentation, newPresentation));
};

export const undo = (state: EditorState): EditorState => {
  if (state.historyIndex < 0) return state;

  const command = state.history[state.historyIndex];
  const undonePresentation = command.undo();

  return {
    ...state,
    presentation: undonePresentation,
    selection: undonePresentation.selection,
    historyIndex: state.historyIndex - 1,
  };
};

export const redo = (state: EditorState): EditorState => {
  if (state.historyIndex >= state.history.length - 1) return state;

  const command = state.history[state.historyIndex + 1];
  const redonePresentation = command.execute();

  return {
    ...state,
    presentation: redonePresentation,
    selection: redonePresentation.selection,
    historyIndex: state.historyIndex + 1,
  };
};

export const createEmptyPresentation = (
  title = 'Новая презентация'
): Presentation => ({
  id: uuid(),
  title,
  slides: [],
  selection: { slideId: null, elementId: null },
});

export const createInitialState = (p?: Presentation): EditorState => ({
  presentation: p ?? createEmptyPresentation(),
  selection: (p ?? createEmptyPresentation()).selection,
  history: [],
  historyIndex: -1,
});

export type Editor = EditorState;

export const savePresentation = (p: Presentation): string =>
  JSON.stringify(p, null, 2);

export const loadPresentation = (json: string): Presentation =>
  JSON.parse(json);
