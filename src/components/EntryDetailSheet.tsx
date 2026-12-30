import { useState } from 'react';
import { Edit3, Heart, RotateCcw, Trash2, X } from 'lucide-react';
import { Entry } from '../types';
import {
  formatEntryTypeLabel,
  formatRelativeAge,
  formatShortTime,
} from '../utils/storage';
import { VoicePlayer } from './VoicePlayer';

interface EntryDetailSheetProps {
  entry: Entry;
  onClose: () => void;
  onToggleFavourite: (id: string) => void;
  onEdit: (entry: Entry) => void;
  onReflect: (entry: Entry) => void;
  onDelete: (id: string) => void;
}

const DECISION_LABELS: Record<string, string> = {
  keep: 'Keep',
  grow: 'Grow',
  let_go: 'Let go',
};

export function EntryDetailSheet({
  entry,
  onClose,
  onToggleFavourite,
  onEdit,
  onReflect,
  onDelete,
}: EntryDetailSheetProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [closing, setClosing] = useState(false);
  const [heartKey, setHeartKey] = useState(0);

  const smoothClose = () => {
    setClosing(true);
    window.setTimeout(() => onClose(), 220);
  };

  const dateStr = new Date(entry.createdAt).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div
      className={`theme-morph fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-[var(--dizzi-canvas)] ${
        closing ? 'dizzi-sheet-exit' : 'dizzi-detail-zoom'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Entry detail"
    >
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <button
          type="button"
          onClick={smoothClose}
          aria-label="Close detail"
          className="dizzi-tap flex h-11 w-11 -ml-2 items-center justify-center rounded-full text-[#111111] dark:text-[#F3F2EE] hover:bg-[#ECEAE3] dark:hover:bg-[#242424]"
        >
          <X className="h-5 w-5" strokeWidth={1.8} />
        </button>

        <span className="font-mono-dizzi text-[12px] text-[#767570] dark:text-[#8E8D88]">
          {formatRelativeAge(entry.updatedAt ?? entry.createdAt)}
        </span>

        <button
          type="button"
          onClick={() => {
            if (!entry.favourite) setHeartKey((k) => k + 1);
            onToggleFavourite(entry.id);
          }}
          aria-label={entry.favourite ? 'Remove favourite' : 'Favourite entry'}
          className="dizzi-tap flex h-11 w-11 -mr-2 items-center justify-center rounded-full hover:bg-[#ECEAE3] dark:hover:bg-[#242424]"
        >
          <Heart
            key={heartKey}
            className={`h-5 w-5 transition-colors duration-200 ${
              entry.favourite
                ? 'dizzi-heart-pop fill-[#E25838] text-[#E25838]'
                : 'text-[#767570] dark:text-[#8E8D88]'
            }`}
            strokeWidth={1.7}
          />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-8 pt-2">
        <div
          style={{ animationDelay: '30ms' }}
          className="dizzi-stagger-up flex items-center gap-2 text-[13px] text-[#767570] dark:text-[#8E8D88]"
        >
          <span className="inline-flex items-center rounded-full border border-[#C8C6C0] dark:border-[#3A3A37] px-2.5 py-[3px] text-[11px] font-medium text-[#5F5E59] dark:text-[#A6A5A0]">
            {formatEntryTypeLabel(entry.type)}
          </span>
          {entry.updatedAt && entry.updatedAt !== entry.createdAt && (
            <span className="text-[11px] font-semibold text-[#E25838]">Updated</span>
          )}
          <span aria-hidden="true">·</span>
          <span>{entry.mood}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-dizzi text-[12px] tabular-nums">
            {formatShortTime(entry.updatedAt ?? entry.createdAt)}
          </span>
        </div>

        <p
          style={{ animationDelay: '65ms' }}
          className="dizzi-stagger-up mt-5 text-[24px] font-normal leading-[1.38] tracking-[-0.025em] text-[#111111] dark:text-[#F3F2EE]"
        >
          {entry.text}
        </p>

        {entry.quoteAuthor && (
          <p
            style={{ animationDelay: '95ms' }}
            className="dizzi-stagger-up mt-3 text-[15px] text-[#767570] dark:text-[#8E8D88]"
          >
            {entry.quoteAuthor}
          </p>
        )}

        <p
          style={{ animationDelay: '115ms' }}
          className="dizzi-stagger-up mt-3 text-[13px] text-[#8E8D88] dark:text-[#706F6A]"
        >
          {dateStr}
        </p>

        {entry.photo && (
          <div className="dizzi-detail-zoom mt-6 overflow-hidden rounded-[22px] bg-[#EAE8E1] dark:bg-[#202020]">
            <img
              src={entry.photo}
              alt="Entry attachment"
              referrerPolicy="no-referrer"
              className="w-full object-cover"
            />
          </div>
        )}

        {entry.voice && (
          <div className="mt-5">
            <VoicePlayer voice={entry.voice} />
          </div>
        )}

        {entry.tags.length > 0 && (
          <div
            style={{ animationDelay: '150ms' }}
            className="dizzi-stagger-up mt-5 flex flex-wrap gap-2"
          >
            {entry.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#EEECE6] dark:bg-[#202020] px-3 py-1 text-[12px] text-[#5F5E59] dark:text-[#A6A5A0]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {entry.reflections.length > 0 && (
          <div className="dizzi-stagger-up mt-8 border-t border-[var(--dizzi-hairline)] pt-6">
            <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[#111111] dark:text-[#F3F2EE]">
              Reflections
            </h3>
            <div className="mt-4 space-y-4">
              {entry.reflections.map((ref) => (
                <div
                  key={ref.id}
                  className="theme-morph rounded-2xl bg-[#EEECE6] dark:bg-[#202020] p-4"
                >
                  <div className="flex items-center justify-between text-[12px] text-[#767570] dark:text-[#8E8D88]">
                    <span className="font-semibold text-[#111111] dark:text-[#F3F2EE]">
                      {DECISION_LABELS[ref.decision] ?? 'Keep'}
                    </span>
                    <span className="font-mono-dizzi">{formatRelativeAge(ref.createdAt)}</span>
                  </div>
                  {ref.why && (
                    <p className="mt-2 text-[14px] text-[#3F3E3A] dark:text-[#D5D4CE]">
                      {ref.why}
                    </p>
                  )}
                  {ref.changed && (
                    <p className="mt-1 text-[13px] text-[#767570] dark:text-[#8E8D88]">
                      Changed: {ref.changed}
                    </p>
                  )}
                  {ref.nextStep && (
                    <p className="mt-1 text-[13px] text-[#E25838]">
                      Next: {ref.nextStep}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom action bar */}
      <div className="theme-morph border-t border-[var(--dizzi-hairline)] bg-[var(--dizzi-canvas)] px-6 pb-6 pt-3">
        {confirmDelete ? (
          <div className="dizzi-crossfade flex items-center justify-between gap-3">
            <span className="text-[14px] text-[#767570] dark:text-[#8E8D88]">
              Delete this entry?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="dizzi-tap h-10 rounded-full bg-[#ECEAE3] dark:bg-[#242424] px-4 text-[13px] font-medium text-[#111111] dark:text-[#F3F2EE]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setClosing(true);
                  window.setTimeout(() => onDelete(entry.id), 180);
                }}
                className="dizzi-tap h-10 rounded-full bg-[#E25838] px-4 text-[13px] font-semibold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onReflect(entry)}
              className="dizzi-tap inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#111111] dark:bg-[#F3F2EE] text-[14px] font-medium text-[#F7F6F2] dark:text-[#111111]"
            >
              <RotateCcw className="h-4 w-4" />
              Reflect
            </button>
            <button
              type="button"
              onClick={() => onEdit(entry)}
              aria-label="Edit entry"
              className="dizzi-tap flex h-11 w-11 items-center justify-center rounded-full bg-[#ECEAE3] dark:bg-[#242424] text-[#111111] dark:text-[#F3F2EE]"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label="Delete entry"
              className="dizzi-tap flex h-11 w-11 items-center justify-center rounded-full bg-[#ECEAE3] dark:bg-[#242424] text-[#767570] hover:text-[#E25838]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
