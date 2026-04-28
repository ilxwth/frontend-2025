import { jsx as _jsx } from 'react/jsx-runtime';
import styles from './styles.module.css';
import { logAction } from '../../utils/format.js';
export default function ToolbarButton({ label, onClick }) {
  const handleClick = e => {
    e.stopPropagation();
    logAction(label);
    if (onClick) onClick();
  };
  return _jsx('button', {
    className: styles.btn,
    onClick: handleClick,
    title: label,
    children: label,
  });
}
