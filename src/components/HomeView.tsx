import { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, ChevronRight, Plus, RotateCcw } from 'lucide-react';
import { CURATED_QUOTES } from '../data/seed';
import { CuratedQuote, DizziSettings, Entry, EntryType } from '../types';
import { getGreetingByHour, isSameDay } from '../utils/storage';
import { DizziCat } from './DizziCat';
import { EntryRow } from './EntryRow';

interface HomeViewProps {
  entries: Entry[];
  dailyQuote: CuratedQuote;
  savedQuoteIds: string[];
  recentSaveId: string | null;
  recentSavePulse: number;
  settings: DizziSettings;
  onOpenCapture: (type?: EntryType, options?: { originRect?: DOMRect }) => void;
  onOpenEntry: (entry: Entry) => void;
  onToggleCheck: (id: string) => void;
  onGoCalendar: () => void;
  onSaveDailyQuote: (quote: CuratedQuote) => void;
  onReflectQuote: (quote: CuratedQuote) => void;
}

const CAPTURE_DOORS: { type: EntryType; title: string; desc: string }[] = [
  { type: 'idea', title: 'Idea', desc: 'Something to build.' },
  { type: 'thought', title: 'Thought', desc: 'Something on your mind.' },
  { type: 'quote', title: 'Quote', desc: 'A line worth keeping.' },
  { type: 'journal', title: 'Journal', desc: 'Today, honestly.' },
];

