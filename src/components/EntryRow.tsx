import { Check, Heart, Mic } from 'lucide-react';
import { Entry } from '../types';
import { formatDuration, formatEntryTypeLabel, formatShortTime } from '../utils/storage';

interface EntryRowProps {
  entry: Entry;
  onOpen: (entry: Entry) => void;
  onToggleCheck?: (id: string) => void;
  showTime?: boolean;
  showCheckbox?: boolean;
  animateEnter?: boolean;
}

export function EntryRow({
  entry,
  onOpen,
  onToggleCheck,
  showTime = false,
  showCheckbox = true,
  animateEnter = false,
}: EntryRowProps) {
  const tagLabel =
    entry.tags.length > 0
      ? `${formatEntryTypeLabel(entry.type)}, ${entry.tags[0]}`
      : formatEntryTypeLabel(entry.type);

  const isUpdated = Boolean(entry.updatedAt && entry.updatedAt !== entry.createdAt);
  const displayIso = entry.updatedAt ?? entry.createdAt;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(entry)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(entry);
        }
      }}
      className={`group flex w-full cursor-pointer items-start justify-between gap-4 border-b border-[var(--dizzi-hairline)] py-5 text-left transition-all duration-[160ms] ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.992] hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E25838] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dizzi-canvas)] ${
        animateEnter ? 'dizzi-row-enter' : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <p
          className={`line-clamp-2 text-[20px] font-normal leading-[1.28] tracking-[-0.02em] transition-colors duration-[260ms] ${
            entry.completed
              ? 'text-[#8C8B85] dark:text-[#6E6D68] line-through decoration-1'
              : 'text-[#111111] dark:text-[#F3F2EE]'
          }`}
        >
          {entry.text}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {/* Small outline tag pill matching Monday timeline inspo */}
          <span className="theme-morph inline-flex items-center rounded-full border border-[#C8C6C0] dark:border-[#3A3A37] px-2.5 py-[3px] text-[11px] font-medium leading-none text-[#5F5E59] dark:text-[#A6A5A0]">
            {tagLabel}
          </span>

          {isUpdated && (
            <span className="text-[11px] font-semibold leading-none text-[#E25838]">
              Updated
            </span>
          )}

          {entry.voice && (
            <span className="inline-flex items-center gap-1 font-mono-dizzi text-[11px] tabular-nums text-[#767570] dark:text-[#8E8D88]">
              <Mic className="h-3 w-3" />
              {formatDuration(entry.voice.duration)}
            </span>
          )}

          {entry.reflections.length > 0 && (
            <span className="font-mono-dizzi text-[11px] tabular-nums text-[#767570] dark:text-[#8E8D88]">
              {entry.reflections.length} {entry.reflections.length === 1 ? 'note' : 'notes'}
            </span>
          )}

          {showTime && (
            <span className="font-mono-dizzi text-[11px] tabular-nums text-[#8E8D88] dark:text-[#787772]">
              {formatShortTime(displayIso)}
            </span>
          )}

          {entry.favourite && (
            <Heart
              className="dizzi-heart-pop h-3.5 w-3.5 fill-[#E25838] text-[#E25838]"
              aria-label="Favourite"
            />
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center pt-0.5">
        {entry.photo ? (
          <div className="h-12 w-12 overflow-hidden rounded-xl bg-[#EAE8E1] dark:bg-[#242424] transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
            <img
              src={entry.photo}
              alt="Entry attachment"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        ) : showCheckbox && onToggleCheck ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCheck(entry.id);
            }}
            aria-label={entry.completed ? 'Mark as open' : 'Mark as done'}
            className={`dizzi-tap flex h-9 w-9 items-center justify-center rounded-[10px] transition-colors duration-[200ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E25838] ${
              entry.completed
                ? 'bg-[#111111] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111]'
                : 'bg-[#ECEAE4] dark:bg-[#242424] text-transparent hover:bg-[#E2DFD7] dark:hover:bg-[#2E2E2E]'
            }`}
          >
            <Check
              className={`h-4 w-4 ${entry.completed ? 'dizzi-check-path' : ''}`}
              strokeWidth={2.2}
            />
          </button>
        ) : (
          <div className="theme-morph h-9 w-9 rounded-[10px] bg-[#ECEAE4]/70 dark:bg-[#222222]" />
        )}
      </div>
    </div>
  );
}
