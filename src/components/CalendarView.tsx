import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Entry } from '../types';
import { isSameDay } from '../utils/storage';
import { EntryRow } from './EntryRow';

interface CalendarViewProps {
  entries: Entry[];
  onOpenEntry: (entry: Entry) => void;
  onAddOnDate: (date: Date) => void;
  onToggleCheck: (id: string) => void;
}

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function CalendarView({
  entries,
  onOpenEntry,
  onAddOnDate,
  onToggleCheck,
}: CalendarViewProps) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [viewMonth, setViewMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date(today));
  const [slideDir, setSlideDir] = useState<'none' | 'next' | 'prev'>('none');

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const monthKey = `${year}-${month}`;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, idx) => new Date(year, month, idx + 1));
  }, [daysInMonth, month, year]);

  const entryDateSet = useMemo(() => {
    const s = new Set<string>();
    for (const e of entries) {
      const d = new Date(e.createdAt);
      s.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    }
    return s;
  }, [entries]);

  const selectedEntries = useMemo(() => {
    return entries
      .filter((e) => isSameDay(new Date(e.createdAt), selectedDate))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [entries, selectedDate]);

  const monthEntriesCount = useMemo(() => {
    return entries.filter((e) => {
      const d = new Date(e.createdAt);
      return d.getFullYear() === year && d.getMonth() === month;
    }).length;
  }, [entries, month, year]);

  const selectedDayNum = selectedDate.getDate();
  const monthNameUpper = viewMonth.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();
  const selectedWeekdayShort = selectedDate.toLocaleDateString('en-US', { weekday: 'short' });

  const shiftMonth = (delta: number) => {
    setSlideDir(delta > 0 ? 'next' : 'prev');
    const next = new Date(year, month + delta, 1);
    setViewMonth(next);
    if (next.getMonth() === today.getMonth() && next.getFullYear() === today.getFullYear()) {
      setSelectedDate(new Date(today));
    } else {
      setSelectedDate(next);
    }
  };

  return (
    <div className="dizzi-screen-enter pb-32">
      {/* Exact Dot Calendar inspo header with count morph */}
      <header className="px-6 pt-8">
        <div
          key={`${monthKey}-${selectedDayNum}`}
          className="dizzi-count-morph text-[84px] font-bold leading-[0.88] tracking-[-0.045em] tabular-nums text-[#111111] dark:text-[#F3F2EE]"
        >
          {selectedDayNum}
        </div>

        <div className="mt-4 flex items-end justify-between">
          <div>
            <p
              key={`m-${monthKey}`}
              className="dizzi-crossfade text-[20px] font-medium leading-tight tracking-[0.06em] text-[#111111] dark:text-[#F3F2EE]"
            >
              {monthNameUpper}
            </p>
            <p className="mt-0.5 text-[20px] font-light leading-tight tracking-[0.02em] tabular-nums text-[#8E8D88] dark:text-[#787772]">
              {year}
            </p>
          </div>
          <p
            key={`w-${selectedDate.toISOString()}`}
            className="dizzi-crossfade text-[20px] font-normal leading-tight text-[#111111] dark:text-[#F3F2EE]"
          >
            {selectedWeekdayShort}
          </p>
        </div>

        {/* Small month arrows */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="dizzi-tap flex h-10 w-10 -ml-2 items-center justify-center rounded-full text-[#111111] dark:text-[#F3F2EE] hover:bg-[#EAE8E1] dark:hover:bg-[#242424]"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="dizzi-tap flex h-10 w-10 items-center justify-center rounded-full text-[#111111] dark:text-[#F3F2EE] hover:bg-[#EAE8E1] dark:hover:bg-[#242424]"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
            </button>
          </div>

          <span className="font-mono-dizzi text-[11px] tabular-nums text-[#8E8D88] dark:text-[#787772]">
            {monthEntriesCount} saved
          </span>
        </div>
      </header>

      {/* Weekday headers + horizontal sliding dot grid */}
      <section className="mt-6 overflow-x-clip px-6">
        <div className="grid grid-cols-7 gap-2 text-center">
          {WEEKDAYS.map((day, idx) => (
            <span
              key={idx}
              className="text-[12px] font-medium tracking-[0.04em] text-[#8E8D88] dark:text-[#787772]"
            >
              {day}
            </span>
          ))}
        </div>

        <div
          key={monthKey}
          className={`mt-4 grid grid-cols-7 gap-x-2.5 gap-y-3 ${
            slideDir === 'next'
              ? 'dizzi-month-next'
              : slideDir === 'prev'
              ? 'dizzi-month-prev'
              : ''
          }`}
        >
          {days.map((dateObj, idx) => {
            const key = `${dateObj.getFullYear()}-${dateObj.getMonth()}-${dateObj.getDate()}`;
            const hasEntry = entryDateSet.has(key);
            const isToday = isSameDay(dateObj, today);
            const isFuture = dateObj.getTime() > today.getTime();
            const isSelected = isSameDay(dateObj, selectedDate);
            const rowIdx = Math.floor(idx / 7);

            let dotClass = 'bg-[#DDDCD6] dark:bg-[#2C2C29]';
            if (isToday) {
              dotClass = 'bg-[#E25838] dizzi-pulse-once';
            } else if (hasEntry) {
              dotClass = 'bg-[#141414] dark:bg-[#F3F2EE]';
            } else if (isFuture) {
              dotClass =
                'bg-transparent border-[1.8px] border-[#CECCC6] dark:border-[#3A3A37]';
            }

            return (
              <button
                key={key}
                type="button"
                onClick={() => { (window as any).DizziAndroid?.vibrate?.('10'); setSelectedDate(dateObj); }}
                aria-label={`${dateObj.toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                })}${hasEntry ? ', has entries' : ''}`}
                style={{ animationDelay: `${rowIdx * 18}ms` }}
                className="dizzi-dot-pop group flex items-center justify-center focus-visible:outline-none"
              >
                <span
                  className={`theme-morph block aspect-square w-full max-w-[44px] rounded-full transition-transform duration-[160ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] group-active:scale-[0.92] ${dotClass} ${
                    isSelected && !isToday
                      ? 'ring-2 ring-[#E25838] ring-offset-2 ring-offset-[var(--dizzi-canvas)]'
                      : isSelected && isToday
                      ? 'ring-2 ring-[#111111]/20 dark:ring-[#F3F2EE]/30 ring-offset-2 ring-offset-[var(--dizzi-canvas)]'
                      : ''
                  }`}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Centered mono footer matching inspo */}
      <div className="mt-10 text-center">
        <p className="font-mono-dizzi text-[12px] tracking-[0.22em] text-[#8E8D88] dark:text-[#787772]">
          LESS BUT BETTER
        </p>
      </div>

      {/* Selected day entries crossfade */}
      <section className="mt-9 px-6">
        <div className="flex items-center justify-between border-b border-[var(--dizzi-hairline)] pb-3">
          <h2
            key={`h-${selectedDate.toISOString()}`}
            className="dizzi-crossfade text-[18px] font-bold tracking-[-0.02em] text-[#111111] dark:text-[#F3F2EE]"
          >
            {isSameDay(selectedDate, today)
              ? 'Today'
              : selectedDate.toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                })}
          </h2>
          <button
            type="button"
            onClick={() => onAddOnDate(selectedDate)}
            aria-label="Add entry on selected date"
            className="dizzi-tap flex h-10 w-10 -mr-2 items-center justify-center rounded-full text-[#111111] dark:text-[#F3F2EE] hover:bg-[#EAE8E1] dark:hover:bg-[#242424]"
          >
            <Plus className="h-5 w-5" strokeWidth={1.7} />
          </button>
        </div>

        <div key={`list-${selectedDate.toISOString()}`} className="dizzi-crossfade">
          {selectedEntries.length > 0 ? (
            selectedEntries.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                onOpen={onOpenEntry}
                onToggleCheck={onToggleCheck}
                showTime
              />
            ))
          ) : (
            <p className="py-7 text-[14px] text-[#8E8D88] dark:text-[#787772]">
              Nothing saved on this day yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
