import { jsx as _jsx } from 'react/jsx-runtime';
import styles from './styles.module.css';
import { logObjectClick } from '../../utils/format.js';
export default function TextObject({
  obj,
  onClick,
  clickable = true,
  style = {},
}) {
  const handleClick = e => {
    if (!clickable) return;
    e.stopPropagation();
    logObjectClick({ id: obj.id, color: obj.color || obj.style?.color || '' });
    if (onClick) onClick(obj);
  };
  const wrapperStyle = {
    ...style,
    backgroundColor: obj.color,
  };
  return _jsx('div', {
    className: styles.text,
    onClick: handleClick,
    style: wrapperStyle,
    children: obj.text,
  });
}
