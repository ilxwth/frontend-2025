import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import './styles.css';
import SlideView from './components/SlideView/SlideView.js';
import ToolbarButton from './components/ToolbarButton/ToolbarButton.js';
import { logTitleChange, logSlideClick, logObjectClick, } from './utils/format.js';
import { isTextElement } from './types.js';
import { useSelector, useDispatch } from 'react-redux';
import { selectEditor, renamePresentationAction, addSlideAction, removeSlideAction, moveSlideAction, addTextAction, addImageAction, removeTextAction, removeImageAction, updateSelectionAction, changeSlideBackgroundAction, editTextAction, moveElementAction, moveAndResizeAction, resizeElementAction, } from './store.js';
export default function App() {
    const editorState = useSelector(selectEditor);
    const dispatch = useDispatch();
    const [activeIndex, setActiveIndex] = useState(0);
    const [dragTargetIndex, setDragTargetIndex] = useState(null);
    const slides = editorState.presentation.slides;
    const activeSlide = slides[activeIndex];
    const selection = editorState.presentation.selection;
    const normalizeColor = (hex) => {
        if (!hex)
            return '#ffffff';
        const m = hex.trim();
        const match = /^#?([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/.exec(m);
        if (match)
            return '#' + match[1].toLowerCase();
        const short = /^#?([0-9a-fA-F]{3})$/.exec(m);
        if (short) {
            const h = short[1];
            return ('#' +
                h
                    .split('')
                    .map(ch => ch + ch)
                    .join('')
                    .toLowerCase());
        }
        return '#ffffff';
    };
    useEffect(() => {
        setActiveIndex(prev => {
            const count = slides.length;
            if (count === 0)
                return 0;
            if (prev >= count)
                return count - 1;
            return prev;
        });
    }, [slides.length]);
    useEffect(() => {
        if (!activeSlide)
            return;
        if (selection?.slideId !== activeSlide.id) {
            dispatch(updateSelectionAction({ slideId: activeSlide.id, elementId: null }));
        }
    }, [activeIndex, slides.length]);
    useEffect(() => {
        document.title = editorState.presentation.title;
    }, [editorState.presentation.title]);
    const updateTitle = (e) => {
        const newTitle = e.target.value;
        dispatch(renamePresentationAction(newTitle));
        logTitleChange(e.target.value);
    };
    const selectElement = (obj, slideId, e) => {
        if (!slideId)
            return;
        logObjectClick({
            id: obj.id,
            color: obj.color ?? (isTextElement(obj) ? obj.style?.color : undefined) ?? '',
        });
        const isShiftPressed = Boolean(e?.shiftKey);
        if (isShiftPressed) {
            const cur = selection;
            const currentIds = cur?.elementIds ?? (cur?.elementId ? [cur.elementId] : []);
            const newIds = currentIds.includes(obj.id)
                ? currentIds.filter(id => id !== obj.id)
                : [...currentIds, obj.id];
            dispatch(updateSelectionAction({
                slideId,
                elementId: newIds.length === 1 ? newIds[0] : null,
                elementIds: newIds.length > 0 ? newIds : undefined,
            }));
            return;
        }
        dispatch(updateSelectionAction({
            slideId,
            elementId: obj.id,
            elementIds: undefined,
        }));
    };
    const updateTextElement = (elementId, newText, slideId) => {
        if (!slideId)
            return;
        const slide = slides.find(s => s.id === slideId);
        if (!slide)
            return;
        const element = slide.elements.find(e => e.id === elementId);
        if (!element || !isTextElement(element)) {
            dispatch(updateSelectionAction({ slideId, elementId: null }));
            return;
        }
        if (element.text === newText) {
            dispatch(updateSelectionAction({ slideId, elementId: null }));
            return;
        }
        dispatch(editTextAction({ slideId, elementId, newText }));
        dispatch(updateSelectionAction({ slideId, elementId: null }));
    };
    const activateSlide = (_slide, index) => {
        if (typeof index === 'number') {
            setActiveIndex(index);
            logSlideClick(_slide, index);
        }
    };
    const selectSlide = (slide) => {
        dispatch(updateSelectionAction({ slideId: slide.id, elementId: null }));
    };
    const objectMove = (elementId, pos, slideId) => {
        if (!slideId)
            return;
        dispatch(moveElementAction({ slideId, elementId, position: pos }));
    };
    const objectResize = (elementId, size, deltaPos, slideId) => {
        if (!slideId)
            return;
        if (deltaPos && (deltaPos.x !== 0 || deltaPos.y !== 0)) {
            dispatch(moveAndResizeAction({ slideId, elementId, size, deltaPos }));
        }
        else {
            dispatch(resizeElementAction({ slideId, elementId, size }));
        }
    };
    const onSlideDragStart = (e, index) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(index));
    };
    const onSlideDragOver = (e, index) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragTargetIndex(index);
    };
    const onSlideDrop = (e, toIndex) => {
        e.preventDefault();
        const fromIndex = Number(e.dataTransfer.getData('text/plain'));
        setDragTargetIndex(null);
        if (isNaN(fromIndex) || fromIndex === toIndex)
            return;
        dispatch(moveSlideAction({ from: fromIndex, to: toIndex }));
        setActiveIndex(toIndex);
    };
    const [bgPopover, setBgPopover] = useState({
        open: false,
        anchorRect: null,
        slideId: null,
        color: '#ffffff',
        url: '',
    });
    const toolbarActions = [
        {
            label: '◀',
            onClick: () => setActiveIndex(p => Math.max(p - 1, 0)),
            disabled: slides.length === 0,
        },
        {
            label: '▶',
            onClick: () => setActiveIndex(p => Math.min(p + 1, slides.length - 1)),
            disabled: slides.length === 0,
        },
        {
            label: 'Добавить слайд',
            onClick: () => {
                const afterId = activeSlide?.id;
                dispatch(addSlideAction({ afterSlideId: afterId }));
                setActiveIndex(prev => Math.min(prev + 1, slides.length));
            },
        },
        {
            label: 'Удалить слайд',
            onClick: () => {
                if (slides.length <= 1 || !activeSlide)
                    return;
                dispatch(removeSlideAction(activeSlide.id));
                setActiveIndex(prev => Math.min(prev, slides.length - 2));
            },
            disabled: slides.length <= 1,
        },
        {
            label: 'Добавить текст',
            onClick: () => {
                if (!activeSlide)
                    return;
                dispatch(addTextAction({
                    slideId: activeSlide.id,
                    elementData: {
                        type: 'text',
                        text: 'Новый текст',
                        style: { color: '#000000' },
                        position: { x: 60, y: 60 },
                        size: { width: 200, height: 40 },
                    },
                }));
            },
            disabled: slides.length === 0,
        },
        {
            label: 'Добавить изображение',
            onClick: () => {
                if (!activeSlide)
                    return;
                const input = prompt('Введите URL изображения:');
                if (!input?.trim())
                    return;
                const src = /^data:|^https?:\/\//i.test(input.trim())
                    ? input.trim()
                    : `https://${input.trim()}`;
                dispatch(addImageAction({
                    slideId: activeSlide.id,
                    elementData: {
                        type: 'image',
                        src,
                        position: { x: 60, y: 100 },
                        size: { width: 320, height: 200 },
                    },
                }));
            },
            disabled: slides.length === 0,
        },
        {
            label: 'Изменить фон',
            onClick: (e) => {
                if (!activeSlide)
                    return;
                const rect = e.currentTarget.getBoundingClientRect();
                const bg = activeSlide.background;
                setBgPopover({
                    open: true,
                    anchorRect: rect,
                    slideId: activeSlide.id,
                    color: bg.type === 'color' ? normalizeColor(bg.value) : '#ffffff',
                    url: bg.type === 'image' ? bg.value : '',
                });
            },
            disabled: slides.length === 0,
        },
        {
            label: 'Удалить объект',
            onClick: () => {
                if (!selection?.slideId || !selection.elementId)
                    return;
                const slide = slides.find(s => s.id === selection.slideId);
                const el = slide?.elements.find(e => e.id === selection.elementId);
                if (!el)
                    return;
                if (el.type === 'image') {
                    dispatch(removeImageAction({
                        slideId: selection.slideId,
                        elementId: selection.elementId,
                    }));
                }
                else {
                    dispatch(removeTextAction({
                        slideId: selection.slideId,
                        elementId: selection.elementId,
                    }));
                }
            },
            disabled: !selection?.slideId || !selection.elementId,
        },
    ];
    return (_jsxs("div", { className: "app-root", children: [_jsxs("header", { className: "header", children: [_jsx("input", { className: "title-input", value: editorState.presentation.title, onChange: updateTitle, "aria-label": "Presentation title" }), _jsxs("div", { className: "toolbar", children: [toolbarActions.map((btn, i) => (_jsx(ToolbarButton, { label: btn.label, onClick: btn.onClick, disabled: btn.disabled }, i))), bgPopover.open && bgPopover.anchorRect && (_jsxs("div", { className: "bg-popover", style: {
                                    position: 'fixed',
                                    top: bgPopover.anchorRect.bottom + 8,
                                    left: bgPopover.anchorRect.left,
                                    zIndex: 1000,
                                    background: '#fff',
                                    border: '1px solid #e5e7eb',
                                    boxShadow: '0 8px 24px rgba(2,6,23,0.12)',
                                    padding: 12,
                                    borderRadius: 8,
                                    width: 260,
                                }, children: [_jsx("div", { style: {
                                            display: 'flex',
                                            gap: 8,
                                            alignItems: 'center',
                                            marginBottom: 8,
                                        }, children: _jsxs("label", { style: { display: 'flex', gap: 8, alignItems: 'center' }, children: [_jsx("input", { type: "color", value: bgPopover.color, onChange: e => setBgPopover(b => ({
                                                        ...b,
                                                        color: e.target.value,
                                                        url: '',
                                                    })) }), "\u0426\u0432\u0435\u0442"] }) }), _jsx("div", { style: { marginBottom: 8 }, children: _jsx("input", { type: "text", placeholder: "URL \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F", value: bgPopover.url, onChange: e => setBgPopover(b => ({
                                                ...b,
                                                url: e.target.value,
                                                color: '',
                                            })), style: {
                                                width: '100%',
                                                padding: 6,
                                                borderRadius: 6,
                                                border: '1px solid #e5e7eb',
                                            } }) }), _jsxs("div", { style: { display: 'flex', gap: 8, justifyContent: 'flex-end' }, children: [_jsx("button", { className: "btn", onClick: () => {
                                                    if (!bgPopover.slideId)
                                                        return;
                                                    let newBg;
                                                    if (bgPopover.url.trim()) {
                                                        const url = /^https?:\/\//i.test(bgPopover.url.trim())
                                                            ? bgPopover.url.trim()
                                                            : `https://${bgPopover.url.trim()}`;
                                                        newBg = { type: 'image', value: url };
                                                    }
                                                    else if (bgPopover.color) {
                                                        newBg = { type: 'color', value: bgPopover.color };
                                                    }
                                                    else {
                                                        newBg = { type: 'none' };
                                                    }
                                                    dispatch(changeSlideBackgroundAction({
                                                        slideId: bgPopover.slideId,
                                                        background: newBg,
                                                    }));
                                                    setBgPopover({
                                                        open: false,
                                                        anchorRect: null,
                                                        slideId: null,
                                                        color: '#ffffff',
                                                        url: '',
                                                    });
                                                }, children: "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C" }), _jsx("button", { className: "btn", onClick: () => setBgPopover({
                                                    open: false,
                                                    anchorRect: null,
                                                    slideId: null,
                                                    color: '#ffffff',
                                                    url: '',
                                                }), children: "\u041E\u0442\u043C\u0435\u043D\u0430" }), _jsx("button", { className: "btn", onClick: () => {
                                                    if (!bgPopover.slideId)
                                                        return;
                                                    dispatch(changeSlideBackgroundAction({
                                                        slideId: bgPopover.slideId,
                                                        background: { type: 'none' },
                                                    }));
                                                    setBgPopover({
                                                        open: false,
                                                        anchorRect: null,
                                                        slideId: null,
                                                        color: '#ffffff',
                                                        url: '',
                                                    });
                                                }, children: "\u0423\u0431\u0440\u0430\u0442\u044C" })] })] }))] })] }), _jsx("main", { className: "container", children: _jsxs("section", { className: "main-area", children: [_jsx("aside", { className: "sidebar", children: _jsx("div", { className: "thumbnails", children: slides.map((s, i) => (_jsxs("div", { className: `thumbRow ${dragTargetIndex === i ? 'dragover' : ''}`, draggable: true, onDragStart: e => onSlideDragStart(e, i), onDragOver: e => onSlideDragOver(e, i), onDragLeave: () => setDragTargetIndex(null), onDrop: e => onSlideDrop(e, i), children: [_jsx("div", { className: "thumbIndex", children: i + 1 }), _jsx(SlideView, { slide: s, isThumbnail: true, index: i, onSlideClick: activateSlide, onObjectClick: selectElement, onEditText: updateTextElement, onObjectMove: objectMove, onObjectResize: objectResize })] }, s.id))) }) }), _jsx("div", { className: "workspace", children: slides.length === 0 ? (_jsx("div", { className: "empty-workspace", children: "\u041D\u0435\u0442 \u0441\u043B\u0430\u0439\u0434\u043E\u0432" })) : (_jsx(SlideView, { slide: activeSlide, onObjectClick: selectElement, onEditText: updateTextElement, onSlideClick: selectSlide, onObjectMove: objectMove, onObjectResize: objectResize })) })] }) })] }));
}
