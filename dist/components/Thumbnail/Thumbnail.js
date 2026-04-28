import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { isImageElement } from '../../types.js';
import useThumbnailScale from '../../hooks/useThumbnailScale.js';
import styles from './styles.module.css';
function elementKey(e) {
    return `${e.id}:${e.type}:${e.position?.x ?? 0},${e.position?.y ?? 0}:${e.size?.width ?? 0}x${e.size?.height ?? 0}:${e.type === 'text' ? e.text : e.src}`;
}
function areSlidesEqual(a, b) {
    if (a.id !== b.id)
        return false;
    if (a.elements.length !== b.elements.length)
        return false;
    for (let i = 0; i < a.elements.length; i++) {
        if (elementKey(a.elements[i]) !== elementKey(b.elements[i]))
            return false;
    }
    if (a.background.type !== b.background.type)
        return false;
    if (a.background.type === 'color' &&
        b.background.type === 'color' &&
        a.background.value !== b.background.value)
        return false;
    if (a.background.type === 'image' &&
        b.background.type === 'image' &&
        a.background.value !== b.background.value)
        return false;
    return true;
}
const DEFAULT_SLIDE_W = 1000;
const DEFAULT_SLIDE_H = 600;
function ThumbnailView({ slide, scale = 0.2, selected = false }) {
    const finalScale = useThumbnailScale(scale);
    const w = Math.round(DEFAULT_SLIDE_W * finalScale);
    const h = Math.round(DEFAULT_SLIDE_H * finalScale);
    return (_jsx("div", { className: `${styles.thumbSlide} ${selected ? styles.thumbSelectedBorder : ''}`, style: { width: `${w}px`, height: `${h}px` }, children: _jsxs("div", { className: styles.thumbInner, style: {
                transform: `scale(${finalScale})`,
                transformOrigin: 'top left',
                width: `${DEFAULT_SLIDE_W}px`,
                height: `${DEFAULT_SLIDE_H}px`,
            }, children: [_jsx("div", { className: styles.thumbBackground, style: {
                        width: `${DEFAULT_SLIDE_W}px`,
                        height: `${DEFAULT_SLIDE_H}px`,
                        backgroundColor: slide.background.type === 'color'
                            ? slide.background.value
                            : undefined,
                        backgroundImage: slide.background.type === 'image'
                            ? `url(${slide.background.value})`
                            : undefined,
                        backgroundSize: slide.background.type === 'image' ? 'cover' : undefined,
                        backgroundPosition: slide.background.type === 'image' ? 'center' : undefined,
                        position: 'absolute',
                        left: 0,
                        top: 0,
                    } }), slide.elements.map(el => {
                    const pos = el.position || { x: 0, y: 0 };
                    const sz = el.size || { width: 40, height: 24 };
                    const baseStyle = {
                        position: 'absolute',
                        left: `${pos.x}px`,
                        top: `${pos.y}px`,
                        width: `${sz.width}px`,
                        height: `${sz.height}px`,
                        overflow: 'hidden',
                        boxSizing: 'border-box',
                        borderRadius: 6,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    };
                    if (isImageElement(el)) {
                        const img = el;
                        return (_jsx("div", { style: { ...baseStyle }, className: styles.thumbElementImage, children: _jsx("img", { src: img.src, alt: "thumb", style: {
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    display: 'block',
                                } }) }, el.id));
                    }
                    const t = el;
                    return (_jsx("div", { style: {
                            ...baseStyle,
                            backgroundColor: t.color ?? 'transparent',
                            color: t.style?.color ?? 'black',
                            fontSize: t.style?.fontSize ?? undefined,
                        }, children: _jsx("span", { style: { fontSize: t.style?.fontSize ?? 12 }, children: t.text }) }, el.id));
                })] }) }));
}
const MemoizedThumbnail = React.memo(ThumbnailView, (prev, next) => areSlidesEqual(prev.slide, next.slide) &&
    prev.scale === next.scale &&
    prev.selected === next.selected);
export default MemoizedThumbnail;
