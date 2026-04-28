import React from 'react';
import PropTypes from 'prop-types';
import styles from './styles.module.css';
import { logAction } from '../../utils/format';

export default function ToolbarButton({ label }) {
  const handleClick = e => {
    e.stopPropagation();
    logAction(label);
  };

  return (
    <button className={styles.btn} onClick={handleClick} title={label}>
      {label}
    </button>
  );
}

ToolbarButton.propTypes = {
  label: PropTypes.string.isRequired,
};
