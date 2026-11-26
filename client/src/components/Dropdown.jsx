import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

export default function Dropdown({
  trigger,
  children,
  label,
  align = 'end',
  menuLabel,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (!menuRef.current) return;
      const items = [...menuRef.current.querySelectorAll('[role^="menuitem"]')];
      if (items.length === 0) return;
      const index = items.indexOf(document.activeElement);

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        items[(index + 1) % items.length]?.focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        items[(index - 1 + items.length) % items.length]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    const firstItem = menuRef.current?.querySelector('button');
    firstItem?.focus();

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className="menu-anchor" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="filter-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((current) => !current)}
      >
        {trigger}
        <Icon
          name="chevronDown"
          size={16}
          strokeWidth={2}
          style={{
            transform: open ? 'rotate(180deg)' : undefined,
            transition: 'transform 160ms var(--ease-standard)',
          }}
        />
      </button>
      {open ? (
        <div
          ref={menuRef}
          className={`menu ${align === 'start' ? 'menu--start' : ''}`}
          role="menu"
          aria-label={menuLabel ?? label}
        >
          {children({ close })}
        </div>
      ) : null}
    </div>
  );
}
