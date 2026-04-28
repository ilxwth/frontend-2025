import { v4 as uuid } from 'uuid';
import { createEmptyPresentation, createInitialState, renamePresentation, addSlide, removeSlide, moveSlide, addText, addImage, removeText, removeImage, moveElement, resizeElement, editText, changeFontSize, changeFontFamily, changeSlideBackground, updateSelection, undo, redo, } from './types.js';
const minimalPresentation = createEmptyPresentation('Минимальная');
const maximalPresentation = {
    id: uuid(),
    title: 'Максимальная презентация',
    slides: [
        {
            id: 'slide-1',
            background: { type: 'color', value: '#ff6b6b' },
            elements: [
                {
                    id: 'text-1',
                    type: 'text',
                    text: 'Заголовок',
                    position: { x: 50, y: 30 },
                    size: { width: 400, height: 100 },
                    style: { fontFamily: 'Arial', fontSize: 48, color: '#ffffff' },
                },
                {
                    id: 'image-1',
                    type: 'image',
                    src: 'https://example.com/photo.jpg',
                    position: { x: 100, y: 200 },
                    size: { width: 300, height: 200 },
                },
            ],
        },
        {
            id: 'slide-2',
            background: { type: 'image', value: 'https://example.com/bg.jpg' },
            elements: [
                {
                    id: 'text-2',
                    type: 'text',
                    text: 'Второй слайд',
                    position: { x: 20, y: 20 },
                    size: { width: 500, height: 80 },
                    style: { fontFamily: 'Georgia', fontSize: 36, color: '#333333' },
                },
                {
                    id: 'image-2',
                    type: 'image',
                    src: 'https://example.com/another.jpg',
                    position: { x: 300, y: 100 },
                    size: { width: 250, height: 250 },
                },
            ],
        },
    ],
    selection: { slideId: 'slide-1', elementId: 'text-1' },
};
const log = (title, state) => {
    console.log(`\n=== ${title} ===`);
    console.log('Title:', state.presentation.title);
    console.log('Slides:', state.presentation.slides.length);
    console.log('Selection:', state.presentation.selection);
    console.log('History:', state.historyIndex, '/', state.history.length - 1);
};
console.log('МИНИМАЛЬНЫЕ ДАННЫЕ');
let stateMin = createInitialState(minimalPresentation);
stateMin = renamePresentation(stateMin, 'Тестовая');
stateMin = addSlide(stateMin);
const slideIdMin = stateMin.presentation.slides[0]?.id;
if (slideIdMin) {
    stateMin = addText(stateMin, slideIdMin, {
        type: 'text',
        text: 'Привет',
        position: { x: 10, y: 10 },
        size: { width: 200, height: 50 },
        style: {},
    });
}
const elementIdMin = stateMin.presentation.selection.elementId;
if (slideIdMin && elementIdMin) {
    stateMin = editText(stateMin, {
        slideId: slideIdMin,
        elementId: elementIdMin,
        newText: 'Привет, мир!',
    });
    stateMin = changeFontSize(stateMin, {
        slideId: slideIdMin,
        elementId: elementIdMin,
        fontSize: 32,
    });
}
if (slideIdMin) {
    stateMin = changeSlideBackground(stateMin, slideIdMin, {
        type: 'color',
        value: '#4ecdc4',
    });
    stateMin = removeSlide(stateMin, slideIdMin);
}
log('Минимальные: после всех операций', stateMin);
stateMin = undo(stateMin);
log('Минимальные: после UNDO', stateMin);
stateMin = redo(stateMin);
log('Минимальные: после REDO', stateMin);
console.log('\nМАКСИМАЛЬНЫЕ ДАННЫЕ');
let stateMax = createInitialState(maximalPresentation);
stateMax = renamePresentation(stateMax, 'Обновлённая');
stateMax = addSlide(stateMax);
const lastSlideId = stateMax.presentation.slides[stateMax.presentation.slides.length - 1]?.id;
if (lastSlideId) {
    stateMax = addImage(stateMax, lastSlideId, {
        type: 'image',
        src: 'https://example.com/new.png',
        position: { x: 50, y: 50 },
        size: { width: 400, height: 300 },
    });
}
stateMax = moveElement(stateMax, {
    slideId: 'slide-1',
    elementId: 'text-1',
    position: { x: 200, y: 200 },
});
stateMax = resizeElement(stateMax, {
    slideId: 'slide-1',
    elementId: 'image-1',
    size: {
        width: 500,
        height: 350,
    },
});
stateMax = changeFontFamily(stateMax, {
    slideId: 'slide-2',
    elementId: 'text-2',
    fontFamily: 'Courier New',
});
stateMax = changeFontSize(stateMax, {
    slideId: 'slide-2',
    elementId: 'text-2',
    fontSize: 40,
});
stateMax = removeText(stateMax, 'slide-1', 'text-1');
stateMax = removeImage(stateMax, 'slide-2', 'image-2');
stateMax = moveSlide(stateMax, 0, 1);
stateMax = updateSelection(stateMax, { slideId: 'slide-2', elementId: null });
log('Максимальные: после всех операций', stateMax);
stateMax = undo(stateMax);
log('Максимальные: UNDO (updateSelection)', stateMax);
stateMax = undo(stateMax);
log('Максимальные: UNDO (moveSlide)', stateMax);
stateMax = undo(stateMax);
log('Максимальные: UNDO (removeImage)', stateMax);
stateMax = redo(stateMax);
stateMax = redo(stateMax);
stateMax = redo(stateMax);
log('Максимальные: после 3 REDO', stateMax);
