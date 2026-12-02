"use client";

import { useEffect, useId, useRef, useState } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

/**
 * Dropdown custom bergaya Pokémoire. Pola ARIA: button + listbox.
 * Keyboard: ↑/↓ pindah, Home/End, Enter/Spasi pilih, Esc/Tab tutup.
 */
export function Select({
  value,
  options,
  onChange,
  label,
  className = "",
}: {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  /** label terlihat; dihubungkan via aria-labelledby */
  label?: string;
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const selected = options[selectedIndex];

  function openList() {
    setActive(selectedIndex);
    setOpen(true);
  }

  function close(focusButton = true) {
    setOpen(false);
    if (focusButton) buttonRef.current?.focus();
  }

  function choose(i: number) {
    const opt = options[i];
    if (opt && opt.value !== value) onChange(opt.value);
    close();
  }

  // fokus ke listbox saat dibuka
  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  // tutup saat klik di luar
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // jaga opsi aktif tetap terlihat
  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function onButtonKey(e: React.KeyboardEvent) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openList();
    }
  }

  function onListKey(e: React.KeyboardEvent) {
    const last = options.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => Math.min(last, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(last);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  }

  const labelId = `${id}-label`;
  const listId = `${id}-list`;

  return (
    <div ref={rootRef} className={`flex items-center gap-2.5 ${className}`}>
      {label && (
        <span id={labelId} className="font-mono text-xs max-sm:sr-only">
          {label}
        </span>
      )}
      <div className="relative">
        <button
          ref={buttonRef}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={label ? `${labelId} ${id}-value` : undefined}
          onClick={() => (open ? close() : openList())}
          onKeyDown={onButtonKey}
          className={`flex min-h-[44px] min-w-[156px] sm:min-w-[184px] cursor-pointer items-center justify-between gap-3 rounded-[2px] border-[1.5px] border-ink bg-cream px-3.5 text-sm font-semibold text-ink transition-shadow ${
            open
              ? "shadow-[3px_3px_0_var(--color-ink)]"
              : "hover:shadow-[3px_3px_0_var(--color-ink)]"
          }`}
        >
          <span id={`${id}-value`}>{selected?.label}</span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            aria-hidden="true"
            className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            <path
              d="M2 4l4 4 4-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            />
          </svg>
        </button>

        {open && (
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={label ? labelId : undefined}
            aria-activedescendant={`${id}-opt-${active}`}
            onKeyDown={onListKey}
            className="absolute right-0 z-30 mt-2 max-h-72 min-w-full overflow-auto border-[1.5px] border-ink bg-cream py-1.5 shadow-[5px_5px_0_var(--color-ink)] outline-none"
          >
            {options.map((o, i) => {
              const isSel = o.value === value;
              const isActive = i === active;
              return (
                <li
                  key={o.value}
                  id={`${id}-opt-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={isSel}
                  onPointerMove={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={`flex min-h-[40px] cursor-pointer items-center justify-between gap-6 px-3.5 text-sm whitespace-nowrap ${
                    isActive ? "bg-ink text-paper" : "text-ink"
                  } ${isSel ? "font-semibold" : ""}`}
                >
                  {o.label}
                  <span
                    aria-hidden="true"
                    className={`font-mono text-xs ${isSel ? "" : "invisible"}`}
                  >
                    ✓
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