export function HomeView({
  entries,
  dailyQuote,
  savedQuoteIds,
  recentSaveId,
  recentSavePulse,
  settings,
  onOpenCapture,
  onOpenEntry,
  onToggleCheck,
  onGoCalendar,
  onSaveDailyQuote,
  onReflectQuote,
}: HomeViewProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [catNote, setCatNote] = useState<string | null>(null);
  const [selectedDotId, setSelectedDotId] = useState<string | null>(null);

  // Horizontal quote card swipe state with inertia & parallax
  const [quoteOffsetIdx, setQuoteOffsetIdx] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [quoteSlideDir, setQuoteSlideDir] = useState<'none' | 'next' | 'prev'>('none');
  const dragStartRef = useRef<number | null>(null);
  const [savePopKey, setSavePopKey] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const quotePool = useMemo(() => {
    const filtered = CURATED_QUOTES.filter((q) =>
      settings.quoteCategories.includes(q.category)
    );
    return filtered.length > 0 ? filtered : CURATED_QUOTES;
  }, [settings.quoteCategories]);

  const displayedQuote = useMemo(() => {
    if (quoteOffsetIdx === 0) return dailyQuote;
    const baseIdx = Math.max(
      0,
      quotePool.findIndex((q) => q.id === dailyQuote.id)
    );
    const wrapped = (baseIdx + quoteOffsetIdx + quotePool.length * 10) % quotePool.length;
    return quotePool[wrapped];
  }, [dailyQuote, quoteOffsetIdx, quotePool]);

  const isQuoteSaved = savedQuoteIds.includes(displayedQuote.id);

  const dayName = now.toLocaleDateString('en-US', { weekday: 'long' });
  const dateLabel = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  const timeText = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  const activeName =
    settings.displayName?.trim() || (settings.googleConnected ? settings.googleName : '');
  const greeting = getGreetingByHour(now.getHours(), true, activeName);

  const todayEntries = useMemo(() => {
    return entries
      .filter((e) => isSameDay(new Date(e.createdAt), now))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [entries, now]);

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const rawPct = (nowMinutes / 1440) * 100;
  const nowPercent = Math.max(12, Math.min(88, rawPct));

  const dotMarkers = useMemo(() => {
    return todayEntries.map((entry, idx) => {
      const d = new Date(entry.createdAt);
      const mins = d.getHours() * 60 + d.getMinutes();
      const left = Math.max(6, Math.min(94, (mins / 1440) * 100));
      const verticalLift = idx % 3 === 0 ? 12 : idx % 3 === 1 ? 4 : 20;
      return { entry, left, verticalLift };
    });
  }, [todayEntries]);

  const handleCatTap = () => {
    const lines = [
      'Dizzi is listening.',
      'Ear flop complete.',
      'One quiet line is enough.',
      'No rush today.',
    ];
    const next = lines[Math.floor(Math.random() * lines.length)];
    setCatNote(next);
    window.setTimeout(() => setCatNote(null), 2400);
  };

  const handleQuotePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartRef.current = e.clientX;
    setDragging(true);
    setDragX(0);
  };

  const handleQuotePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current === null) return;
    const dx = e.clientX - dragStartRef.current;
    // Soft rubber damping beyond 90px
    const damped = Math.max(-100, Math.min(100, dx * 0.72));
    setDragX(damped);
  };

  const finishQuoteDrag = () => {
    if (dragStartRef.current === null) return;
    if (dragX < -42) {
      setQuoteSlideDir('next');
      setQuoteOffsetIdx((i) => i + 1);
    } else if (dragX > 42) {
      setQuoteSlideDir('prev');
      setQuoteOffsetIdx((i) => i - 1);
    }
    dragStartRef.current = null;
    setDragging(false);
    setDragX(0);
  };

  const activeDotEntry = selectedDotId
    ? todayEntries.find((e) => e.id === selectedDotId) ?? null
    : null;

  return (
    <div className="dizzi-screen-enter pb-32">
      {/* Top Monday-style header */}
      <header className="flex items-start justify-between px-6 pt-7">
        <div>
          <h1 className="text-[23px] font-bold leading-[1.12] tracking-[-0.03em] text-[#111111] dark:text-[#F3F2EE]">
            {dayName}
          </h1>
          <p className="mt-0.5 text-[21px] font-light leading-[1.15] tracking-[-0.02em] text-[#767570] dark:text-[#8E8D88]">
            {dateLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={onGoCalendar}
          aria-label="Open calendar"
          className="dizzi-tap flex h-11 w-11 -mr-2 items-center justify-center rounded-full text-[#4D4C47] dark:text-[#B5B4AE] hover:bg-[#EAE8E1] dark:hover:bg-[#242424] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E25838]"
        >
          <ChevronRight className="h-6 w-6" strokeWidth={1.5} />
        </button>
      </header>

      {/* Huge thin grotesque live time with generous breathing room */}
      <section className="mt-9 flex flex-col items-center px-6">
        <div
          className="select-none text-[72px] font-light leading-none tracking-[-0.045em] tabular-nums text-[#111111] dark:text-[#F3F2EE]"
          aria-label={`Current time ${timeText}`}
        >
          {timeText}
        </div>
      </section>

      {/* Edge-to-edge horizontal day timeline strip */}
      <section className="relative mt-6 pb-8">
        <div className="relative h-8 w-full">
          {dotMarkers.map(({ entry, left, verticalLift }) => (
              <button
                key={entry.id}
                type="button"
                onClick={() =>
                  setSelectedDotId((prev) => (prev === entry.id ? null : entry.id))
                }
                aria-label={`View entry: ${entry.text}`}
                style={{ left: `${left}%`, bottom: `${verticalLift}px` }}
                className="dizzi-dot-pop dizzi-tap absolute -translate-x-1/2 p-1.5 cursor-pointer focus-visible:outline-none"
              >
                <span
                  className={`block h-[7px] w-[7px] rounded-full transition-transform duration-[200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    selectedDotId === entry.id
                      ? 'bg-[#E25838] scale-125'
                      : entry.id === recentSaveId
                      ? 'bg-[#E25838] scale-110'
                      : 'bg-[#111111] dark:bg-[#F3F2EE]'
                  }`}
                />
              </button>
            ))}
          </div>

        {/* Horizontal timeline bar */}
        <div className="theme-morph relative h-[16px] w-full bg-[#ECEAE4] dark:bg-[#232323]">
          <div
            className="theme-morph absolute inset-y-0 left-0 bg-[#111111] dark:bg-[#E7E6E1] transition-all duration-[420ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
            style={{ width: `${Math.max(4, nowPercent * 0.28)}%` }}
          />
          <div
            className="theme-morph absolute inset-y-0 w-[2px] bg-[var(--dizzi-canvas)]"
            style={{ left: `${Math.max(4, nowPercent * 0.28)}%` }}
          />
          <div
            className="timeline-hatch absolute inset-y-0 transition-all duration-[420ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
            style={{
              left: `${Math.max(4, nowPercent * 0.28) + 0.6}%`,
              width: `${Math.max(6, nowPercent * 0.28)}%`,
            }}
          />
          <div
            className="theme-morph absolute inset-y-0 w-[2px] bg-[var(--dizzi-canvas)]"
            style={{ left: `${Math.max(10, nowPercent * 0.56) + 0.6}%` }}
          />
          <div
            className="theme-morph absolute inset-y-0 bg-[#111111] dark:bg-[#E7E6E1] transition-all duration-[420ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
            style={{
              left: `${Math.max(10, nowPercent * 0.56) + 1.2}%`,
              width: `${Math.max(0, nowPercent - (Math.max(10, nowPercent * 0.56) + 1.2))}%`,
            }}
          />
          <div
            className="theme-morph absolute inset-y-0 w-[2px] bg-[var(--dizzi-canvas)]"
            style={{ left: `${Math.min(94, nowPercent + 13)}%` }}
          />
          <div
            className="theme-morph absolute inset-y-0 bg-[#E2DFD9] dark:bg-[#2C2C29]"
            style={{
              left: `${Math.min(94, nowPercent + 13) + 0.6}%`,
              width: '12%',
            }}
          />

          {/* Vertical NOW line smooth glide */}
          <div
            className="absolute -top-3.5 -bottom-4 w-[1.5px] bg-[#6E6D68] dark:bg-[#A8A7A2] transition-all duration-[360ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
            style={{ left: `${nowPercent}%` }}
          />

          {/* Orange-red NOW pill following line with gentle lag easing + soft single pulse after save */}
          <div
            key={recentSavePulse}
            className={`absolute top-[33px] -translate-x-1/2 rounded-full bg-[#E25838] px-3 py-[3px] text-[10px] font-semibold tracking-[0.06em] text-white transition-all duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              recentSavePulse > 0 ? 'dizzi-pulse-once' : ''
            }`}
            style={{ left: `${nowPercent}%` }}
          >
            NOW
          </div>
        </div>

        {/* Dot preview strip when a timeline dot is tapped */}
        {activeDotEntry && (
          <div className="dizzi-crossfade mx-6 mt-12 flex items-center justify-between gap-3 rounded-2xl bg-[#EEECE6] dark:bg-[#202020] px-4 py-3">
            <button
              type="button"
              onClick={() => onOpenEntry(activeDotEntry)}
              className="min-w-0 flex-1 text-left"
            >
              <p className="truncate text-sm font-medium text-[#111111] dark:text-[#F3F2EE]">
                {activeDotEntry.text}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setSelectedDotId(null)}
              className="dizzi-tap text-xs text-[#767570] dark:text-[#8E8D88] hover:text-[#111111] dark:hover:text-[#F3F2EE]"
            >
              Close
            </button>
          </div>
        )}
      </section>

      {/* Dizzi greeting companion row */}
      <section className="mt-4 flex items-center justify-between gap-4 px-6">
        <div className="min-w-0 flex-1">
          <p className="text-[19px] font-semibold leading-snug tracking-[-0.02em] text-[#111111] dark:text-[#F3F2EE]">
            {greeting.title}
          </p>
          <p
            key={catNote ?? greeting.subtitle}
            className="dizzi-crossfade mt-0.5 text-[15px] font-normal text-[#767570] dark:text-[#8E8D88]"
          >
            {catNote ?? greeting.subtitle}
          </p>
        </div>

        <DizziCat
          size={74}
          mood={now.getHours() >= 22 || now.getHours() < 5 ? 'listening' : 'waiting'}
          inverted={settings.theme === 'dark'}
          onTap={handleCatTap}
          className="shrink-0"
        />
      </section>

      {/* Capture doors: 2x2 borderless soft cream filled blocks */}
      <section className="mt-6 grid grid-cols-2 gap-3 px-6">
        {CAPTURE_DOORS.map((door) => (
          <button
            key={door.type}
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onOpenCapture(door.type, { originRect: rect });
            }}
            className="dizzi-door-tap theme-morph flex min-h-[88px] flex-col items-start justify-between rounded-[22px] bg-[#EFECE5] dark:bg-[#202020] p-4 text-left hover:bg-[#E7E3DA] active:bg-[#DFDBD0] dark:hover:bg-[#272727] dark:active:bg-[#2C2C2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E25838]"
          >
            <span className="text-[16px] font-semibold tracking-[-0.015em] text-[#111111] dark:text-[#F3F2EE]">
              {door.title}
            </span>
            <span className="mt-2 text-[13px] leading-snug text-[#767570] dark:text-[#8E8D88]">
              {door.desc}
            </span>
          </button>
        ))}
      </section>

      {/* Daily quote row: black filled rounded rectangle with horizontal swipe inertia & parallax */}
      <section className="mt-5 px-6">
        <div
          onPointerDown={handleQuotePointerDown}
          onPointerMove={handleQuotePointerMove}
          onPointerUp={finishQuoteDrag}
          onPointerCancel={finishQuoteDrag}
          onPointerLeave={finishQuoteDrag}
          className="theme-morph touch-pan-y select-none overflow-hidden rounded-[24px] bg-[#141414] dark:bg-[#F3F2EE] p-5 text-[#F7F6F2] dark:text-[#111111] cursor-grab active:cursor-grabbing"
        >
          <div
            style={{
              transform: `translate3d(${dragX}px, 0, 0)`,
              transition: dragging
                ? 'none'
                : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <p
              key={displayedQuote.id}
              className={`text-[17px] font-normal leading-[1.45] tracking-[-0.01em] text-balance ${
                quoteSlideDir === 'next'
                  ? 'dizzi-month-next'
                  : quoteSlideDir === 'prev'
                  ? 'dizzi-month-prev'
                  : ''
              }`}
            >
              “{displayedQuote.text}”
            </p>
            <div
              className="mt-4 flex items-center justify-between gap-3"
              style={{
                transform: `translate3d(${dragX * 0.25}px, 0, 0)`,
                transition: dragging
                  ? 'none'
                  : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <span className="text-[13px] text-[#A8A7A2] dark:text-[#5F5E59]">
                {displayedQuote.author}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!isQuoteSaved) setSavePopKey((k) => k + 1);
                    onSaveDailyQuote(displayedQuote);
                  }}
                  aria-label={isQuoteSaved ? 'Quote saved' : 'Save daily quote'}
                  className="dizzi-tap inline-flex h-9 items-center gap-1.5 rounded-full bg-white/12 dark:bg-black/8 px-3 text-[12px] font-medium text-[#F7F6F2] dark:text-[#111111] hover:bg-white/20 dark:hover:bg-black/14"
                >
                  <Bookmark
                    key={savePopKey}
                    className={`h-3.5 w-3.5 transition-colors duration-200 ${
                      isQuoteSaved
                        ? 'dizzi-heart-pop fill-[#E25838] text-[#E25838]'
                        : ''
                    }`}
                  />
                  {isQuoteSaved ? 'Saved' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => onReflectQuote(displayedQuote)}
                  aria-label="Reflect on daily quote"
                  className="dizzi-tap inline-flex h-9 items-center gap-1.5 rounded-full bg-white/12 dark:bg-black/8 px-3 text-[12px] font-medium text-[#F7F6F2] dark:text-[#111111] hover:bg-white/20 dark:hover:bg-black/14"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reflect
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Today section header + clean Monday rows */}
      <section className="mt-8 px-6">
        <div className="flex items-center justify-between border-b border-[var(--dizzi-hairline)] pb-3.5">
          <h2 className="text-[22px] font-bold tracking-[-0.025em] text-[#111111] dark:text-[#F3F2EE]">
            Today
          </h2>
          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onOpenCapture('thought', { originRect: rect });
            }}
            aria-label="Add new entry"
            className="dizzi-tap flex h-11 w-11 -mr-2 items-center justify-center rounded-full text-[#111111] dark:text-[#F3F2EE] hover:bg-[#EAE8E1] dark:hover:bg-[#242424] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E25838]"
          >
            <Plus className="h-6 w-6" strokeWidth={1.6} />
          </button>
        </div>

        {todayEntries.length > 0 ? (
          <div>
            {todayEntries.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                onOpen={onOpenEntry}
                onToggleCheck={onToggleCheck}
                animateEnter={entry.id === recentSaveId}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-10 text-center">
            <DizziCat size={88} mood="sleeping" inverted={settings.theme === 'dark'} />
            <p className="mt-3 text-[15px] text-[#767570] dark:text-[#8E8D88]">
              Quiet day so far. Drop your first thought.
            </p>
            <button
              type="button"
              onClick={() => onOpenCapture('thought')}
              className="dizzi-tap mt-5 rounded-full bg-[#111111] dark:bg-[#F3F2EE] px-6 py-3 text-[14px] font-medium text-[#F7F6F2] dark:text-[#111111]"
            >
              Capture now
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
