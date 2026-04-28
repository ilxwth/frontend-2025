import { jsx as _jsx } from 'react/jsx-runtime';
import styles from './styles.module.css';
import { logObjectClick } from '../../utils/format.js';
export default function ImageObject({
  obj,
  onClick,
  clickable = true,
  style = {},
}) {
  const handleClick = e => {
    if (!clickable) return;
    e.stopPropagation();
    logObjectClick({ id: obj.id, color: obj.color || '' });
    if (onClick) onClick(obj);
  };
  const wrapperStyle = {
    ...style,
    backgroundColor: obj.color,
  };
  return _jsx('div', {
    className: styles.image,
    onClick: handleClick,
    style: wrapperStyle,
    children: _jsx('img', { src: obj.src, alt: 'slide-img' }),
  });
}
