import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import styles from './styles.module.css';
import useDrag from '../../hooks/useDrag.js';
import useResize from '../../hooks/useResize.js';
export default function ImageObject({ obj, onClick, onBeforeDrag, onMove, onResize, clickable = true, style = {}, isSelected = false, }) {
    const handleClick = (e) => {
        if (!clickable)
            return;
        e.stopPropagation();
        if (onClick)
            onClick(obj, e);
    };
    const elRef = React.useRef(null);
    const { dragging, translate, handlePointerDown: dragPointerDown, handlePointerMove: dragPointerMove, handlePointerUp: dragPointerUp, } = useDrag({
        elRef,
        onMove: onMove ? pos => onMove(pos) : undefined,
        canStart: () => clickable,
    });
    const groupTransform = style?.transform ? `${style.transform} ` : '';
    const wrapperStyle = {
        ...style,
        backgroundColor: obj.color || '#f3f4f6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        transform: `${groupTransform}translate(${translate.x}px, ${translate.y}px)`,
        touchAction: 'none',
    };
    const [failed, setFailed] = React.useState(false);
    const { previewSize, previewPos, handleResizePointerDown, handlePointerMove: resizePointerMove, handlePointerUp: resizePointerUp, } = useResize({
        elRef,
        onResize: onResize ? (size, delta) => onResize(size, delta) : undefined,
        getStartPos: () => ({
            left: typeof obj.position?.x === 'number'
                ? obj.position.x
                : parseFloat(style?.left ?? '0'),
            top: typeof obj.position?.y === 'number'
                ? obj.position.y
                : parseFloat(style?.top ?? '0'),
        }),
        minSize: 20,
    });
    const appliedStyle = {
        ...wrapperStyle,
        width: previewSize?.width ? `${previewSize.width}px` : style?.width,
        height: previewSize?.height ? `${previewSize.height}px` : style?.height,
        left: previewPos?.x !== undefined ? `${previewPos.x}px` : style?.left,
        top: previewPos?.y !== undefined ? `${previewPos.y}px` : style?.top,
    };
    const handlePointerDown = (e) => {
        if (onBeforeDrag && !onBeforeDrag(e, obj))
            return;
        dragPointerDown(e);
    };
    const handlePointerMove = (e) => {
        if (resizePointerMove(e))
            return;
        dragPointerMove(e);
    };
    const handlePointerUp = () => {
        if (resizePointerUp())
            return;
        dragPointerUp();
    };
    return (_jsxs("div", { ref: elRef, className: `${styles.image} ${isSelected ? styles.selected : ''} ${dragging ? styles.dragging : ''}`, onClick: handleClick, onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, onPointerCancel: handlePointerUp, style: appliedStyle, children: [!failed ? (_jsx("img", { src: obj.src, alt: "slide-img", onLoad: () => setFailed(false), onError: e => {
                    try {
                        console.warn('[ImageObject] load error', obj.id, obj.src, e);
                    }
                    catch {
                        // ignore
                    }
                    setFailed(true);
                }, style: { width: '100%', height: '100%', objectFit: 'cover' }, draggable: false })) : (_jsx("div", { style: {
                    color: '#fff',
                    background: '#9ca3af',
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }, children: "\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E" })), isSelected && (_jsxs(_Fragment, { children: [_jsx("div", { className: `${styles.resizeHandle} ${styles.tl}`, onPointerDown: e => handleResizePointerDown(e, 'tl') }), _jsx("div", { className: `${styles.resizeHandle} ${styles.tr}`, onPointerDown: e => handleResizePointerDown(e, 'tr') }), _jsx("div", { className: `${styles.resizeHandle} ${styles.bl}`, onPointerDown: e => handleResizePointerDown(e, 'bl') }), _jsx("div", { className: `${styles.resizeHandle} ${styles.br}`, onPointerDown: e => handleResizePointerDown(e, 'br') }), _jsx("div", { className: `${styles.resizeHandle} ${styles.t}`, onPointerDown: e => handleResizePointerDown(e, 't') }), _jsx("div", { className: `${styles.resizeHandle} ${styles.b}`, onPointerDown: e => handleResizePointerDown(e, 'b') }), _jsx("div", { className: `${styles.resizeHandle} ${styles.l}`, onPointerDown: e => handleResizePointerDown(e, 'l') }), _jsx("div", { className: `${styles.resizeHandle} ${styles.r}`, onPointerDown: e => handleResizePointerDown(e, 'r') })] }))] }));
}
