import React from 'react';
import styles from './styles.module.css';
import type { ImageElement } from '../../types.js';
import useDrag from '../../hooks/useDrag.js';
import useResize from '../../hooks/useResize.js';

type Props = {
  obj: ImageElement;
  onClick?: (obj: ImageElement, e?: React.MouseEvent) => void;
  onBeforeDrag?: (e: React.PointerEvent, obj: ImageElement) => boolean;
  onMove?: (pos: { x: number; y: number }) => void;
  onResize?: (
    size: { width: number; height: number },
    deltaPos?: { x: number; y: number }
  ) => void;
  clickable?: boolean;
  style?: React.CSSProperties;
  isSelected?: boolean;
};

export default function ImageObject({
  obj,
  onClick,
  onBeforeDrag,
  onMove,
  onResize,
  clickable = true,
  style = {},
  isSelected = false,
}: Props) {
  const handleClick = (e: React.MouseEvent) => {
    if (!clickable) return;
    e.stopPropagation();
    if (onClick) onClick(obj, e);
  };

  const elRef = React.useRef<HTMLDivElement | null>(null);

  const {
    dragging,
    translate,
    handlePointerDown: dragPointerDown,
    handlePointerMove: dragPointerMove,
    handlePointerUp: dragPointerUp,
  } = useDrag({
    elRef,
    onMove: onMove ? pos => onMove(pos) : undefined,
    canStart: () => clickable,
  });

  const groupTransform = style?.transform ? `${style.transform} ` : '';
  const wrapperStyle: React.CSSProperties = {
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

  const {
    previewSize,
    previewPos,
    handleResizePointerDown,
    handlePointerMove: resizePointerMove,
    handlePointerUp: resizePointerUp,
  } = useResize({
    elRef,
    onResize: onResize ? (size, delta) => onResize(size, delta) : undefined,
    getStartPos: () => ({
      left:
        typeof obj.position?.x === 'number'
          ? obj.position.x
          : parseFloat((style?.left as string) ?? '0'),
      top:
        typeof obj.position?.y === 'number'
          ? obj.position.y
          : parseFloat((style?.top as string) ?? '0'),
    }),
    minSize: 20,
  });

  const appliedStyle: React.CSSProperties = {
    ...wrapperStyle,
    width: previewSize?.width ? `${previewSize.width}px` : style?.width,
    height: previewSize?.height ? `${previewSize.height}px` : style?.height,
    left: previewPos?.x !== undefined ? `${previewPos.x}px` : style?.left,
    top: previewPos?.y !== undefined ? `${previewPos.y}px` : style?.top,
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (onBeforeDrag && !onBeforeDrag(e, obj)) return;
    dragPointerDown(e);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (resizePointerMove(e)) return;
    dragPointerMove(e);
  };

  const handlePointerUp = () => {
    if (resizePointerUp()) return;
    dragPointerUp();
  };

  return (
    <div
      ref={elRef}
      className={`${styles.image} ${isSelected ? styles.selected : ''} ${
        dragging ? styles.dragging : ''
      }`}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={appliedStyle}
    >
      {!failed ? (
        <img
          src={obj.src}
          alt="slide-img"
          onLoad={() => setFailed(false)}
          onError={e => {
            try {
              console.warn('[ImageObject] load error', obj.id, obj.src, e);
            } catch {
              // ignore
            }
            setFailed(true);
          }}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          draggable={false}
        />
      ) : (
        <div
          style={{
            color: '#fff',
            background: '#9ca3af',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          Изображение недоступно
        </div>
      )}

      {isSelected && (
        <>
          <div
            className={`${styles.resizeHandle} ${styles.tl}`}
            onPointerDown={e => handleResizePointerDown(e, 'tl')}
          />

          <div
            className={`${styles.resizeHandle} ${styles.tr}`}
            onPointerDown={e => handleResizePointerDown(e, 'tr')}
          />

          <div
            className={`${styles.resizeHandle} ${styles.bl}`}
            onPointerDown={e => handleResizePointerDown(e, 'bl')}
          />

          <div
            className={`${styles.resizeHandle} ${styles.br}`}
            onPointerDown={e => handleResizePointerDown(e, 'br')}
          />

          <div
            className={`${styles.resizeHandle} ${styles.t}`}
            onPointerDown={e => handleResizePointerDown(e, 't')}
          />

          <div
            className={`${styles.resizeHandle} ${styles.b}`}
            onPointerDown={e => handleResizePointerDown(e, 'b')}
          />

          <div
            className={`${styles.resizeHandle} ${styles.l}`}
            onPointerDown={e => handleResizePointerDown(e, 'l')}
          />

          <div
            className={`${styles.resizeHandle} ${styles.r}`}
            onPointerDown={e => handleResizePointerDown(e, 'r')}
          />
        </>
      )}
    </div>
  );
}
