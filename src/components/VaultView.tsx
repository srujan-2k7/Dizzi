import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { Entry, EntryType } from '../types';
import { CustomDropdown, DropdownOption } from './CustomDropdown';
import { DizziCat } from './DizziCat';
import { EntryRow } from './EntryRow';

export type VaultSort = 'recent' | 'oldest' | 'favourites' | 'reflected' | 'az';
export type VaultFilterId =
  | 'all'
  | 'idea'
  | 'thought'
  | 'quote'
  | 'journal'
  | 'favourites'
  | 'voice'
  | 'picture'
  | 'week'
  | 'month';

interface VaultViewProps {
  entries: Entry[];
  isDark: boolean;
  onOpenEntry: (entry: Entry) => void;
  onOpenCapture: (type?: EntryType) => void;
  onToggleCheck: (id: string) => void;
}

const SORT_OPTIONS: { id: VaultSort; label: string }[] = [
  { id: 'recent', label: 'Recent' },
  { id: 'oldest', label: 'Oldest' },
  { id: 'favourites', label: 'Favourites first' },
  { id: 'reflected', label: 'Most reflected' },
  { id: 'az', label: 'A to Z' },
];

const FILTER_OPTIONS: { id: VaultFilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'idea', label: 'Ideas' },
  { id: 'thought', label: 'Thoughts' },
  { id: 'quote', label: 'Quotes' },
  { id: 'journal', label: 'Journal' },
  { id: 'favourites', label: 'Favourites' },
  { id: 'voice', label: 'With voice' },
  { id: 'picture', label: 'With picture' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
];

const TYPE_IDS: VaultFilterId[] = ['idea', 'thought', 'quote', 'journal'];

function getSortTimestamp(entry: Entry): number {
  return new Date(entry.updatedAt ?? entry.createdAt).getTime();
}

