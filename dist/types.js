import { v4 as uuid } from 'uuid';
export const isTextElement = (el) => el.type === 'text';
export const isImageElement = (el) => el.type === 'image';
const createCommand = (oldPresentation, newPresentation) => ({
    execute: () => newPresentation,
    undo: () => oldPresentation,
});
const updateHistory = (state, command) => {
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
const updateSlide = (p, slideId, updater) => ({
    ...p,
    slides: p.slides.map(s => (s.id === slideId ? updater(s) : s)),
});
export const renamePresentation = (state, newTitle) => {
    const oldPresentation = state.presentation;
    const newPresentation = { ...oldPresentation, title: newTitle };
    return updateHistory(state, createCommand(oldPresentation, newPresentation));
};
export const addSlide = (state, payload) => {
    const oldPresentation = state.presentation;
    const newSlide = {
        id: uuid(),
        background: { type: 'color', value: '#ffffff' },
        elements: [],
    };
    let slides;
    if (payload && payload.afterSlideId) {
        const idx = oldPresentation.slides.findIndex(s => s.id === payload.afterSlideId);
        if (idx >= 0) {
            slides = [
                ...oldPresentation.slides.slice(0, idx + 1),
                newSlide,
                ...oldPresentation.slides.slice(idx + 1),
            ];
        }
        else {
            slides = [...oldPresentation.slides, newSlide];
        }
    }
    else {
        slides = [...oldPresentation.slides, newSlide];
    }
    const newPresentation = {
        ...oldPresentation,
        slides,
        selection: { slideId: newSlide.id, elementId: null },
    };
    return updateHistory(state, createCommand(oldPresentation, newPresentation));
};
export const removeSlide = (state, slideId) => {
    const oldPresentation = state.presentation;
    const newSlides = oldPresentation.slides.filter(s => s.id !== slideId);
    const newPresentation = {
        ...oldPresentation,
        slides: newSlides,
        selection: oldPresentation.selection.slideId === slideId
            ? { slideId: newSlides[0]?.id ?? null, elementId: null }
            : oldPresentation.selection,
    };
    return updateHistory(state, createCommand(oldPresentation, newPresentation));
};
export const moveSlide = (state, from, to) => {
    const oldPresentation = state.presentation;
    if (from < 0 ||
        to < 0 ||
        from >= oldPresentation.slides.length ||
        to >= oldPresentation.slides.length ||
        from === to) {
        return state;
    }
    const slides = [...oldPresentation.slides];
    const [moved] = slides.splice(from, 1);
    slides.splice(to, 0, moved);
    const newPresentation = { ...oldPresentation, slides };
    return updateHistory(state, createCommand(oldPresentation, newPresentation));
};
export const addText = (state, slideId, elementData) => {
    const oldPresentation = state.presentation;
    const newId = uuid();
    const newElement = { ...elementData, id: newId };
    const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
        ...slide,
        elements: [...slide.elements, newElement],
    }));
    const updatedPresentation = {
        ...newPresentation,
        selection: { slideId, elementId: newId },
    };
    return updateHistory(state, createCommand(oldPresentation, updatedPresentation));
};
export const addImage = (state, slideId, elementData) => {
    const oldPresentation = state.presentation;
    const newId = uuid();
    const newElement = { ...elementData, id: newId };
    const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
        ...slide,
        elements: [...slide.elements, newElement],
    }));
    const updatedPresentation = {
        ...newPresentation,
        selection: { slideId, elementId: newId },
    };
    return updateHistory(state, createCommand(oldPresentation, updatedPresentation));
};
export const removeText = (state, slideId, elementId) => {
    const oldPresentation = state.presentation;
    const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
        ...slide,
        elements: slide.elements.filter(e => e.id !== elementId),
    }));
    const updatedPresentation = {
        ...newPresentation,
        selection: oldPresentation.selection.elementId === elementId
            ? { ...oldPresentation.selection, elementId: null }
            : oldPresentation.selection,
    };
    return updateHistory(state, createCommand(oldPresentation, updatedPresentation));
};
export const removeImage = removeText;
export const moveElement = (state, payload) => {
    const { slideId, elementId, position } = payload;
    const oldPresentation = state.presentation;
    const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
        ...slide,
        elements: slide.elements.map(e => e.id === elementId ? { ...e, position } : e),
    }));
    return updateHistory(state, createCommand(oldPresentation, newPresentation));
};
// Move multiple elements in a single action (one undo entry)
export const moveElements = (state, payload) => {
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
export const resizeElement = (state, payload) => {
    const { slideId, elementId, size } = payload;
    const oldPresentation = state.presentation;
    const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
        ...slide,
        elements: slide.elements.map(e => e.id === elementId ? { ...e, size } : e),
    }));
    return updateHistory(state, createCommand(oldPresentation, newPresentation));
};
export const editText = (state, payload) => {
    const { slideId, elementId, newText } = payload;
    const oldPresentation = state.presentation;
    const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
        ...slide,
        elements: slide.elements.map(e => e.id === elementId && isTextElement(e) ? { ...e, text: newText } : e),
    }));
    return updateHistory(state, createCommand(oldPresentation, newPresentation));
};
export const changeFontSize = (state, payload) => {
    const { slideId, elementId, fontSize } = payload;
    const oldPresentation = state.presentation;
    const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
        ...slide,
        elements: slide.elements.map(e => e.id === elementId && isTextElement(e)
            ? { ...e, style: { ...e.style, fontSize } }
            : e),
    }));
    return updateHistory(state, createCommand(oldPresentation, newPresentation));
};
export const changeFontFamily = (state, payload) => {
    const { slideId, elementId, fontFamily } = payload;
    const oldPresentation = state.presentation;
    const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
        ...slide,
        elements: slide.elements.map(e => e.id === elementId && isTextElement(e)
            ? { ...e, style: { ...e.style, fontFamily } }
            : e),
    }));
    return updateHistory(state, createCommand(oldPresentation, newPresentation));
};
export const changeSlideBackground = (state, slideId, background) => {
    const oldPresentation = state.presentation;
    const newPresentation = updateSlide(oldPresentation, slideId, slide => ({
        ...slide,
        background,
    }));
    return updateHistory(state, createCommand(oldPresentation, newPresentation));
};
export const updateSelection = (state, selection) => {
    const oldPresentation = state.presentation;
    const newPresentation = { ...oldPresentation, selection };
    return updateHistory(state, createCommand(oldPresentation, newPresentation));
};
export const undo = (state) => {
    if (state.historyIndex < 0)
        return state;
    const command = state.history[state.historyIndex];
    const undonePresentation = command.undo();
    return {
        ...state,
        presentation: undonePresentation,
        selection: undonePresentation.selection,
        historyIndex: state.historyIndex - 1,
    };
};
export const redo = (state) => {
    if (state.historyIndex >= state.history.length - 1)
        return state;
    const command = state.history[state.historyIndex + 1];
    const redonePresentation = command.execute();
    return {
        ...state,
        presentation: redonePresentation,
        selection: redonePresentation.selection,
        historyIndex: state.historyIndex + 1,
    };
};
export const createEmptyPresentation = (title = 'Новая презентация') => ({
    id: uuid(),
    title,
    slides: [],
    selection: { slideId: null, elementId: null },
});
export const createInitialState = (p) => ({
    presentation: p ?? createEmptyPresentation(),
    selection: (p ?? createEmptyPresentation()).selection,
    history: [],
    historyIndex: -1,
});
export const savePresentation = (p) => JSON.stringify(p, null, 2);
export const loadPresentation = (json) => JSON.parse(json);
