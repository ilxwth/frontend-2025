import React, { useState, useEffect } from 'react';
import './styles.css';
import SlideView from './components/SlideView/SlideView.js';
import ToolbarButton from './components/ToolbarButton/ToolbarButton.js';
import type { Slide, Element, SlideBackground } from './types.js';
import {
  logTitleChange,
  logSlideClick,
  logObjectClick,
} from './utils/format.js';
import { isTextElement } from './types.js';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectEditor,
  renamePresentationAction,
  addSlideAction,
  removeSlideAction,
  moveSlideAction,
  addTextAction,
  addImageAction,
  removeTextAction,
  removeImageAction,
  updateSelectionAction,
  changeSlideBackgroundAction,
  editTextAction,
  moveElementAction,
  moveAndResizeAction,
  resizeElementAction,
} from './store.js';
import type { AppDispatch } from './store.js';

export default function App() {
  const editorState = useSelector(selectEditor);
  const dispatch = useDispatch<AppDispatch>();
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [dragTargetIndex, setDragTargetIndex] = useState<number | null>(null);

  const slides = editorState.presentation.slides;
  const activeSlide = slides[activeIndex];
  const selection = editorState.presentation.selection;

  const normalizeColor = (hex?: string): string => {
    if (!hex) return '#ffffff';
    const m = hex.trim();
    const match = /^#?([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/.exec(m);
    if (match) return '#' + match[1].toLowerCase();
    const short = /^#?([0-9a-fA-F]{3})$/.exec(m);
    if (short) {
      const h = short[1];
      return (
        '#' +
        h
          .split('')
          .map(ch => ch + ch)
          .join('')
          .toLowerCase()
      );
    }
    return '#ffffff';
  };

  useEffect(() => {
    setActiveIndex(prev => {
      const count = slides.length;
      if (count === 0) return 0;
      if (prev >= count) return count - 1;
      return prev;
    });
  }, [slides.length]);

  useEffect(() => {
    if (!activeSlide) return;
    if (selection?.slideId !== activeSlide.id) {
      dispatch(
        updateSelectionAction({ slideId: activeSlide.id, elementId: null })
      );
    }
  }, [activeIndex, slides.length]);

  useEffect(() => {
    document.title = editorState.presentation.title;
  }, [editorState.presentation.title]);

  const updateTitle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    dispatch(renamePresentationAction(newTitle));
    logTitleChange(e.target.value);
  };

  const selectElement = (
    obj: Element,
    slideId?: string,
    e?: React.MouseEvent
  ) => {
    if (!slideId) return;
    logObjectClick({
      id: obj.id,
      color:
        obj.color ?? (isTextElement(obj) ? obj.style?.color : undefined) ?? '',
    });

    const isShiftPressed = Boolean(e?.shiftKey);

    if (isShiftPressed) {
      const cur = selection;
      const currentIds =
        cur?.elementIds ?? (cur?.elementId ? [cur!.elementId] : []);

      const newIds = currentIds.includes(obj.id)
        ? currentIds.filter(id => id !== obj.id)
        : [...currentIds, obj.id];

      dispatch(
        updateSelectionAction({
          slideId,
          elementId: newIds.length === 1 ? newIds[0] : null,
          elementIds: newIds.length > 0 ? newIds : undefined,
        })
      );

      return;
    }

    dispatch(
      updateSelectionAction({
        slideId,
        elementId: obj.id,
        elementIds: undefined,
      })
    );
  };

  const updateTextElement = (
    elementId: string,
    newText: string,
    slideId?: string
  ) => {
    if (!slideId) return;

    const slide = slides.find(s => s.id === slideId);
    if (!slide) return;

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

  const activateSlide = (_slide: Slide, index?: number) => {
    if (typeof index === 'number') {
      setActiveIndex(index);
      logSlideClick(_slide, index);
    }
  };

  const selectSlide = (slide: Slide) => {
    dispatch(updateSelectionAction({ slideId: slide.id, elementId: null }));
  };

  const objectMove = (
    elementId: string,
    pos: { x: number; y: number },
    slideId?: string
  ) => {
    if (!slideId) return;
    dispatch(moveElementAction({ slideId, elementId, position: pos }));
  };

  const objectResize = (
    elementId: string,
    size: { width: number; height: number },
    deltaPos?: { x: number; y: number },
    slideId?: string
  ) => {
    if (!slideId) return;
    if (deltaPos && (deltaPos.x !== 0 || deltaPos.y !== 0)) {
      dispatch(moveAndResizeAction({ slideId, elementId, size, deltaPos }));
    } else {
      dispatch(resizeElementAction({ slideId, elementId, size }));
    }
  };

  const onSlideDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const onSlideDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragTargetIndex(index);
  };

  const onSlideDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    const fromIndex = Number(e.dataTransfer.getData('text/plain'));
    setDragTargetIndex(null);
    if (isNaN(fromIndex) || fromIndex === toIndex) return;

    dispatch(moveSlideAction({ from: fromIndex, to: toIndex }));
    setActiveIndex(toIndex);
  };

  const [bgPopover, setBgPopover] = useState<{
    open: boolean;
    anchorRect?: DOMRect | null;
    slideId?: string | null;
    color: string;
    url: string;
  }>({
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
        if (slides.length <= 1 || !activeSlide) return;
        dispatch(removeSlideAction(activeSlide.id));
        setActiveIndex(prev => Math.min(prev, slides.length - 2));
      },
      disabled: slides.length <= 1,
    },
    {
      label: 'Добавить текст',
      onClick: () => {
        if (!activeSlide) return;
        dispatch(
          addTextAction({
            slideId: activeSlide.id,
            elementData: {
              type: 'text',
              text: 'Новый текст',
              style: { color: '#000000' },
              position: { x: 60, y: 60 },
              size: { width: 200, height: 40 },
            },
          })
        );
      },
      disabled: slides.length === 0,
    },
    {
      label: 'Добавить изображение',
      onClick: () => {
        if (!activeSlide) return;
        const input = prompt('Введите URL изображения:');
        if (!input?.trim()) return;
        const src = /^data:|^https?:\/\//i.test(input.trim())
          ? input.trim()
          : `https://${input.trim()}`;
        dispatch(
          addImageAction({
            slideId: activeSlide.id,
            elementData: {
              type: 'image',
              src,
              position: { x: 60, y: 100 },
              size: { width: 320, height: 200 },
            },
          })
        );
      },
      disabled: slides.length === 0,
    },
    {
      label: 'Изменить фон',
      onClick: (e: React.MouseEvent) => {
        if (!activeSlide) return;
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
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
        if (!selection?.slideId || !selection.elementId) return;
        const slide = slides.find(s => s.id === selection.slideId);
        const el = slide?.elements.find(e => e.id === selection.elementId);
        if (!el) return;

        if (el.type === 'image') {
          dispatch(
            removeImageAction({
              slideId: selection.slideId!,
              elementId: selection.elementId!,
            })
          );
        } else {
          dispatch(
            removeTextAction({
              slideId: selection.slideId!,
              elementId: selection.elementId!,
            })
          );
        }
      },
      disabled: !selection?.slideId || !selection.elementId,
    },
  ];

  return (
    <div className="app-root">
      <header className="header">
        <input
          className="title-input"
          value={editorState.presentation.title}
          onChange={updateTitle}
          aria-label="Presentation title"
        />

        <div className="toolbar">
          {toolbarActions.map((btn, i) => (
            <ToolbarButton
              key={i}
              label={btn.label}
              onClick={btn.onClick}
              disabled={btn.disabled}
            />
          ))}

          {bgPopover.open && bgPopover.anchorRect && (
            <div
              className="bg-popover"
              style={{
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
              }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <label
                  style={{ display: 'flex', gap: 8, alignItems: 'center' }}
                >
                  <input
                    type="color"
                    value={bgPopover.color}
                    onChange={e =>
                      setBgPopover(b => ({
                        ...b,
                        color: e.target.value,
                        url: '',
                      }))
                    }
                  />
                  Цвет
                </label>
              </div>

              <div style={{ marginBottom: 8 }}>
                <input
                  type="text"
                  placeholder="URL изображения"
                  value={bgPopover.url}
                  onChange={e =>
                    setBgPopover(b => ({
                      ...b,
                      url: e.target.value,
                      color: '',
                    }))
                  }
                  style={{
                    width: '100%',
                    padding: 6,
                    borderRadius: 6,
                    border: '1px solid #e5e7eb',
                  }}
                />
              </div>

              <div
                style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}
              >
                <button
                  className="btn"
                  onClick={() => {
                    if (!bgPopover.slideId) return;
                    let newBg: SlideBackground;
                    if (bgPopover.url.trim()) {
                      const url = /^https?:\/\//i.test(bgPopover.url.trim())
                        ? bgPopover.url.trim()
                        : `https://${bgPopover.url.trim()}`;
                      newBg = { type: 'image', value: url };
                    } else if (bgPopover.color) {
                      newBg = { type: 'color', value: bgPopover.color };
                    } else {
                      newBg = { type: 'none' };
                    }
                    dispatch(
                      changeSlideBackgroundAction({
                        slideId: bgPopover.slideId!,
                        background: newBg,
                      })
                    );
                    setBgPopover({
                      open: false,
                      anchorRect: null,
                      slideId: null,
                      color: '#ffffff',
                      url: '',
                    });
                  }}
                >
                  Применить
                </button>
                <button
                  className="btn"
                  onClick={() =>
                    setBgPopover({
                      open: false,
                      anchorRect: null,
                      slideId: null,
                      color: '#ffffff',
                      url: '',
                    })
                  }
                >
                  Отмена
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    if (!bgPopover.slideId) return;
                    dispatch(
                      changeSlideBackgroundAction({
                        slideId: bgPopover.slideId!,
                        background: { type: 'none' },
                      })
                    );
                    setBgPopover({
                      open: false,
                      anchorRect: null,
                      slideId: null,
                      color: '#ffffff',
                      url: '',
                    });
                  }}
                >
                  Убрать
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="container">
        <section className="main-area">
          <aside className="sidebar">
            <div className="thumbnails">
              {slides.map((s, i) => (
                <div
                  key={s.id}
                  className={`thumbRow ${dragTargetIndex === i ? 'dragover' : ''}`}
                  draggable
                  onDragStart={e => onSlideDragStart(e, i)}
                  onDragOver={e => onSlideDragOver(e, i)}
                  onDragLeave={() => setDragTargetIndex(null)}
                  onDrop={e => onSlideDrop(e, i)}
                >
                  <div className="thumbIndex">{i + 1}</div>
                  <SlideView
                    slide={s}
                    isThumbnail
                    index={i}
                    onSlideClick={activateSlide}
                    onObjectClick={selectElement}
                    onEditText={updateTextElement}
                    onObjectMove={objectMove}
                    onObjectResize={objectResize}
                  />
                </div>
              ))}
            </div>
          </aside>

          <div className="workspace">
            {slides.length === 0 ? (
              <div className="empty-workspace">Нет слайдов</div>
            ) : (
              <SlideView
                slide={activeSlide}
                onObjectClick={selectElement}
                onEditText={updateTextElement}
                onSlideClick={selectSlide}
                onObjectMove={objectMove}
                onObjectResize={objectResize}
              />
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
