import React from 'react';
export default function useResize({ elRef, onResize, getStartPos = () => ({ left: 0, top: 0 }), minSize = 20, }) {
    const resizeRef = React.useRef(null);
    const [resizing, setResizing] = React.useState(false);
    const [previewSize, setPreviewSize] = React.useState(null);
    const [previewPos, setPreviewPos] = React.useState(null);
    const pidRef = React.useRef(null);
    React.useEffect(() => {
        return () => {
            try {
                const pid = pidRef.current;
                if (pid && elRef.current)
                    elRef.current.releasePointerCapture(pid);
            }
            catch {
                // ignore
            }
        };
    }, [elRef]);
    const handleResizePointerDown = (e, handle) => {
        e.stopPropagation();
        e.preventDefault();
        const rect = elRef.current?.getBoundingClientRect();
        const startPos = getStartPos();
        resizeRef.current = {
            handle,
            startX: e.clientX,
            startY: e.clientY,
            startW: rect?.width ?? 0,
            startH: rect?.height ?? 0,
            startL: startPos.left,
            startT: startPos.top,
        };
        setResizing(true);
        try {
            pidRef.current = e.pointerId;
            elRef.current?.setPointerCapture(e.pointerId);
        }
        catch {
            // ignore
        }
    };
    const handlePointerMove = (e) => {
        if (!resizing)
            return false;
        const start = resizeRef.current;
        if (!start)
            return false;
        const dx = e.clientX - start.startX;
        const dy = e.clientY - start.startY;
        let newW = start.startW;
        let newH = start.startH;
        let newL = start.startL;
        let newT = start.startT;
        switch (start.handle) {
            case 'br': {
                const limitedDx = Math.max(dx, minSize - start.startW);
                const limitedDy = Math.max(dy, minSize - start.startH);
                newW = Math.round(start.startW + limitedDx);
                newH = Math.round(start.startH + limitedDy);
                break;
            }
            case 'bl': {
                const limitedDx = Math.min(dx, start.startW - minSize);
                const limitedDy = Math.max(dy, minSize - start.startH);
                newW = Math.round(start.startW - limitedDx);
                newH = Math.round(start.startH + limitedDy);
                newL = Math.round(start.startL + limitedDx);
                break;
            }
            case 'tr': {
                const limitedDx = Math.max(dx, minSize - start.startW);
                const limitedDy = Math.min(dy, start.startH - minSize);
                newW = Math.round(start.startW + limitedDx);
                newH = Math.round(start.startH - limitedDy);
                newT = Math.round(start.startT + limitedDy);
                break;
            }
            case 'tl': {
                const limitedDx = Math.min(dx, start.startW - minSize);
                const limitedDy = Math.min(dy, start.startH - minSize);
                newW = Math.round(start.startW - limitedDx);
                newH = Math.round(start.startH - limitedDy);
                newL = Math.round(start.startL + limitedDx);
                newT = Math.round(start.startT + limitedDy);
                break;
            }
            case 'r': {
                const limitedDx = Math.max(dx, minSize - start.startW);
                newW = Math.round(start.startW + limitedDx);
                break;
            }
            case 'l': {
                const limitedDx = Math.min(dx, start.startW - minSize);
                newW = Math.round(start.startW - limitedDx);
                newL = Math.round(start.startL + limitedDx);
                break;
            }
            case 'b': {
                const limitedDy = Math.max(dy, minSize - start.startH);
                newH = Math.round(start.startH + limitedDy);
                break;
            }
            case 't': {
                const limitedDy = Math.min(dy, start.startH - minSize);
                newH = Math.round(start.startH - limitedDy);
                newT = Math.round(start.startT + limitedDy);
                break;
            }
        }
        setPreviewSize({ width: newW, height: newH });
        setPreviewPos({ x: newL, y: newT });
        return true;
    };
    const handlePointerUp = () => {
        if (!resizing)
            return false;
        const start = resizeRef.current;
        const finalW = previewSize?.width ?? start.startW;
        const finalH = previewSize?.height ?? start.startH;
        const finalPos = previewPos ?? { x: start.startL, y: start.startT };
        setResizing(false);
        setPreviewSize(null);
        setPreviewPos(null);
        resizeRef.current = null;
        try {
            const pid = pidRef.current;
            if (pid && elRef.current)
                elRef.current.releasePointerCapture(pid);
        }
        catch {
            // ignore
        }
        pidRef.current = null;
        if (typeof onResize === 'function') {
            const delta = {
                x: Math.round((finalPos.x ?? start.startL) - start.startL),
                y: Math.round((finalPos.y ?? start.startT) - start.startT),
            };
            onResize({ width: Math.round(finalW), height: Math.round(finalH) }, delta.x || delta.y ? delta : undefined);
        }
        return true;
    };
    return {
        resizing,
        previewSize,
        previewPos,
        handleResizePointerDown,
        handlePointerMove,
        handlePointerUp,
    };
}
