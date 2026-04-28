import React from 'react';
import styles from './styles.module.css';
import { logAction } from '../../utils/format.js';

type Props = {
  label: string;
  onClick?: (e: React.MouseEvent) => void;
  disabled?: boolean;
};

export default function ToolbarButton({
  label,
  onClick,
  disabled = false,
}: Props) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    logAction(label);
    if (onClick) onClick(e);
  };

  return (
    <button
      className={styles.btn}
      onClick={handleClick}
      title={label}
      disabled={disabled}
    >
      {label}
    </button>
  );
}
