import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  mono?: boolean;
}

interface CustomDropdownProps<T extends string> {
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  align?: 'left' | 'right';
  size?: 'sm' | 'md';
  minMenuWidth?: number;
  className?: string;
}

/**
 * Custom borderless dropdown matching Dizzi's calm design language:
 * - Soft filled trigger button (radius 14px) with rotating chevron
 * - Floating filled menu surface (radius 18px), no border, soft shadow
 * - Selected item rendered as black pill (light) / off-white pill (dark) + orange dot
 * - Soft hover and smooth fade-rise enter motion
 */
export function CustomDropdown<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  align = 'right',
  size = 'sm',
  minMenuWidth = 176,
  className = '',
}: CustomDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const activeOption = options.find((opt) => opt.value === value) ?? options[0];

  const triggerSizeClass =
    size === 'md'
      ? 'h-12 px-4 text-[14px]'
      : 'h-10 px-3.5 text-[13px]';

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`dizzi-tap theme-morph inline-flex w-full items-center justify-between gap-2.5 rounded-[14px] bg-[#EFECE5] dark:bg-[#222222] font-medium text-[#111111] dark:text-[#F3F2EE] whitespace-nowrap hover:bg-[#E7E3DA] dark:hover:bg-[#2A2A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E25838] ${triggerSizeClass}`}
      >
        <span className={activeOption?.mono ? 'font-mono-dizzi tabular-nums' : ''}>
          {activeOption?.label}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#767570] dark:text-[#9A9994] transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
          strokeWidth={1.8}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          style={{ minWidth: `${minMenuWidth}px` }}
          className={`dizzi-crossfade theme-morph absolute top-[calc(100%+8px)] z-40 max-h-64 overflow-y-auto no-scrollbar rounded-[18px] bg-[#FAF9F6] dark:bg-[#232323] p-1.5 shadow-[0_14px_38px_rgba(0,0,0,0.14)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.58)] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`dizzi-tap flex w-full items-center justify-between gap-3 rounded-full px-3.5 py-2.5 text-left text-[13px] font-medium transition-colors duration-[180ms] ${
                  selected
                    ? 'bg-[#111111] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111]'
                    : 'text-[#4D4C47] dark:text-[#C5C4BE] hover:bg-[#ECEAE3] dark:hover:bg-[#2D2D2B]'
                }`}
              >
                <span className={option.mono ? 'font-mono-dizzi tabular-nums' : ''}>
                  {option.label}
                </span>
                {selected && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-[#E25838]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
