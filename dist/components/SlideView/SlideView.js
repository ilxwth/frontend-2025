import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import ImageObject from '../ImageObject/ImageObject.js';
import TextObject from '../TextObject/TextObject.js';
import Thumbnail from '../Thumbnail/Thumbnail.js';
import { isImageElement } from '../../types.js';
import { useIsSlideSelected, useSelection } from '../../hooks/useSelection.js';
import useThumbnailScale from '../../hooks/useThumbnailScale.js';
import { useSelector, useDispatch } from 'react-redux';
import { selectEditor, moveElementsAction } from '../../store.js';
import styles from './styles.module.css';
export default function SlideView({ slide, isThumbnail = false, index = 0, onSlideClick, onObjectClick, onEditText, onObjectMove, onObjectResize, }) {
    const dispatch = useDispatch();
    const editor = useSelector(selectEditor);
    const handleSlideClick = () => {
        if (isThumbnail && onSlideClick)
            onSlideClick(slide, index);
    };
    const selection = useSelection(editor);
    const isThisSlideSelected = useIsSlideSelected(editor, slide.id) && isThumbnail;
    const thumbScale = useThumbnailScale();
    const [groupDragging, setGroupDragging] = React.useState(false);
    const [groupTranslate, setGroupTranslate] = React.useState({ x: 0, y: 0 });
    const groupRef = React.useRef(null);
    const startGroupDrag = (e, ids) => {
        e.stopPropagation();
        e.preventDefault();
        const startX = e.clientX;
        const startY = e.clientY;
        const originals = ids.map(id => {
            const el = slide.elements.find(x => x.id === id);
            return { id, pos: el?.position ?? { x: 0, y: 0 } };
        });
        groupRef.current = { startX, startY, originals };
        setGroupDragging(true);
        setGroupTranslate({ x: 0, y: 0 });
        const onMove = (ev) => {
            const dx = ev.clientX - startX;
            const dy = ev.clientY - startY;
            setGroupTranslate({ x: dx, y: dy });
        };
        const onUp = (ev) => {
            const dx = ev.clientX - startX;
            const dy = ev.clientY - startY;
            const moves = originals.map(o => ({
                elementId: o.id,
                position: {
                    x: Math.max(0, Math.round(o.pos.x + dx)),
                    y: Math.max(0, Math.round(o.pos.y + dy)),
                },
            }));
            dispatch(moveElementsAction({ slideId: slide.id, moves }));
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
    };
    const selectedIds = selection?.slideId === slide.id
        ? (selection.elementIds ??
            (selection.elementId ? [selection.elementId] : []))
        : [];
    if (isThumbnail) {
        return (_jsx("div", { className: `${styles.slide} ${styles.thumb} ${isThisSlideSelected ? styles.thumbSelected : ''}`, onClick: handleSlideClick, children: _jsx("div", { className: styles.thumbPreview, children: _jsx(Thumbnail, { slide: slide, scale: thumbScale, selected: isThisSlideSelected }) }) }));
    }
    return (_jsx("div", { className: styles.slide, onClick: () => {
            if (onSlideClick)
                onSlideClick(slide, index);
        }, style: {
            backgroundColor: slide.background.type === 'color'
                ? slide.background.value
                : undefined,
            backgroundImage: slide.background.type === 'image'
                ? `url(${slide.background.value})`
                : undefined,
            backgroundSize: slide.background.type === 'image' ? 'cover' : undefined,
            backgroundPosition: slide.background.type === 'image' ? 'center' : undefined,
            backgroundRepeat: slide.background.type === 'image' ? 'no-repeat' : undefined,
        }, children: slide.elements.map((el) => {
            const pos = el.position || { x: undefined, y: undefined };
            const sz = el.size || { width: undefined, height: undefined };
            const objStyle = {
                position: 'absolute',
                left: pos.x !== undefined ? `${pos.x}px` : undefined,
                top: pos.y !== undefined ? `${pos.y}px` : undefined,
                width: sz.width ? `${sz.width}px` : undefined,
                height: sz.height ? `${sz.height}px` : undefined,
            };
            const isSelected = selectedIds.includes(el.id);
            if (groupDragging && isSelected) {
                objStyle.transform = `translate(${groupTranslate.x}px, ${groupTranslate.y}px)`;
            }
            if (isImageElement(el)) {
                return (_jsx(ImageObject, { obj: el, style: objStyle, onClick: (objArg, ev) => onObjectClick && onObjectClick(objArg, slide.id, ev), onBeforeDrag: ev => {
                        if (selectedIds.length > 1 && selectedIds.includes(el.id)) {
                            startGroupDrag(ev, selectedIds);
                            return false;
                        }
                        return true;
                    }, isSelected: isSelected, onMove: pos => onObjectMove && onObjectMove(el.id, pos, slide.id), onResize: (size, delta) => onObjectResize && onObjectResize(el.id, size, delta, slide.id) }, el.id));
            }
            return (_jsx(TextObject, { obj: el, style: objStyle, onClick: (objArg, ev) => onObjectClick && onObjectClick(objArg, slide.id, ev), onBeforeDrag: ev => {
                    if (selectedIds.length > 1 && selectedIds.includes(el.id)) {
                        startGroupDrag(ev, selectedIds);
                        return false;
                    }
                    return true;
                }, isSelected: isSelected, onEdit: (newText) => onEditText && onEditText(el.id, newText, slide.id), onMove: pos => onObjectMove && onObjectMove(el.id, pos, slide.id), onResize: (size, delta) => onObjectResize && onObjectResize(el.id, size, delta, slide.id) }, el.id));
        }) }));
}
