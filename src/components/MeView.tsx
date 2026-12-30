import { useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Download,
  Pencil,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { QUOTE_CATEGORIES } from '../data/seed';
import { DizziSettings, Entry, QuoteCategory } from '../types';
import { formatBytes, getStorageUsageBytes } from '../utils/storage';
import { CustomDropdown, DropdownOption } from './CustomDropdown';
import { DizziCat } from './DizziCat';

interface MeViewProps {
  entries: Entry[];
  settings: DizziSettings;
  onUpdateSettings: (partial: Partial<DizziSettings>) => void;
  onOpenWidgets: () => void;
  onImportEntries: (imported: Entry[]) => void;
  onResetSeed: () => void;
  onClearAllData: () => void;
}

const THEME_OPTIONS: DropdownOption<'light' | 'dark'>[] = [
  { value: 'light', label: 'Milk white' },
  { value: 'dark', label: 'Charcoal' },
];

const WIDGET_STYLE_OPTIONS: DropdownOption<DizziSettings['widgetStyle']>[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'light', label: 'Milk white' },
  { value: 'dark', label: 'Charcoal' },
];

const QUOTE_TIME_OPTIONS: DropdownOption<string>[] = [
  { value: '06:00', label: '06:00', mono: true },
  { value: '07:00', label: '07:00', mono: true },
  { value: '08:00', label: '08:00', mono: true },
  { value: '09:00', label: '09:00', mono: true },
  { value: '10:00', label: '10:00', mono: true },
  { value: '12:00', label: '12:00', mono: true },
  { value: '18:00', label: '18:00', mono: true },
  { value: '20:00', label: '20:00', mono: true },
  { value: '21:00', label: '21:00', mono: true },
  { value: '22:00', label: '22:00', mono: true },
];

const CATEGORY_DROPDOWN_OPTIONS: DropdownOption<string>[] = [
  { value: 'all', label: 'All categories' },
  ...QUOTE_CATEGORIES.map((c) => ({ value: c, label: c })),
];

