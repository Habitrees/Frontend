import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { decorativeAssets } from './habitAssets';

interface SortDropdownProps<Value extends string> {
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}

/** A Figma-styled select-like control; no browser-native popup styling differences. */
export function SortDropdown<Value extends string>({ options, value, onChange }: SortDropdownProps<Value>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();
  const selectedIndex = options.findIndex((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[selectedIndex]?.focus();
    const outside = (event: PointerEvent | FocusEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open, selectedIndex]);

  const select = (sort: Value) => {
    onChange(sort);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      if (open) optionRefs.current[selectedIndex]?.focus();
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  };

  const onOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (event.key === 'Tab' && event.shiftKey) {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (event.key === 'ArrowDown') next = (index + 1) % options.length;
    else if (event.key === 'ArrowUp') next = (index - 1 + options.length) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else return;
    event.preventDefault();
    optionRefs.current[next]?.focus();
  };

  return (
    <div className="sort-control" dir="rtl" ref={containerRef}>
      <span id={`${menuId}-label`} className="sort-label">مرتب‌سازی</span>
      <button ref={triggerRef} type="button" className="sort-trigger"
        aria-labelledby={`${menuId}-label ${menuId}-value`}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((wasOpen) => !wasOpen)} onKeyDown={onTriggerKeyDown}>
        <span id={`${menuId}-value`}>{options[selectedIndex]?.label}</span>
        <img className={open ? 'rotate' : ''} src={decorativeAssets.sortChevron} alt="" aria-hidden="true" />
      </button>
      {open && (
        <div id={menuId} className="sort-options" role="listbox" aria-labelledby={`${menuId}-label`}>
          {options.map((option, index) => (
            <button key={option.value} type="button" role="option" tabIndex={-1} aria-selected={option.value === value}
              ref={(node) => { optionRefs.current[index] = node; }}
              onKeyDown={(event) => onOptionKeyDown(event, index)}
              onClick={() => select(option.value)}>
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
