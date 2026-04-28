import React from 'react';
import styles from './styles.module.css';
import type { TextElement } from '../../types.js';
import useDrag from '../../hooks/useDrag.js';
import useResize from '../../hooks/useResize.js';

type Props = {
  obj: TextElement;
  onClick?: (obj: TextElement, e?: React.MouseEvent) => void;
  onBeforeDrag?: (e: React.PointerEvent, obj: TextElement) => boolean;
  onEdit?: (newText: string) => void;
  onMove?: (pos: { x: number; y: number }) => void;
  onResize?: (
    size: { width: number; height: number },
    deltaPos?: { x: number; y: number }
  ) => void;
  clickable?: boolean;
  style?: React.CSSProperties;
  isSelected?: boolean;
};

export default function TextObject({
  obj,
  onClick,
  onBeforeDrag,
  onEdit,
  onMove,
  onResize,
  clickable = true,
  style = {},
  isSelected = false,
}: Props) {
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState(obj.text);

  React.useEffect(() => {
    setValue(obj.text);
  }, [obj.text]);

  const ref = React.useRef<HTMLDivElement | null>(null);

  const handleClick = (e: React.MouseEvent) => {
    if (!clickable) return;
    e.stopPropagation();
    if (onClick) onClick(obj, e);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (!clickable) return;
    e.stopPropagation();
    console.log('[TextObject] enter edit', { id: obj.id });
    committedRef.current = false;
    setEditing(true);
  };

  const elRef2 = React.useRef<HTMLDivElement | null>(null);
  const committedRef = React.useRef(false);

  const {
    dragging,
    translate,
    handlePointerDown: dragPointerDown,
    handlePointerMove: dragPointerMove,
    handlePointerUp: dragPointerUp,
  } = useDrag({
    elRef: elRef2,
    onMove: onMove ? pos => onMove(pos) : undefined,
    canStart: () => clickable && !editing,
  });

  const {
    previewSize,
    previewPos,
    handleResizePointerDown,
    handlePointerMove: resizePointerMove,
    handlePointerUp: resizePointerUp,
  } = useResize({
    elRef: elRef2,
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

  // Pointer-capture cleanup moved into hooks (useDrag/useResize)

  const handlePointerDown = (e: React.PointerEvent) => {
    if (onBeforeDrag && !onBeforeDrag(e, obj)) return;
    dragPointerDown(e);
  };

  /* resize handler replaced by hook */

  const handlePointerMove = (e: React.PointerEvent) => {
    if (resizePointerMove(e)) return;
    dragPointerMove(e);
  };

  const handlePointerUp = () => {
    if (resizePointerUp()) return;
    dragPointerUp();
  };

  const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const commit = () => {
    if (committedRef.current) return;
    committedRef.current = true;
    const txt = ref.current?.textContent ?? value ?? '';
    let normalized = txt.replace(/\u00A0/g, ' ').trim();

    // If normalized accidentally contains repeated copies of the previous value (browser quirk on Enter), collapse them
    if (obj.text && normalized.includes(obj.text + obj.text)) {
      try {
        const re = new RegExp(`(${escapeRegExp(obj.text)}){2,}`, 'g');
        const collapsed = normalized.replace(re, obj.text);
        if (collapsed !== normalized) {
          console.warn('[TextObject] collapsed duplicated text during commit', {
            id: obj.id,
            before: normalized,
            after: collapsed,
          });
          normalized = collapsed;
        }
      } catch {
        // ignore
      }
    }

    console.log('[TextObject] commit', {
      id: obj.id,
      normalized,
      innerAfter: ref.current?.innerHTML,
    });
    try {
      // ensure DOM matches normalized before blur — set textContent explicitly
      if (ref.current) ref.current.textContent = normalized;
    } catch {
      // ignore
    }
    try {
      // blur first to ensure focus lost and browser default doesn't insert extra content
      (ref.current as HTMLElement | null)?.blur();
    } catch {
      // ignore
    }

    if (onEdit) onEdit(normalized);
    setValue(normalized);
    setEditing(false);
  };

  const cancel = () => {
    setEditing(false);
    setValue(obj.text);
  };

  // Compose transforms: group transform (from style prop) + individual drag translate
  const groupTransform = style?.transform ? `${style.transform} ` : '';
  const wrapperStyle: React.CSSProperties = {
    ...style,
    backgroundColor: obj.color,
    transform: `${groupTransform}translate(${translate.x}px, ${translate.y}px)`,
  };

  React.useEffect(() => {
    if (editing && ref.current) {
      ref.current.textContent = value;

      ref.current.focus();
      const range = document.createRange();
      range.selectNodeContents(ref.current);
      range.collapse(false);
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  }, [editing]);

  if (editing) {
    return (
      <div
        key={`edit-${obj.id}`}
        ref={ref}
        className={`${styles.textarea} ${isSelected ? styles.selected : ''}`}
        contentEditable
        suppressContentEditableWarning
        onInput={() => {
          const current = ref.current?.textContent ?? '';
          console.log('[TextObject] onInput', { id: obj.id, current });
          setValue(current);
        }}
        onBlur={() => {
          console.log('[TextObject] onBlur', {
            id: obj.id,
            inner: ref.current?.innerHTML,
          });
          commit();
        }}
        onKeyDown={e => {
          if (e.key === 'Escape') {
            e.preventDefault();
            cancel();
          }
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          }
        }}
        style={{ ...wrapperStyle, minWidth: 80, minHeight: 24 }}
      />
    );
  }

  return (
    <div
      key={`view-${obj.id}`}
      ref={elRef2}
      className={`${styles.text} ${isSelected ? styles.selected : ''} ${
        dragging ? styles.dragging : ''
      }`}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        ...wrapperStyle,
        touchAction: 'none',
        width: previewSize?.width ?? (style?.width as number | undefined),
        height: previewSize?.height ?? (style?.height as number | undefined),
        left: previewPos?.x ?? (style?.left as number | undefined),
        top: previewPos?.y ?? (style?.top as number | undefined),
      }}
    >
      {obj.text}

      {/* resize handles */}
      {isSelected && !editing && (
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
