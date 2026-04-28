import React from 'react';

type Pos = { x: number; y: number };

type UseDragArgs = {
  elRef: React.RefObject<HTMLElement | null>;
  onMove?: (pos: Pos) => void;
  canStart?: () => boolean;
};

export default function useDrag({
  elRef,
  onMove,
  canStart = () => true,
}: UseDragArgs) {
  const startRef = React.useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    pid: number;
  } | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [translate, setTranslate] = React.useState<Pos>({ x: 0, y: 0 });

  React.useEffect(() => {
    return () => {
      try {
        const pid = startRef.current?.pid;
        if (pid && elRef.current) elRef.current.releasePointerCapture(pid);
      } catch {
        // ignore
      }
    };
  }, [elRef]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!canStart()) return;
    e.stopPropagation();
    e.preventDefault();
    const pid = e.pointerId;

    const startLeft = (elRef.current?.offsetLeft ?? 0) as number;
    const startTop = (elRef.current?.offsetTop ?? 0) as number;

    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      left: startLeft,
      top: startTop,
      pid,
    };

    setDragging(true);
    try {
      elRef.current?.setPointerCapture(pid);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return false;
    const s = startRef.current;
    if (!s) return false;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    setTranslate({ x: dx, y: dy });
    return true;
  };

  const handlePointerUp = () => {
    if (!dragging) return false;
    const parent = elRef.current?.offsetParent as HTMLElement | null;
    const parentRect = parent?.getBoundingClientRect();
    const elRect = elRef.current?.getBoundingClientRect();

    const desiredLeft = (elRect?.left ?? 0) - (parentRect?.left ?? 0);
    const desiredTop = (elRect?.top ?? 0) - (parentRect?.top ?? 0);

    const maxX = Math.max(
      0,
      (parentRect?.width ?? Infinity) - (elRect?.width ?? 0)
    );
    const maxY = Math.max(
      0,
      (parentRect?.height ?? Infinity) - (elRect?.height ?? 0)
    );

    const newX = Math.round(Math.max(0, Math.min(desiredLeft, maxX)));
    const newY = Math.round(Math.max(0, Math.min(desiredTop, maxY)));

    setDragging(false);
    setTranslate({ x: 0, y: 0 });
    try {
      const pid = startRef.current?.pid;
      if (pid && elRef.current) elRef.current.releasePointerCapture(pid);
    } catch {
      // ignore
    }

    startRef.current = null;

    if (typeof onMove === 'function') {
      onMove({ x: newX, y: newY });
    }

    return true;
  };

  return {
    dragging,
    translate,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  } as const;
}
