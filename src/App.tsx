/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { DizziCat } from './components/DizziCat';
import { haptic, syncNotifications } from './utils/native';
import { BottomNav } from './components/BottomNav';
import { CalendarView } from './components/CalendarView';
import { CaptureModal } from './components/CaptureModal';
import { EntryDetailSheet } from './components/EntryDetailSheet';
import { HomeView } from './components/HomeView';
import { MeView } from './components/MeView';
import { ReflectView } from './components/ReflectView';
import { VaultView } from './components/VaultView';
import { WidgetsView } from './components/WidgetsView';
import { CURATED_QUOTES, DEFAULT_SETTINGS, createSeedEntries } from './data/seed';
import {
  CaptureDraft,
  CuratedQuote,
  DizziSettings,
  Entry,
  EntryType,
  Reflection,
  TabRoute,
} from './types';
import {
  clearAllDizziData,
  loadEntries,
  loadSavedQuoteIds,
  loadSettings,
  saveEntries,
  saveSavedQuoteIds,
  saveSettings,
} from './utils/storage';

export default function App() {
  const [entries, setEntries] = useState<Entry[]>(() => loadEntries());
  const [settings, setSettings] = useState<DizziSettings>(() => loadSettings());
  const [savedQuoteIds, setSavedQuoteIds] = useState<string[]>(() => loadSavedQuoteIds());
  const [activeTab, setActiveTab] = useState<TabRoute>('home');
  const [showWidgets, setShowWidgets] = useState(false);
  // Splash: gentle intro, then fade and morph into home. Total under 1.2s.
  const [splash, setSplash] = useState(true);
  const [splashLeaving, setSplashLeaving] = useState(false);
  useEffect(() => {
    const leave = window.setTimeout(() => setSplashLeaving(true), 780);
    const gone = window.setTimeout(() => setSplash(false), 1120);
    return () => { window.clearTimeout(leave); window.clearTimeout(gone); };
  }, []);

  const [captureDraft, setCaptureDraft] = useState<CaptureDraft | null>(null);
  const [detailEntryId, setDetailEntryId] = useState<string | null>(null);
  const [reflectEntryId, setReflectEntryId] = useState<string | null>(null);

  // Motion choreography state
  const [recentSaveId, setRecentSaveId] = useState<string | null>(null);
  const [recentSavePulse, setRecentSavePulse] = useState(0);
  const [undoItem, setUndoItem] = useState<Entry | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const [freshToast, setFreshToast] = useState<string | null>(null);
  const freshToastTimerRef = useRef<number | null>(null);

  // Sync dark mode class on <html> and native Android system bars
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    document.documentElement.classList.toggle('fluid-cat-off', !settings.labsMotion);
    (window as any).DizziAndroid?.setDarkMode?.(settings.theme === 'dark');
  }, [settings.theme, settings.labsMotion]);

  // Android widget deep link: ?capture=voice opens idea capture recording.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab') as TabRoute | null;
    if (tab) setActiveTab(tab);
    if (params.get('capture')) {
      const type = (params.get('type') as EntryType) || 'idea';
      setCaptureDraft({
        type,
        text: '',
        tags: [],
        mood: 'Calm',
        favourite: false,
        createdAt: new Date().toISOString(),
        startVoice: params.get('capture') === 'voice',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Native back button: close overlay first, then return home.
  useEffect(() => {
    (window as any).__dizziBack = () => {
      if (captureDraft) { setCaptureDraft(null); return true; }
      if (detailEntryId) { setDetailEntryId(null); return true; }
      if (showWidgets) { setShowWidgets(false); return true; }
      if (activeTab !== 'home') { setActiveTab('home'); return true; }
      return false;
    };
  }, [captureDraft, detailEntryId, showWidgets, activeTab]);

  // Persist data to localStorage
  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveSavedQuoteIds(savedQuoteIds);
  }, [savedQuoteIds]);

  // Escape closes active overlay
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (captureDraft) setCaptureDraft(null);
        else if (detailEntryId) setDetailEntryId(null);
        else if (showWidgets) setShowWidgets(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [captureDraft, detailEntryId, showWidgets]);

  // Rotate daily quote deterministically by day-of-year and selected categories
  const dailyQuote = useMemo<CuratedQuote>(() => {
    const pool = CURATED_QUOTES.filter((q) =>
      settings.quoteCategories.includes(q.category)
    );
    const activePool = pool.length > 0 ? pool : CURATED_QUOTES;
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - startOfYear.getTime();
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
    return activePool[dayOfYear % activePool.length];
  }, [settings.quoteCategories]);

  useEffect(() => { syncNotifications(settings, dailyQuote); }, [settings.notificationsEnabled, settings.randomNudges, settings.dailyQuoteTime, dailyQuote]);

  const detailEntry = useMemo(
    () => (detailEntryId ? entries.find((e) => e.id === detailEntryId) ?? null : null),
    [detailEntryId, entries]
  );

  const openCapture = (
    type: EntryType = 'thought',
    options?: {
      text?: string;
      date?: Date;
      startVoice?: boolean;
      edit?: Entry;
      originRect?: DOMRect;
    }
  ) => {
    const originCenter = options?.originRect
      ? {
          x: Math.round(options.originRect.left + options.originRect.width / 2),
          y: Math.round(options.originRect.top + options.originRect.height / 2),
        }
      : undefined;

    if (options?.edit) {
      const e = options.edit;
      setCaptureDraft({
        id: e.id,
        type: e.type,
        text: e.text,
        photo: e.photo,
        voice: e.voice,
        tags: [...e.tags],
        mood: e.mood,
        favourite: e.favourite,
        createdAt: e.createdAt,
        quoteAuthor: e.quoteAuthor,
        originCenter,
      });
      return;
    }

    const baseDate = options?.date ? new Date(options.date) : new Date();
    if (options?.date) {
      const now = new Date();
      baseDate.setHours(now.getHours(), now.getMinutes(), 0, 0);
    }

    setCaptureDraft({
      type,
      text: options?.text ?? '',
      tags: [],
      mood: 'Calm',
      favourite: false,
      createdAt: baseDate.toISOString(),
      startVoice: options?.startVoice,
      originCenter,
    });
  };

  const handleSaveEntry = (saved: Entry) => {
    setEntries((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      if (exists) {
        const nowIso = new Date().toISOString();
        return prev.map((item) =>
          item.id === saved.id
            ? {
                ...saved,
                createdAt: item.createdAt,
                updatedAt: nowIso,
                reflections: item.reflections,
                completed: item.completed,
              }
            : item
        );
      }
      return [saved, ...prev];
    });
    setRecentSaveId(saved.id);
    setRecentSavePulse((n) => n + 1);
    haptic('18');
    setCaptureDraft(null);
    setDetailEntryId(null);
    setActiveTab('home');
  };

  const handleToggleCheck = (id: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, completed: !e.completed } : e))
    );
  };

  const handleToggleFavourite = (id: string) => {
    haptic('12');
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, favourite: !e.favourite } : e))
    );
  };

  const handleDeleteEntry = (id: string) => {
    const removed = entries.find((e) => e.id === id) ?? null;
    setEntries((prev) => prev.filter((e) => e.id !== id));
    setDetailEntryId(null);
    if (reflectEntryId === id) setReflectEntryId(null);

    if (removed) {
      setUndoItem(removed);
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => {
        setUndoItem(null);
      }, 4000);
    }
  };

  const handleUndoDelete = () => {
    if (!undoItem) return;
    setEntries((prev) => [undoItem, ...prev]);
    setRecentSaveId(undoItem.id);
    setUndoItem(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  const handleSaveReflection = (entryId: string, reflection: Reflection) => {
    haptic(reflection.decision === 'grow' ? '14,40,14' : '14');
    const nowIso = new Date().toISOString();
    setEntries((prev) =>
      prev.map((e) =>
        e.id === entryId
          ? { ...e, updatedAt: nowIso, reflections: [reflection, ...e.reflections] }
          : e
      )
    );
  };

  const handleSaveDailyQuote = (quote: CuratedQuote) => {
    if (savedQuoteIds.includes(quote.id)) return;
    setSavedQuoteIds((prev) => [...prev, quote.id]);
    const quoteEntry: Entry = {
      id: `quote-${quote.id}-${Date.now()}`,
      type: 'quote',
      text: quote.text,
      quoteAuthor: quote.author,
      quoteCategory: quote.category,
      tags: [quote.category],
      mood: 'Calm',
      favourite: true,
      createdAt: new Date().toISOString(),
      reflections: [],
    };
    setEntries((prev) => [quoteEntry, ...prev]);
    setRecentSaveId(quoteEntry.id);
    setRecentSavePulse((n) => n + 1);
  };

  const handleReflectQuote = (quote: CuratedQuote) => {
    openCapture('thought', {
      text: `“${quote.text}”\n\n`,
    });
  };

  const handleUpdateSettings = (partial: Partial<DizziSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const handleClearAllData = () => {
    (window as any).DizziAndroid?.syncNotifications?.(false, false, '08:00', '', '');
    clearAllDizziData();
    setEntries([]);
    setSettings(DEFAULT_SETTINGS);
    setSavedQuoteIds([]);
    setRecentSaveId(null);
    setReflectEntryId(null);
    setDetailEntryId(null);
    setCaptureDraft(null);
    setUndoItem(null);
    setShowWidgets(false);
    setActiveTab('home');
    setFreshToast('Fresh start. Dizzi is ready.');
    if (freshToastTimerRef.current) window.clearTimeout(freshToastTimerRef.current);
    freshToastTimerRef.current = window.setTimeout(() => {
      setFreshToast(null);
    }, 3400);
  };

  const handleTabChange = (tab: TabRoute) => {
    haptic('10');
    setShowWidgets(false);
    setActiveTab(tab);
  };

  const isDark = settings.theme === 'dark';

  return (
    <div className="theme-morph min-h-screen w-full bg-[var(--dizzi-backdrop)]">
      {/* Mobile-first max 430px centered shell on soft grey desktop backdrop */}
      <main className="theme-morph relative mx-auto min-h-screen w-full max-w-[430px] overflow-x-hidden bg-[var(--dizzi-canvas)] text-[var(--dizzi-ink)] shadow-[0_0_55px_rgba(0,0,0,0.06)] dark:shadow-[0_0_70px_rgba(0,0,0,0.45)]">
        {showWidgets ? (
          <WidgetsView
            dailyQuote={dailyQuote}
            widgetStyle={settings.widgetStyle}
            isDark={isDark}
            onBack={() => setShowWidgets(false)}
            onChangeStyle={(style) => handleUpdateSettings({ widgetStyle: style })}
            onQuickVoice={() => {
              setShowWidgets(false);
              openCapture('idea', { startVoice: true });
            }}
            onQuickReflect={() => {
              setShowWidgets(false);
              handleReflectQuote(dailyQuote);
            }}
          />
        ) : activeTab === 'home' ? (
          <HomeView
            entries={entries}
            dailyQuote={dailyQuote}
            savedQuoteIds={savedQuoteIds}
            recentSaveId={recentSaveId}
            recentSavePulse={recentSavePulse}
            settings={settings}
            onOpenCapture={(type, opts) => openCapture(type, opts)}
            onOpenEntry={(entry) => setDetailEntryId(entry.id)}
            onToggleCheck={handleToggleCheck}
            onGoCalendar={() => setActiveTab('calendar')}
            onSaveDailyQuote={handleSaveDailyQuote}
            onReflectQuote={handleReflectQuote}
          />
        ) : activeTab === 'vault' ? (
          <VaultView
            entries={entries}
            isDark={isDark}
            onOpenEntry={(entry) => setDetailEntryId(entry.id)}
            onOpenCapture={(type) => openCapture(type)}
            onToggleCheck={handleToggleCheck}
          />
        ) : activeTab === 'reflect' ? (
          <ReflectView
            entries={entries}
            focusedEntryId={reflectEntryId}
            isDark={isDark}
            onSaveReflection={handleSaveReflection}
            onClearFocused={() => setReflectEntryId(null)}
            onOpenEntry={(entry) => setDetailEntryId(entry.id)}
          />
        ) : activeTab === 'calendar' ? (
          <CalendarView
            entries={entries}
            onOpenEntry={(entry) => setDetailEntryId(entry.id)}
            onAddOnDate={(date) => openCapture('journal', { date })}
            onToggleCheck={handleToggleCheck}
          />
        ) : (
          <MeView
            entries={entries}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onOpenWidgets={() => setShowWidgets(true)}
            onImportEntries={(imported) => setEntries(imported)}
            onResetSeed={() => {
              setEntries(createSeedEntries());
              setSavedQuoteIds([]);
            }}
            onClearAllData={handleClearAllData}
          />
        )}

        {splash && (
          <div
            aria-hidden="true"
            className={`dizzi-splash fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col items-center justify-center bg-[#F7F6F2] dark:bg-[#171717] ${splashLeaving ? 'dizzi-splash-leaving' : ''}`}
          >
            <div className="dizzi-splash-cat">
              <DizziCat size={150} mood="waiting" inverted={isDark} intro={settings.labsMotion} />
            </div>
            <p className="mt-2 text-[34px] font-bold tracking-[-0.04em] text-[#111111] dark:text-[#F3F2EE]" aria-label="Dizzi.">
              {'Dizzi'.split('').map((letter, i) => (
                <span key={i} className="dizzi-splash-letter" style={{ animationDelay: `${180 + i * 55}ms` }}>{letter}</span>
              ))}
              <span className="dizzi-splash-dot text-[#E25838]">.</span>
            </p>
            <p className="dizzi-splash-tagline mt-1 font-mono-dizzi text-[11px] uppercase tracking-[0.22em] text-[#8E8D88]">Less but better</p>
          </div>
        )}
        {/* Fresh start toast */}
        {freshToast && (
          <div className="dizzi-toast-in fixed bottom-24 left-1/2 z-50 whitespace-nowrap rounded-full bg-[#111111] dark:bg-[#F3F2EE] px-5 py-2.5 text-[13px] font-medium text-[#F7F6F2] dark:text-[#111111] shadow-[0_12px_30px_rgba(0,0,0,0.28)]">
            {freshToast}
          </div>
        )}

        {/* Undo delete sliding black pill toast */}
        {undoItem && (
          <div className="dizzi-toast-in fixed bottom-24 left-1/2 z-50 flex items-center gap-4 rounded-full bg-[#111111] dark:bg-[#F3F2EE] px-5 py-2.5 text-[13px] text-[#F7F6F2] dark:text-[#111111] shadow-[0_12px_30px_rgba(0,0,0,0.28)]">
            <span>Entry deleted</span>
            <button
              type="button"
              onClick={handleUndoDelete}
              className="dizzi-tap font-semibold text-[#E25838]"
            >
              Undo
            </button>
          </div>
        )}

        {/* Bottom floating black pill navigation */}
        {!captureDraft && !detailEntry && !showWidgets && (
          <BottomNav active={activeTab} onChange={handleTabChange} />
        )}

        {/* Entry Detail Sheet */}
        {detailEntry && !captureDraft && (
          <EntryDetailSheet
            entry={detailEntry}
            onClose={() => setDetailEntryId(null)}
            onToggleFavourite={handleToggleFavourite}
            onEdit={(entry) => {
              setDetailEntryId(null);
              openCapture(entry.type, { edit: entry });
            }}
            onReflect={(entry) => {
              setDetailEntryId(null);
              setReflectEntryId(entry.id);
              setActiveTab('reflect');
            }}
            onDelete={handleDeleteEntry}
          />
        )}

        {/* Writing-first Capture Modal */}
        {captureDraft && (
          <CaptureModal
            draft={captureDraft}
            isDark={isDark}
            onClose={() => setCaptureDraft(null)}
            onSave={handleSaveEntry}
          />
        )}
      </main>
    </div>
  );
}