export function VaultView({
  entries,
  isDark,
  onOpenEntry,
  onOpenCapture,
  onToggleCheck,
}: VaultViewProps) {
  const [activeFilters, setActiveFilters] = useState<VaultFilterId[]>([]);
  const [sortBy, setSortBy] = useState<VaultSort>('recent');
  const [query, setQuery] = useState('');

  // FLIP animation refs for buttery smooth GPU reordering on sort/filter
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());

  const toggleFilter = (id: VaultFilterId) => {
    if (id === 'all') {
      setActiveFilters([]);
      return;
    }
    setActiveFilters((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (id === 'week') {
        return [...prev.filter((item) => item !== 'month'), id];
      }
      if (id === 'month') {
        return [...prev.filter((item) => item !== 'week'), id];
      }
      return [...prev, id];
    });
  };

  const clearAll = () => {
    setActiveFilters([]);
    setQuery('');
    setSortBy('recent');
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = new Date();
    const startOfWeek = new Date(now);
    const dayOffset = (now.getDay() + 6) % 7;
    startOfWeek.setDate(now.getDate() - dayOffset);
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    startOfMonth.setHours(0, 0, 0, 0);

    const selectedTypes = activeFilters.filter((f) => TYPE_IDS.includes(f));

    const matched = entries.filter((entry) => {
      if (selectedTypes.length > 0 && !selectedTypes.includes(entry.type)) {
        return false;
      }
      if (activeFilters.includes('favourites') && !entry.favourite) {
        return false;
      }
      if (activeFilters.includes('voice') && !entry.voice) {
        return false;
      }
      if (activeFilters.includes('picture') && !entry.photo) {
        return false;
      }
      const entryDate = new Date(entry.updatedAt ?? entry.createdAt);
      if (activeFilters.includes('week') && entryDate.getTime() < startOfWeek.getTime()) {
        return false;
      }
      if (activeFilters.includes('month') && entryDate.getTime() < startOfMonth.getTime()) {
        return false;
      }
      if (!q) return true;
      return (
        entry.text.toLowerCase().includes(q) ||
        entry.tags.some((t) => t.toLowerCase().includes(q)) ||
        (entry.quoteAuthor?.toLowerCase().includes(q) ?? false) ||
        entry.mood.toLowerCase().includes(q) ||
        entry.type.toLowerCase().includes(q)
      );
    });

    const sorted = [...matched];
    sorted.sort((a, b) => {
      if (sortBy === 'recent') return getSortTimestamp(b) - getSortTimestamp(a);
      if (sortBy === 'oldest') return getSortTimestamp(a) - getSortTimestamp(b);
      if (sortBy === 'favourites') {
        if (a.favourite !== b.favourite) return a.favourite ? -1 : 1;
        return getSortTimestamp(b) - getSortTimestamp(a);
      }
      if (sortBy === 'reflected') {
        if (a.reflections.length !== b.reflections.length) {
          return b.reflections.length - a.reflections.length;
        }
        return getSortTimestamp(b) - getSortTimestamp(a);
      }
      return a.text.trim().localeCompare(b.text.trim(), undefined, { sensitivity: 'base' });
    });

    return sorted;
  }, [activeFilters, entries, query, sortBy]);

  // Execute FLIP glide on sort/filter reorder
  useLayoutEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const newRects = new Map<string, DOMRect>();

    rowRefs.current.forEach((node, id) => {
      newRects.set(id, node.getBoundingClientRect());
    });

    if (!prefersReduced && prevRectsRef.current.size > 0) {
      rowRefs.current.forEach((node, id) => {
        const prev = prevRectsRef.current.get(id);
        const next = newRects.get(id);
        if (!prev || !next) return;
        const dy = prev.top - next.top;
        if (Math.abs(dy) > 1) {
          node.style.transition = 'none';
          node.style.transform = `translate3d(0, ${dy}px, 0)`;
          requestAnimationFrame(() => {
            node.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
            node.style.transform = 'translate3d(0, 0, 0)';
          });
        }
      });
    }

    prevRectsRef.current = newRects;
  }, [filtered]);

  const currentSortLabel =
    SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label ?? 'Recent';

  const hasActiveControls =
    activeFilters.length > 0 || query.trim().length > 0 || sortBy !== 'recent';

  const preferredCaptureType: EntryType = useMemo(() => {
    const firstType = activeFilters.find((f) => TYPE_IDS.includes(f));
    return (firstType as EntryType | undefined) ?? 'idea';
  }, [activeFilters]);

  return (
    <div className="dizzi-screen-enter pb-32">
      <header className="flex items-end justify-between px-6 pt-7">
        <div>
          <h1 className="text-[30px] font-bold leading-none tracking-[-0.03em] text-[#111111] dark:text-[#F3F2EE]">
            Vault
          </h1>
          <p
            key={filtered.length}
            className="dizzi-count-morph mt-1.5 font-mono-dizzi text-[12px] tabular-nums text-[#767570] dark:text-[#8E8D88]"
          >
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenCapture(preferredCaptureType)}
          aria-label="Add to vault"
          className="dizzi-tap flex h-11 w-11 -mr-2 items-center justify-center rounded-full bg-[#111111] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111]"
        >
          <Plus className="h-5 w-5" strokeWidth={1.8} />
        </button>
      </header>

      {/* Search bar */}
      <div className="mt-5 px-6">
        <div className="theme-morph flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[14px] bg-[#EEECE6] dark:bg-[#202020] px-4">
          <Search className="h-4 w-4 shrink-0 text-[#767570] dark:text-[#8E8D88]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search thoughts, tags, authors"
            className="w-full min-w-0 bg-transparent text-[15px] text-[#111111] placeholder:text-[#8E8D88] focus:outline-none dark:text-[#F3F2EE] dark:placeholder:text-[#666661]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="dizzi-tap flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#767570] hover:text-[#111111] dark:hover:text-[#F3F2EE]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Custom Sort & Filter dropdowns */}
      <div className="mt-3 grid grid-cols-2 gap-2.5 px-6">
        <CustomDropdown<VaultSort>
          value={sortBy}
          options={SORT_OPTIONS.map((opt) => ({ value: opt.id, label: opt.label })) as DropdownOption<VaultSort>[]}
          onChange={setSortBy}
          ariaLabel="Sort entries"
          align="left"
          size="md"
          minMenuWidth={190}
          className="w-full"
        />
        <CustomDropdown<VaultFilterId>
          value={activeFilters.length === 0 ? 'all' : activeFilters[activeFilters.length - 1]}
          options={FILTER_OPTIONS.map((opt) => ({ value: opt.id, label: opt.label })) as DropdownOption<VaultFilterId>[]}
          onChange={(val) => toggleFilter(val)}
          ariaLabel="Filter entries"
          align="right"
          size="md"
          minMenuWidth={190}
          className="w-full"
        />
      </div>

      {/* Filter chips row */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto px-6 pb-1.5 no-scrollbar">
        {FILTER_OPTIONS.map((item) => {
          const active =
            item.id === 'all'
              ? activeFilters.length === 0
              : activeFilters.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleFilter(item.id)}
              aria-pressed={active}
              className={`dizzi-tap h-9 shrink-0 rounded-full px-4 text-[13px] font-medium whitespace-nowrap transition-colors duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                active
                  ? 'bg-[#111111] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111]'
                  : 'bg-[#ECEAE3] text-[#5F5E59] dark:bg-[#202020] dark:text-[#A6A5A0] hover:bg-[#E3E0D7] dark:hover:bg-[#292929]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Removable active chips */}
      {hasActiveControls && (
        <div className="dizzi-crossfade mt-3 flex flex-wrap items-center gap-1.5 px-6">
          {sortBy !== 'recent' && (
            <button
              type="button"
              onClick={() => setSortBy('recent')}
              className="dizzi-tap inline-flex h-7 items-center gap-1 rounded-full border border-[#C8C6C0] dark:border-[#3A3A37] px-2.5 text-[12px] font-medium text-[#111111] dark:text-[#F3F2EE] hover:border-[#E25838]"
            >
              <span>Sort: {currentSortLabel}</span>
              <X className="h-3 w-3 text-[#767570]" />
            </button>
          )}

          {query.trim() && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="dizzi-tap inline-flex h-7 items-center gap-1 rounded-full border border-[#C8C6C0] dark:border-[#3A3A37] px-2.5 text-[12px] font-medium text-[#111111] dark:text-[#F3F2EE] hover:border-[#E25838]"
            >
              <span className="max-w-[140px] truncate">“{query.trim()}”</span>
              <X className="h-3 w-3 text-[#767570]" />
            </button>
          )}

          {activeFilters.map((filterId) => {
            const label =
              FILTER_OPTIONS.find((opt) => opt.id === filterId)?.label ?? filterId;
            return (
              <button
                key={filterId}
                type="button"
                onClick={() => toggleFilter(filterId)}
                className="dizzi-tap inline-flex h-7 items-center gap-1 rounded-full bg-[#E25838]/12 px-2.5 text-[12px] font-medium text-[#E25838] hover:bg-[#E25838]/20"
              >
                <span>{label}</span>
                <X className="h-3 w-3" />
              </button>
            );
          })}

          <button
            type="button"
            onClick={clearAll}
            className="dizzi-tap ml-1 text-[12px] font-medium text-[#767570] dark:text-[#8E8D88] underline-offset-2 hover:text-[#111111] dark:hover:text-[#F3F2EE] hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Monday row list with FLIP glide */}
      <section className="mt-3 px-6">
        {filtered.length > 0 ? (
          filtered.map((entry) => (
            <div
              key={entry.id}
              ref={(node) => {
                if (node) rowRefs.current.set(entry.id, node);
                else rowRefs.current.delete(entry.id);
              }}
            >
              <EntryRow
                entry={entry}
                onOpen={onOpenEntry}
                onToggleCheck={onToggleCheck}
                showTime
                showCheckbox={false}
              />
            </div>
          ))
        ) : (
          <div className="dizzi-crossfade flex flex-col items-center py-16 text-center">
            <DizziCat size={112} mood="sleeping" inverted={isDark} />
            <p className="mt-5 text-[18px] font-medium tracking-[-0.02em] text-[#111111] dark:text-[#F3F2EE]">
              {hasActiveControls
                ? 'Nothing matches these filters.'
                : 'Dizzi is sleeping in an empty vault.'}
            </p>
            <p className="mt-1.5 text-[14px] text-[#767570] dark:text-[#8E8D88]">
              {hasActiveControls
                ? 'Clear your filters to see every thought again.'
                : 'Drop your first thought to wake things up.'}
            </p>
            {hasActiveControls ? (
              <button
                type="button"
                onClick={clearAll}
                className="dizzi-tap mt-5 rounded-full bg-[#111111] dark:bg-[#F3F2EE] px-6 py-2.5 text-[14px] font-medium text-[#F7F6F2] dark:text-[#111111]"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenCapture('thought')}
                className="dizzi-tap mt-5 rounded-full bg-[#111111] dark:bg-[#F3F2EE] px-6 py-2.5 text-[14px] font-medium text-[#F7F6F2] dark:text-[#111111]"
              >
                Capture thought
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
