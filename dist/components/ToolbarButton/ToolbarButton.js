import { jsx as _jsx } from "react/jsx-runtime";
import styles from './styles.module.css';
import { logAction } from '../../utils/format.js';
export default function ToolbarButton({ label, onClick, disabled = false, }) {
    const handleClick = (e) => {
        e.stopPropagation();
        if (disabled)
            return;
        logAction(label);
        if (onClick)
            onClick(e);
    };
    return (_jsx("button", { className: styles.btn, onClick: handleClick, title: label, disabled: disabled, children: label }));
}