export function MeView({
  entries,
  settings,
  onUpdateSettings,
  onOpenWidgets,
  onImportEntries,
  onResetSeed,
  onClearAllData,
}: MeViewProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Inline name edit state (no account required)
  const resolvedName =
    settings.displayName?.trim() || (settings.googleConnected ? settings.googleName : 'Dizzi');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(settings.displayName ?? '');

  // Danger zone Clear all data sheet + 1.2s press-and-hold state
  const [showClearSheet, setShowClearSheet] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

  const HOLD_DURATION_MS = 1200;

  useEffect(() => {
    return () => {
      if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current);
    };
  }, []);

  const stopHold = () => {
    setHolding(false);
    if (holdRafRef.current) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    setHoldProgress(0);
  };

  const startHold = () => { (window as any).DizziAndroid?.vibrate?.('20');
    if (holding) return;
    setHolding(true);
    holdStartRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);
      if (pct >= 1) {
        holdRafRef.current = null;
        setHolding(false);
        setHoldProgress(0);
        setShowClearSheet(false);
        onClearAllData();
        return;
      }
      holdRafRef.current = requestAnimationFrame(tick);
    };

    holdRafRef.current = requestAnimationFrame(tick);
  };

  const handleSaveName = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = nameDraft.trim();
    onUpdateSettings({ displayName: trimmed });
    setEditingName(false);
    showNotice(trimmed ? `Name updated to ${trimmed}.` : 'Name reset to Dizzi.');
  };

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2400);
  };

  const uniqueDays = new Set(
    entries.map((e) => {
      const d = new Date(e.createdAt);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  ).size;

  const totalReflections = entries.reduce((sum, e) => sum + e.reflections.length, 0);
  const storageSize = formatBytes(getStorageUsageBytes());

  const selectedCategoryDropdownValue =
    settings.quoteCategories.length === QUOTE_CATEGORIES.length
      ? 'all'
      : settings.quoteCategories[0] ?? 'all';

  const handleCategoryDropdown = (value: string) => {
    if (value === 'all') {
      onUpdateSettings({ quoteCategories: [...QUOTE_CATEGORIES] });
      return;
    }
    onUpdateSettings({ quoteCategories: [value as QuoteCategory] });
  };

  const toggleQuoteCategory = (cat: QuoteCategory) => {
    const exists = settings.quoteCategories.includes(cat);
    if (exists && settings.quoteCategories.length === 1) return;
    const next = exists
      ? settings.quoteCategories.filter((c) => c !== cat)
      : [...settings.quoteCategories, cat];
    onUpdateSettings({ quoteCategories: next });
  };

  const handleExport = () => {
    const payload = JSON.stringify({ entries, settings, exportedAt: new Date().toISOString() }, null, 2);
    const native = (window as any).DizziAndroid;
    if (native?.exportJson) {
      native.exportJson(`dizzi-vault-${new Date().toISOString().slice(0, 10)}.json`, payload);
      showNotice('Export ready to save or share.');
      return;
    }
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dizzi-vault-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showNotice('Vault exported as JSON.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list = Array.isArray(parsed) ? parsed : parsed.entries;
        if (Array.isArray(list)) {
          onImportEntries(list);
          showNotice(`Imported ${list.length} entries.`);
        } else {
          showNotice('Could not read that file.');
        }
      } catch {
        showNotice('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="dizzi-screen-enter pb-32">
      {/* Dizzi Profile Header */}
      <header className="flex flex-col items-center px-6 pt-9 text-center">
        <div className="theme-morph flex h-[112px] w-[112px] items-center justify-center rounded-full bg-[#EEECE6] dark:bg-[#222222] ring-1 ring-black/6 dark:ring-[#F3F2EE]/12">
          <DizziCat size={86} mood="waiting" inverted={settings.theme === 'dark'} />
        </div>

        {editingName ? (
          <form onSubmit={handleSaveName} className="dizzi-crossfade mt-3 flex w-full max-w-[260px] flex-col items-center gap-2.5">
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Your name"
              maxLength={24}
              autoFocus
              className="theme-morph h-11 w-full rounded-[14px] bg-[#EFECE5] dark:bg-[#222222] px-4 text-center text-[18px] font-semibold tracking-[-0.02em] text-[#111111] placeholder:text-[#8E8D88] focus:outline-none focus:ring-2 focus:ring-[#E25838] dark:text-[#F3F2EE]"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingName(false)}
                className="dizzi-tap h-9 rounded-full px-4 text-[13px] font-medium text-[#767570] dark:text-[#8E8D88]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="dizzi-tap h-9 rounded-full bg-[#111111] dark:bg-[#F3F2EE] px-5 text-[13px] font-semibold text-[#F7F6F2] dark:text-[#111111]"
              >
                Save
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setNameDraft(settings.displayName ?? '');
              setEditingName(true);
            }}
            aria-label="Edit display name"
            className="dizzi-tap group mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 transition-colors hover:bg-[#EFECE5] dark:hover:bg-[#222222]"
          >
            <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#111111] dark:text-[#F3F2EE]">
              {resolvedName}
            </h1>
            <Pencil className="h-3.5 w-3.5 text-[#8E8D88] opacity-65 transition-opacity group-hover:opacity-100" strokeWidth={1.9} />
          </button>
        )}

        <p className="mt-1 text-[14px] text-[#767570] dark:text-[#8E8D88]">
          {settings.googleConnected
            ? settings.googleEmail
            : 'Tap name to edit. Works offline.'}
        </p>

        {/* Quiet tabular metrics with spacing only */}
        <div className="mt-6 grid w-full grid-cols-3 gap-4 border-y border-[var(--dizzi-hairline)] py-4">
          <div>
            <p className="text-[22px] font-semibold tabular-nums text-[#111111] dark:text-[#F3F2EE]">
              {entries.length}
            </p>
            <p className="text-[12px] text-[#767570] dark:text-[#8E8D88]">Entries</p>
          </div>
          <div>
            <p className="text-[22px] font-semibold tabular-nums text-[#111111] dark:text-[#F3F2EE]">
              {uniqueDays}
            </p>
            <p className="text-[12px] text-[#767570] dark:text-[#8E8D88]">Days</p>
          </div>
          <div>
            <p className="text-[22px] font-semibold tabular-nums text-[#111111] dark:text-[#F3F2EE]">
              {totalReflections}
            </p>
            <p className="text-[12px] text-[#767570] dark:text-[#8E8D88]">Reflected</p>
          </div>
        </div>
      </header>

      {notice && (
        <div className="dizzi-crossfade mx-6 mt-4 rounded-2xl bg-[#111111] px-4 py-2.5 text-center text-[13px] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111]">
          {notice}
        </div>
      )}

      {/* Optional Google Sign-In visual */}
      <section className="mt-6 px-6">
        <button
          type="button"
          onClick={() => {
            const next = !settings.googleConnected;
            onUpdateSettings({ googleConnected: next });
            showNotice(
              next
                ? 'Prototype preview connected locally.'
                : 'Switched back to offline guest mode.'
            );
          }}
          className="dizzi-tap theme-morph flex h-12 w-full items-center justify-center rounded-full bg-[#EFECE5] dark:bg-[#202020] text-[14px] font-medium text-[#111111] dark:text-[#F3F2EE] hover:bg-[#E7E3DA] dark:hover:bg-[#292929]"
        >
          {settings.googleConnected ? 'Disconnect Google preview' : 'Continue with Google'}
        </button>
        <p className="mt-2 text-center text-[12px] text-[#8E8D88] dark:text-[#787772]">
          Optional visual setting. Everything stays on your device.
        </p>
      </section>

      {/* Widgets preview link */}
      <section className="mt-7 px-6">
        <button
          type="button"
          onClick={onOpenWidgets}
          className="dizzi-door-tap theme-morph flex w-full items-center justify-between rounded-2xl bg-[#EFECE5] dark:bg-[#202020] px-4 py-4 text-left hover:bg-[#E7E3DA] dark:hover:bg-[#272727]"
        >
          <div>
            <p className="text-[15px] font-semibold text-[#111111] dark:text-[#F3F2EE]">
              Widgets preview
            </p>
            <p className="mt-0.5 text-[13px] text-[#767570] dark:text-[#8E8D88]">
              Daily quote and voice capture in 2 by 2 and 4 by 2.
            </p>
          </div>
          <ChevronRight className="h-5 w-5 text-[#767570]" />
        </button>
      </section>

      {/* Custom dropdown rows: Theme, Quote time, Widget style, Quote category */}
      <section className="mt-6 divide-y divide-[var(--dizzi-hairline)] px-6">
        <div className="flex items-center justify-between py-3.5">
          <span className="text-[15px] text-[#111111] dark:text-[#F3F2EE]">Theme</span>
          <CustomDropdown
            value={settings.theme}
            options={THEME_OPTIONS}
            onChange={(next) => onUpdateSettings({ theme: next })}
            ariaLabel="Select theme"
            minMenuWidth={164}
          />
        </div>

        <div className="flex items-center justify-between py-3.5">
          <span className="text-[15px] text-[#111111] dark:text-[#F3F2EE]">
            Daily quote time
          </span>
          <CustomDropdown
            value={settings.dailyQuoteTime}
            options={QUOTE_TIME_OPTIONS}
            onChange={(next) => onUpdateSettings({ dailyQuoteTime: next })}
            ariaLabel="Select daily quote time"
            minMenuWidth={140}
          />
        </div>

        <div className="flex items-center justify-between py-3.5">
          <span className="text-[15px] text-[#111111] dark:text-[#F3F2EE]">
            Widget style
          </span>
          <CustomDropdown
            value={settings.widgetStyle}
            options={WIDGET_STYLE_OPTIONS}
            onChange={(next) => onUpdateSettings({ widgetStyle: next })}
            ariaLabel="Select widget style"
            minMenuWidth={164}
          />
        </div>

        <div className="flex items-center justify-between py-3.5">
          <span className="text-[15px] text-[#111111] dark:text-[#F3F2EE]">
            Quote category
          </span>
          <CustomDropdown
            value={selectedCategoryDropdownValue}
            options={CATEGORY_DROPDOWN_OPTIONS}
            onChange={handleCategoryDropdown}
            ariaLabel="Select quote category"
            minMenuWidth={184}
          />
        </div>

        <div className="flex items-center justify-between py-3.5">
          <span className="text-[15px] text-[#111111] dark:text-[#F3F2EE]">
            Local storage
          </span>
          <span className="font-mono-dizzi text-[13px] tabular-nums text-[#767570] dark:text-[#8E8D88]">
            {storageSize}
          </span>
        </div>
      </section>

      {/* Fluid cat motion: only labs toggle kept */}
      <section className="mt-2 px-6">
        <div className="flex items-center justify-between py-3.5">
          <div>
            <p className="text-[15px] text-[#111111] dark:text-[#F3F2EE]">Fluid cat motion</p>
            <p className="mt-0.5 text-[12px] text-[#8E8D88]">Blink, tail sway and ear flop.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.labsMotion}
            aria-label="Fluid cat motion"
            onClick={() => onUpdateSettings({ labsMotion: !settings.labsMotion })}
            className={`dizzi-tap relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-[260ms] ${settings.labsMotion ? 'bg-[#E25838]' : 'bg-[#D8D5CC] dark:bg-[#333333]'}`}
          >
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${settings.labsMotion ? 'left-[24px]' : 'left-1'}`} />
          </button>
        </div>
      </section>

      <section className="px-6">
        <div className="flex items-center justify-between py-3.5">
          <div><p className="text-[15px] text-[#111111] dark:text-[#F3F2EE]">Notifications</p><p className="mt-0.5 text-[12px] text-[#8E8D88]">Daily quote at your set time.</p></div>
          <button type="button" role="switch" aria-checked={settings.notificationsEnabled} aria-label="Notifications" onClick={() => { if (!settings.notificationsEnabled) (window as any).DizziAndroid?.requestNotificationPermission?.(); onUpdateSettings({ notificationsEnabled: !settings.notificationsEnabled }); }} className={`dizzi-tap relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-[260ms] ${settings.notificationsEnabled ? 'bg-[#E25838]' : 'bg-[#D8D5CC] dark:bg-[#333333]'}`}>
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${settings.notificationsEnabled ? 'left-[24px]' : 'left-1'}`} />
          </button>
        </div>
        <div className="flex items-center justify-between py-3.5">
          <div><p className="text-[15px] text-[#111111] dark:text-[#F3F2EE]">Random nudges</p><p className="mt-0.5 text-[12px] text-[#8E8D88]">2 to 3 gentle daytime prompts, 10 AM to 8 PM.</p></div>
          <button type="button" role="switch" aria-checked={settings.randomNudges} aria-label="Random nudges" onClick={() => {  onUpdateSettings({ randomNudges: !settings.randomNudges }); }} className={`dizzi-tap relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-[260ms] ${settings.randomNudges ? 'bg-[#E25838]' : 'bg-[#D8D5CC] dark:bg-[#333333]'}`}>
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${settings.randomNudges ? 'left-[24px]' : 'left-1'}`} />
          </button>
        </div>
        <div className="flex items-center justify-between py-3.5">
          <div><p className="text-[15px] text-[#111111] dark:text-[#F3F2EE]">Subtle haptics</p><p className="mt-0.5 text-[12px] text-[#8E8D88]">Save, nav, favourite and record taps.</p></div>
          <button type="button" role="switch" aria-checked={settings.hapticsEnabled} aria-label="Subtle haptics" onClick={() => {  onUpdateSettings({ hapticsEnabled: !settings.hapticsEnabled }); }} className={`dizzi-tap relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-[260ms] ${settings.hapticsEnabled ? 'bg-[#E25838]' : 'bg-[#D8D5CC] dark:bg-[#333333]'}`}>
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${settings.hapticsEnabled ? 'left-[24px]' : 'left-1'}`} />
          </button>
        </div>
      </section>

      {/* Multi-select quote category pills */}
      <section className="mt-5 px-6">
        <div className="flex flex-wrap gap-2">
          {QUOTE_CATEGORIES.map((cat) => {
            const selected = settings.quoteCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleQuoteCategory(cat)}
                className={`dizzi-tap h-9 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-[220ms] ${
                  selected
                    ? 'bg-[#111111] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111]'
                    : 'bg-[#EFECE5] text-[#5F5E59] dark:bg-[#202020] dark:text-[#8E8D88]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Export / Import */}
      <section className="mt-6 px-6">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="dizzi-tap theme-morph flex h-11 items-center justify-center gap-2 rounded-[14px] bg-[#EFECE5] dark:bg-[#202020] text-[13px] font-medium text-[#111111] dark:text-[#F3F2EE]"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="dizzi-tap theme-morph flex h-11 items-center justify-center gap-2 rounded-[14px] bg-[#EFECE5] dark:bg-[#202020] text-[13px] font-medium text-[#111111] dark:text-[#F3F2EE]"
          >
            <Upload className="h-4 w-4" />
            Import
          </button>
        </div>
      </section>

      {/* Reset starter data */}
      <section className="mt-7 px-6">
        {confirmReset ? (
          <div className="dizzi-crossfade flex items-center justify-between gap-3 rounded-[18px] bg-[#EFECE5] dark:bg-[#202020] p-4">
            <span className="text-[13px] text-[#5F5E59] dark:text-[#A6A5A0]">
              Restore starter entries?
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="dizzi-tap h-9 rounded-full px-3 text-[12px] font-medium text-[#767570]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetSeed();
                  setConfirmReset(false);
                  showNotice('Starter entries restored.');
                }}
                className="dizzi-tap h-9 rounded-full bg-[#E25838] px-3.5 text-[12px] font-semibold text-white"
              >
                Restore
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="dizzi-tap flex h-11 w-full items-center justify-center gap-2 rounded-full text-[13px] font-medium text-[#767570] dark:text-[#8E8D88] hover:text-[#111111] dark:hover:text-[#F3F2EE]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore starter vault
          </button>
        )}
      </section>
      {/* Danger zone: Clear all data */}
      <section className="mt-8 border-t border-[var(--dizzi-hairline)] px-6 pt-6">
        <h2 className="text-[13px] font-medium text-[#767570] dark:text-[#8E8D88]">
          Danger zone
        </h2>
        <button
          type="button"
          onClick={() => setShowClearSheet(true)}
          className="dizzi-tap mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[#E25838]/12 text-[14px] font-semibold text-[#E25838] hover:bg-[#E25838]/18"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.9} />
          Clear all data
        </button>
      </section>

      {/* Sad Dizzi Clear all data confirmation sheet */}
      {showClearSheet && (
        <div
          className="fixed inset-0 z-50 mx-auto flex max-w-[430px] items-end bg-black/45 backdrop-blur-[2px] dizzi-crossfade"
          onClick={() => {
            stopHold();
            setShowClearSheet(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Clear all data"
            onClick={(e) => e.stopPropagation()}
            className="dizzi-sheet-enter theme-morph flex w-full flex-col items-center rounded-t-[30px] bg-[var(--dizzi-canvas)] px-6 pb-8 pt-6 text-center shadow-[0_-18px_46px_rgba(0,0,0,0.22)]"
          >
            <div className="h-1 w-10 rounded-full bg-[#D0CEC8] dark:bg-[#3A3A37]" />

            <div className="mt-6">
              <DizziCat size={108} mood="sad" inverted={settings.theme === 'dark'} />
            </div>

            <h3 className="mt-4 text-[22px] font-bold tracking-[-0.025em] text-[#111111] dark:text-[#F3F2EE]">
              Clear all data?
            </h3>

            <p className="mt-2 max-w-[300px] text-[14px] leading-relaxed text-[#767570] dark:text-[#8E8D88]">
              This deletes your entries, voice notes, pictures, reflections, favourites, and settings. This cannot be undone.
            </p>
            <p className="mt-1.5 text-[12px] text-[#8E8D88] dark:text-[#706F6A]">
              Your bundled daily quote pack stays safe.
            </p>

            {/* Press and hold 1.2s Delete all button */}
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              onContextMenu={(e) => e.preventDefault()}
              aria-label="Press and hold for 1.2 seconds to delete all data"
              className="relative mt-6 h-13 w-full select-none overflow-hidden rounded-full bg-[#E25838]/16 text-[15px] font-semibold text-[#E25838] transition-transform duration-150 active:scale-[0.98]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 origin-left bg-[#E25838]"
                style={{
                  transform: `scaleX(${holdProgress})`,
                  transition: holding ? 'none' : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
              <span
                className={`relative z-10 transition-colors duration-150 ${
                  holdProgress > 0.45 ? 'text-white' : 'text-[#E25838]'
                }`}
              >
                {holding ? 'Keep holding to delete' : 'Press and hold Delete all'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopHold();
                setShowClearSheet(false);
              }}
              className="dizzi-tap mt-3 h-11 w-full rounded-full text-[14px] font-medium text-[#767570] dark:text-[#8E8D88] hover:text-[#111111] dark:hover:text-[#F3F2EE]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
