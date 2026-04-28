import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import ImageObject from '../ImageObject/index.js';
import TextObject from '../TextObject/index.js';
import { isImageElement } from '../../types.js';
import styles from './styles.module.css';
export default function SlideView({
  slide,
  isThumbnail = false,
  index = 0,
  onSlideClick,
  onObjectClick,
}) {
  const handleSlideClick = () => {
    if (isThumbnail && onSlideClick) onSlideClick(slide, index);
  };
  if (isThumbnail) {
    const bg =
      slide.background.type === 'color'
        ? slide.background.value
        : slide.background.type === 'image'
          ? `url(${slide.background.value})`
          : undefined;
    return _jsxs('div', {
      className: `${styles.slide} ${styles.thumb}`,
      onClick: handleSlideClick,
      style: {
        background: bg,
        backgroundSize: slide.background.type === 'image' ? 'cover' : undefined,
      },
      children: [
        _jsx('div', { className: styles.thumbTitle, children: slide.title }),
        _jsx('div', {
          className: styles.thumbPreview,
          children: slide.elements.map(el =>
            _jsx(
              'div',
              {
                className: styles.thumbObj,
                style:
                  el.type === 'image'
                    ? {
                        backgroundImage: `url(${el.src})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : {
                        backgroundColor: el.color || el.style?.color,
                      },
                children:
                  el.type === 'text' &&
                  _jsx('span', {
                    className: styles.thumbText,
                    children: el.text,
                  }),
              },
              el.id
            )
          ),
        }),
      ],
    });
  }
  return _jsxs('div', {
    className: styles.slide,
    style: {
      background:
        slide.background.type === 'color'
          ? slide.background.value
          : slide.background.type === 'image'
            ? `url(${slide.background.value})`
            : undefined,
      backgroundSize: slide.background.type === 'image' ? 'cover' : undefined,
    },
    children: [
      _jsx('div', { className: styles.slideTitle, children: slide.title }),
      slide.elements.map(el => {
        const pos = el.position || { x: undefined, y: undefined };
        const sz = el.size || { width: undefined, height: undefined };
        const objStyle = {
          position: 'absolute',
          left: pos.x !== undefined ? `${pos.x}px` : undefined,
          top: pos.y !== undefined ? `${pos.y}px` : undefined,
          width: sz.width ? `${sz.width}px` : undefined,
          height: sz.height ? `${sz.height}px` : undefined,
        };
        if (isImageElement(el)) {
          return _jsx(
            ImageObject,
            {
              obj: el,
              style: objStyle,
              onClick: () => onObjectClick && onObjectClick(el),
            },
            el.id
          );
        }
        return _jsx(
          TextObject,
          {
            obj: el,
            style: objStyle,
            onClick: () => onObjectClick && onObjectClick(el),
          },
          el.id
        );
      }),
    ],
  });
}
