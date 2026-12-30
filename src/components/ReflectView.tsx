import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Entry, Reflection, ReflectionDecision } from '../types';
import { formatEntryTypeLabel, formatRelativeAge } from '../utils/storage';
import { DizziCat } from './DizziCat';
import { VoicePlayer } from './VoicePlayer';

interface ReflectViewProps {
  entries: Entry[];
  focusedEntryId: string | null;
  isDark: boolean;
  onSaveReflection: (entryId: string, reflection: Reflection) => void;
  onClearFocused: () => void;
  onOpenEntry: (entry: Entry) => void;
}

const DECISIONS: { id: ReflectionDecision; label: string }[] = [
  { id: 'keep', label: 'Keep' },
  { id: 'grow', label: 'Grow' },
  { id: 'let_go', label: 'Let go' },
];

export function ReflectView({
  entries,
  focusedEntryId,
  isDark,
  onSaveReflection,
  onClearFocused,
  onOpenEntry,
}: ReflectViewProps) {
  const candidates = useMemo(() => {
    const sorted = [...entries].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    const oldFirst = sorted.filter((e) => e.type === 'idea' || e.type === 'thought');
    return oldFirst.length > 0 ? oldFirst : sorted;
  }, [entries]);

  const [cursor, setCursor] = useState(0);
  const [why, setWhy] = useState('');
  const [changed, setChanged] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [decision, setDecision] = useState<ReflectionDecision>('grow');
  const [savedNotice, setSavedNotice] = useState(false);
  const [latestReflectionId, setLatestReflectionId] = useState<string | null>(null);

  const activeEntry = useMemo(() => {
    if (focusedEntryId) {
      const found = entries.find((e) => e.id === focusedEntryId);
      if (found) return found;
    }
    if (candidates.length === 0) return null;
    return candidates[cursor % candidates.length];
  }, [candidates, cursor, entries, focusedEntryId]);

  const reflectionTimeline = useMemo(() => {
    const items: { entry: Entry; reflection: Reflection }[] = [];
    for (const entry of entries) {
      for (const reflection of entry.reflections) {
        items.push({ entry, reflection });
      }
    }
    return items.sort(
      (a, b) =>
        new Date(b.reflection.createdAt).getTime() - new Date(a.reflection.createdAt).getTime()
    );
  }, [entries]);

  const handleNextMemory = () => {
    onClearFocused();
    setCursor((c) => c + 1);
    setWhy('');
    setChanged('');
    setNextStep('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEntry) return;
    if (!why.trim() && !changed.trim() && !nextStep.trim()) return;

    const id = `ref-${Date.now()}`;
    const newRef: Reflection = {
      id,
      why: why.trim(),
      changed: changed.trim(),
      nextStep: nextStep.trim(),
      decision,
      createdAt: new Date().toISOString(),
    };
    onSaveReflection(activeEntry.id, newRef);
    setLatestReflectionId(id);
    setWhy('');
    setChanged('');
    setNextStep('');
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  if (!activeEntry) {
    return (
      <div className="dizzi-screen-enter flex min-h-[75vh] flex-col items-center justify-center px-8 pb-28 text-center">
        <DizziCat size={120} mood="sleeping" inverted={isDark} />
        <p className="mt-5 text-[20px] font-medium tracking-[-0.02em] text-[#111111] dark:text-[#F3F2EE]">
          Dizzi is waiting for memories.
        </p>
        <p className="mt-2 text-[14px] text-[#767570] dark:text-[#8E8D88]">
          Save a few thoughts and Dizzi will bring them back gently.
        </p>
      </div>
    );
  }

  return (
    <div className="dizzi-screen-enter pb-32">
      <header className="flex items-start justify-between px-6 pt-7">
        <div>
          <h1 className="text-[30px] font-bold leading-none tracking-[-0.03em] text-[#111111] dark:text-[#F3F2EE]">
            Reflect
          </h1>
          <p className="mt-1.5 text-[14px] text-[#767570] dark:text-[#8E8D88]">
            Dizzi found an old memory.
          </p>
        </div>

        <button
          type="button"
          onClick={handleNextMemory}
          aria-label="Show another old entry"
          className="dizzi-tap theme-morph inline-flex h-10 items-center gap-1.5 rounded-full bg-[#ECEAE3] dark:bg-[#222222] px-3.5 text-[13px] font-medium text-[#111111] dark:text-[#F3F2EE]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Another
        </button>
      </header>

      {/* Cat focus feeling: Dizzi with gentle head tilt + crossfading speech line */}
      <section className="mt-6 flex flex-col items-center px-6 text-center">
        <DizziCat
          size={98}
          mood={savedNotice ? 'saved' : 'memory'}
          inverted={isDark}
          tilt={savedNotice ? 0 : cursor % 2 === 0 ? -4 : 4}
        />
        <p
          key={savedNotice ? 'saved' : `prompt-${activeEntry.id}`}
          className="dizzi-crossfade mt-3 max-w-[280px] text-[18px] font-medium leading-snug tracking-[-0.015em] text-[#111111] dark:text-[#F3F2EE]"
        >
          {savedNotice
            ? 'Reflection saved quietly.'
            : 'I found an old idea. Still exciting?'}
        </p>
      </section>

      {/* Old entry card slides from right with slight 0.5deg rotation settling flat */}
      <section className="mt-5 px-6 overflow-x-clip">
        <button
          key={activeEntry.id}
          type="button"
          onClick={() => onOpenEntry(activeEntry)}
          className="dizzi-reflect-enter dizzi-door-tap theme-morph w-full rounded-[24px] bg-[#EFECE5] dark:bg-[#202020] p-5 text-left"
        >
          <div className="flex items-center justify-between text-[12px] text-[#767570] dark:text-[#8E8D88]">
            <span className="inline-flex items-center rounded-full border border-[#C8C6C0] dark:border-[#3A3A37] px-2.5 py-[3px] text-[11px] font-medium text-[#5F5E59] dark:text-[#A6A5A0]">
              {formatEntryTypeLabel(activeEntry.type)}
            </span>
            <span className="font-mono-dizzi">{formatRelativeAge(activeEntry.createdAt)}</span>
          </div>

          <p className="mt-3.5 text-[20px] font-normal leading-[1.35] tracking-[-0.02em] text-[#111111] dark:text-[#F3F2EE]">
            {activeEntry.text}
          </p>

          {activeEntry.photo && (
            <div className="mt-4 overflow-hidden rounded-2xl">
              <img
                src={activeEntry.photo}
                alt="Memory attachment"
                referrerPolicy="no-referrer"
                className="h-36 w-full object-cover"
              />
            </div>
          )}

          {activeEntry.voice && (
            <div className="mt-4">
              <VoicePlayer voice={activeEntry.voice} compact />
            </div>
          )}
        </button>
      </section>

      {/* Simple reflection prompts */}
      <form onSubmit={handleSave} className="mt-6 space-y-4 px-6">
        <div>
          <label className="block text-[13px] font-medium text-[#5F5E59] dark:text-[#A6A5A0]">
            Why did you save this?
          </label>
          <input
            type="text"
            value={why}
            onChange={(e) => setWhy(e.target.value)}
            placeholder="Write a quick line"
            className="theme-morph mt-1.5 w-full rounded-2xl bg-[#EFECE5] dark:bg-[#202020] px-4 py-3 text-[15px] text-[#111111] placeholder:text-[#9A9993] focus:outline-none focus:ring-2 focus:ring-[#E25838] dark:text-[#F3F2EE] dark:placeholder:text-[#5C5C57]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#5F5E59] dark:text-[#A6A5A0]">
            What changed?
          </label>
          <input
            type="text"
            value={changed}
            onChange={(e) => setChanged(e.target.value)}
            placeholder="Notice your perspective now"
            className="theme-morph mt-1.5 w-full rounded-2xl bg-[#EFECE5] dark:bg-[#202020] px-4 py-3 text-[15px] text-[#111111] placeholder:text-[#9A9993] focus:outline-none focus:ring-2 focus:ring-[#E25838] dark:text-[#F3F2EE] dark:placeholder:text-[#5C5C57]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#5F5E59] dark:text-[#A6A5A0]">
            Smallest next step?
          </label>
          <input
            type="text"
            value={nextStep}
            onChange={(e) => setNextStep(e.target.value)}
            placeholder="One tiny move"
            className="theme-morph mt-1.5 w-full rounded-2xl bg-[#EFECE5] dark:bg-[#202020] px-4 py-3 text-[15px] text-[#111111] placeholder:text-[#9A9993] focus:outline-none focus:ring-2 focus:ring-[#E25838] dark:text-[#F3F2EE] dark:placeholder:text-[#5C5C57]"
          />
        </div>

        {/* Keep / Grow / Let go */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {DECISIONS.map((item) => {
            const active = decision === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDecision(item.id)}
                className={`dizzi-tap h-11 rounded-full text-[13px] font-medium transition-colors duration-[220ms] ${
                  active
                    ? item.id === 'grow'
                      ? 'bg-[#E25838] text-white'
                      : 'bg-[#111111] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111]'
                    : 'bg-[#ECEAE3] text-[#5F5E59] dark:bg-[#202020] dark:text-[#A6A5A0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="submit"
          disabled={!why.trim() && !changed.trim() && !nextStep.trim()}
          className={`dizzi-tap h-12 w-full rounded-full text-[14px] font-semibold transition-all duration-[200ms] ${
            why.trim() || changed.trim() || nextStep.trim()
              ? 'bg-[#111111] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111]'
              : 'bg-[#DFDDD6] text-[#9A9993] dark:bg-[#242424] dark:text-[#5B5B56] cursor-not-allowed'
          }`}
        >
          Save reflection
        </button>
      </form>

      {/* Reflection saved timeline */}
      <section className="mt-10 px-6">
        <h2 className="border-b border-[var(--dizzi-hairline)] pb-3 text-[18px] font-bold tracking-[-0.02em] text-[#111111] dark:text-[#F3F2EE]">
          Reflection timeline
        </h2>

        {reflectionTimeline.length > 0 ? (
          <div className="mt-2 divide-y divide-[var(--dizzi-hairline)]">
            {reflectionTimeline.map(({ entry, reflection }) => (
              <div
                key={reflection.id}
                className={`py-4 ${
                  reflection.id === latestReflectionId ? 'dizzi-row-enter' : ''
                }`}
              >
                <div className="flex items-center justify-between text-[12px] text-[#767570] dark:text-[#8E8D88]">
                  <span className="font-semibold text-[#111111] dark:text-[#F3F2EE]">
                    {reflection.decision === 'let_go'
                      ? 'Let go'
                      : reflection.decision === 'grow'
                      ? 'Grow'
                      : 'Keep'}
                  </span>
                  <span className="font-mono-dizzi">{formatRelativeAge(reflection.createdAt)}</span>
                </div>
                <p className="mt-1.5 text-[14px] text-[#767570] dark:text-[#8E8D88] line-clamp-1">
                  {entry.text}
                </p>
                {reflection.why && (
                  <p className="mt-1.5 text-[15px] text-[#111111] dark:text-[#F3F2EE]">
                    {reflection.why}
                  </p>
                )}
                {reflection.nextStep && (
                  <p className="mt-1 text-[13px] text-[#E25838]">
                    Next: {reflection.nextStep}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="py-6 text-[14px] text-[#767570] dark:text-[#8E8D88]">
            No reflections saved yet.
          </p>
        )}
      </section>
    </div>
  );
}
