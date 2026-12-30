import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Heart,
  Image as ImageIcon,
  Mic,
  Smile,
  Square,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { CaptureDraft, Entry, EntryType, MoodType, VoiceNote } from '../types';
import { compressImageFile, formatDuration } from '../utils/storage';
import { haptic } from '../utils/native';
import { DizziCat } from './DizziCat';
import { VoicePlayer } from './VoicePlayer';

interface CaptureModalProps {
  draft: CaptureDraft;
  isDark: boolean;
  onClose: () => void;
  onSave: (entry: Entry) => void;
}

const ENTRY_TYPES: { id: EntryType; label: string }[] = [
  { id: 'idea', label: 'Idea' },
  { id: 'thought', label: 'Thought' },
  { id: 'quote', label: 'Quote' },
  { id: 'journal', label: 'Journal' },
];

const MOODS: MoodType[] = ['Calm', 'Curious', 'Focused', 'Restless', 'Hopeful', 'Grateful'];

export function CaptureModal({ draft, isDark, onClose, onSave }: CaptureModalProps) {
  const [type, setType] = useState<EntryType>(draft.type);
  const [text, setText] = useState(draft.text);
  const [quoteAuthor, setQuoteAuthor] = useState(draft.quoteAuthor ?? '');
  const [photo, setPhoto] = useState<string | undefined>(draft.photo);
  const [photoRemoving, setPhotoRemoving] = useState(false);
  const [voice, setVoice] = useState<VoiceNote | undefined>(draft.voice);
  const [tags, setTags] = useState<string[]>(draft.tags);
  const [tagInput, setTagInput] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [mood, setMood] = useState<MoodType>(draft.mood);
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [favourite, setFavourite] = useState(draft.favourite);
  const [heartPopKey, setHeartPopKey] = useState(0);
  const [createdAt] = useState(draft.createdAt);

  // Voice recording state
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [liveBars, setLiveBars] = useState<number[]>(Array(22).fill(18));

  // Choreography states
  const [closing, setClosing] = useState(false);
  const [savingPhase, setSavingPhase] = useState<'idle' | 'check' | 'saved'>('idle');
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textAreaRef = useRef<HTMLTextAreaElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const waveTimerRef = useRef<number | null>(null);
  const recordedBarsRef = useRef<number[]>([]);
  const recordSecondsRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (draft.startVoice) {
      startRecording();
    } else {
      window.setTimeout(() => textAreaRef.current?.focus(), 140);
    }

    // Track visualViewport so toolbar & Done pill glide above mobile keyboard
    const vv = window.visualViewport;
    const handleViewport = () => {
      if (!vv) return;
      const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboardOffset(offset);
    };
    vv?.addEventListener('resize', handleViewport);
    vv?.addEventListener('scroll', handleViewport);

    return () => {
      vv?.removeEventListener('resize', handleViewport);
      vv?.removeEventListener('scroll', handleViewport);
      cleanupRecordingTimers();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cleanupRecordingTimers = () => {
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (waveTimerRef.current) {
      window.clearInterval(waveTimerRef.current);
      waveTimerRef.current = null;
    }
  };

  const smoothClose = () => {
    if (recording) stopRecording();
    setClosing(true);
    window.setTimeout(() => onClose(), 220);
  };

  const startRecording = async () => { haptic('16');
    if (recording) return;
    setRecording(true);
    setRecordSeconds(0);
    recordSecondsRef.current = 0;
    recordedBarsRef.current = [];
    audioChunksRef.current = [];

    recordTimerRef.current = window.setInterval(() => {
      recordSecondsRef.current += 1;
      setRecordSeconds(recordSecondsRef.current);
    }, 1000);

    waveTimerRef.current = window.setInterval(() => {
      const nextHeight = Math.round(18 + Math.random() * 78);
      recordedBarsRef.current.push(nextHeight);
      setLiveBars((prev) => [...prev.slice(1), nextHeight]);
    }, 120);

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };
        recorder.start();
      }
    } catch {
      // Gracefully keep simulated waveform recording when mic unavailable
    }
  };

  const stopRecording = () => { haptic('12');
    if (!recording) return;
    cleanupRecordingTimers();
    setRecording(false);

    const finalDuration = Math.max(1, recordSecondsRef.current);
    const sampled =
      recordedBarsRef.current.length >= 12
        ? sampleArray(recordedBarsRef.current, 24)
        : Array.from({ length: 24 }, () => Math.round(20 + Math.random() * 70));

    const finishSave = (dataUrl?: string) => {
      setVoice({
        dataUrl,
        duration: finalDuration,
        waveform: sampled,
      });
    };

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      const recorder = mediaRecorderRef.current;
      recorder.onstop = () => {
        if (audioChunksRef.current.length > 0) {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.onloadend = () => {
            finishSave(typeof reader.result === 'string' ? reader.result : undefined);
          };
          reader.readAsDataURL(blob);
        } else {
          finishSave();
        }
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      };
      recorder.stop();
    } else {
      finishSave();
    }
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setPhotoRemoving(false);
      setPhoto(compressed);
    } catch {
      // Ignore failed file decode
    }
    e.target.value = '';
  };

  const handleRemovePhoto = () => {
    setPhotoRemoving(true);
    window.setTimeout(() => {
      setPhoto(undefined);
      setPhotoRemoving(false);
    }, 180);
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = tagInput.trim();
    if (cleaned && !tags.includes(cleaned)) {
      setTags((prev) => [...prev, cleaned]);
    }
    setTagInput('');
  };

  const canSave = text.trim().length > 0 || Boolean(photo) || Boolean(voice);

  const handleSave = () => {
    if (!canSave || savingPhase !== 'idle') return;
    const finalText =
      text.trim() ||
      (voice ? 'Voice note saved quietly.' : 'Photo moment saved.');

    const entry: Entry = {
      id: draft.id ?? `entry-${Date.now()}`,
      type,
      text: finalText,
      photo,
      voice,
      tags,
      mood,
      favourite,
      createdAt,
      reflections: [],
      quoteAuthor: type === 'quote' && quoteAuthor.trim() ? quoteAuthor.trim() : undefined,
    };

    // Done button compresses + checkmark draws, then Dizzi saved state glides down
    setSavingPhase('check');
    window.setTimeout(() => {
      setSavingPhase('saved');
    }, 260);
    window.setTimeout(() => {
      onSave(entry);
    }, 760);
  };

  const dateObj = new Date(createdAt);
  const dateDisplay = dateObj.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const activeTypeIdx = Math.max(
    0,
    ENTRY_TYPES.findIndex((t) => t.id === type)
  );

  // Origin styling when launched from a capture door
  const originStyle = draft.originCenter
    ? {
        transformOrigin: `${draft.originCenter.x}px ${draft.originCenter.y}px`,
      }
    : undefined;

  if (savingPhase === 'saved') {
    return (
      <div className="theme-morph fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col items-center justify-center bg-[var(--dizzi-canvas)] px-8 text-center dizzi-crossfade">
        <DizziCat size={128} mood="saved" inverted={isDark} />
        <p className="mt-5 text-[22px] font-semibold tracking-[-0.025em] text-[#111111] dark:text-[#F3F2EE]">
          Dizzi saved your {type}.
        </p>
        <p className="mt-1.5 text-[14px] text-[#767570] dark:text-[#8E8D88]">
          Stored offline in your vault.
        </p>
      </div>
    );
  }

  return (
    <div
      style={originStyle}
      className={`theme-morph fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-[var(--dizzi-canvas)] ${
        closing ? 'dizzi-sheet-exit' : 'dizzi-sheet-enter'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Capture entry"
    >
      {/* Top close, date, mini Dizzi tucked corner & favourite */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <button
          type="button"
          onClick={smoothClose}
          aria-label="Close capture"
          className="dizzi-tap flex h-11 w-11 -ml-2 items-center justify-center rounded-full text-[#111111] dark:text-[#F3F2EE] hover:bg-[#EAE8E1] dark:hover:bg-[#242424]"
        >
          <X className="h-5 w-5" strokeWidth={1.8} />
        </button>

        <div className="flex items-center gap-2">
          <DizziCat size={30} mood={recording ? 'listening' : 'waiting'} inverted={isDark} />
          <span className="font-mono-dizzi text-[12px] text-[#767570] dark:text-[#8E8D88]">
            {dateDisplay}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setFavourite((f) => {
              const next = !f;
              if (next) setHeartPopKey((k) => k + 1);
              return next;
            });
          }}
          aria-label={favourite ? 'Remove favourite' : 'Mark favourite'}
          className="dizzi-tap flex h-11 w-11 -mr-2 items-center justify-center rounded-full hover:bg-[#EAE8E1] dark:hover:bg-[#242424]"
        >
          <Heart
            key={heartPopKey}
            className={`h-5 w-5 transition-colors duration-200 ${
              favourite
                ? 'dizzi-heart-pop fill-[#E25838] text-[#E25838]'
                : 'text-[#767570] dark:text-[#8E8D88]'
            }`}
            strokeWidth={1.7}
          />
        </button>
      </div>

      {/* Type selector chips with sliding active pill */}
      <div className="px-5 pb-3">
        <div className="theme-morph relative grid grid-cols-4 rounded-full bg-[#ECEAE3] dark:bg-[#222222] p-1">
          <div
            aria-hidden="true"
            className="theme-morph absolute bottom-1 left-1 top-1 w-[calc((100%-8px)/4)] rounded-full bg-[#111111] dark:bg-[#F3F2EE] transition-transform duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: `translate3d(${activeTypeIdx * 100}%, 0, 0)`,
            }}
          />
          {ENTRY_TYPES.map((item) => {
            const active = item.id === type;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setType(item.id)}
                className={`relative z-10 h-9 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors duration-[220ms] ${
                  active
                    ? 'text-[#F7F6F2] dark:text-[#111111]'
                    : 'text-[#5F5E59] dark:text-[#A6A5A0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Writing-first scrollable body */}
      <div className="flex-1 overflow-y-auto px-6 pt-3 pb-6">
        <textarea
          ref={textAreaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            type === 'idea'
              ? 'What do you want to build?'
              : type === 'quote'
              ? 'Write the line worth keeping.'
              : type === 'journal'
              ? 'Today, honestly.'
              : 'Drop what is on your mind.'
          }
          rows={6}
          className="dizzi-crossfade w-full resize-none border-none bg-transparent text-[25px] font-normal leading-[1.35] tracking-[-0.025em] text-[#111111] placeholder:text-[#B5B4AE] focus:outline-none dark:text-[#F3F2EE] dark:placeholder:text-[#555550]"
        />

        {type === 'quote' && (
          <input
            type="text"
            value={quoteAuthor}
            onChange={(e) => setQuoteAuthor(e.target.value)}
            placeholder="Author"
            className="dizzi-crossfade mt-2 w-full border-b border-[var(--dizzi-hairline)] bg-transparent pb-2 text-[15px] text-[#5F5E59] placeholder:text-[#A6A5A0] focus:border-[#111111] focus:outline-none dark:text-[#C5C4BE] dark:placeholder:text-[#5A5A55] dark:focus:border-[#F3F2EE]"
          />
        )}

        {/* Tags display */}
        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {tags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTags((prev) => prev.filter((item) => item !== t))}
                className="dizzi-crossfade dizzi-tap inline-flex items-center gap-1 rounded-full border border-[#C8C6C0] dark:border-[#3A3A37] px-3 py-1 text-[12px] text-[#5F5E59] dark:text-[#A6A5A0]"
              >
                {t}
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}

        {/* Active Tag input drawer */}
        {showTagInput && (
          <form onSubmit={handleAddTag} className="dizzi-crossfade mt-4 flex items-center gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="Add tag"
              autoFocus
              className="h-10 flex-1 rounded-full bg-[#ECEAE3] dark:bg-[#222222] px-4 text-[14px] text-[#111111] placeholder:text-[#8E8D88] focus:outline-none dark:text-[#F3F2EE]"
            />
            <button
              type="submit"
              className="dizzi-tap h-10 rounded-full bg-[#111111] dark:bg-[#F3F2EE] px-4 text-[13px] font-medium text-[#F7F6F2] dark:text-[#111111]"
            >
              Add
            </button>
          </form>
        )}

        {/* Active Mood picker */}
        {showMoodPicker && (
          <div className="dizzi-crossfade mt-4 flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMood(m);
                  setShowMoodPicker(false);
                }}
                className={`dizzi-tap h-8 rounded-full px-3.5 text-[12px] font-medium ${
                  mood === m
                    ? 'bg-[#E25838] text-white'
                    : 'bg-[#ECEAE3] text-[#5F5E59] dark:bg-[#222222] dark:text-[#A6A5A0]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        )}

        {/* Picture preview with expand/shrink transitions */}
        {photo && (
          <div
            className={`relative mt-5 overflow-hidden rounded-2xl bg-[#EAE8E1] dark:bg-[#202020] transition-all duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              photoRemoving ? 'opacity-0 scale-95' : 'dizzi-detail-zoom opacity-100 scale-100'
            }`}
          >
            <img
              src={photo}
              alt="Attached memory"
              referrerPolicy="no-referrer"
              className="max-h-64 w-full object-cover"
            />
            <button
              type="button"
              onClick={handleRemovePhoto}
              aria-label="Remove picture"
              className="dizzi-tap absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#111111]/80 text-white backdrop-blur-sm"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Live Voice Recording Studio */}
        {recording && (
          <div className="dizzi-crossfade mt-5 flex items-center gap-3 rounded-2xl bg-[#141414] dark:bg-[#222222] px-4 py-3.5 text-[#F7F6F2]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E25838] dizzi-rec-pulse" />
            <span className="font-mono-dizzi text-[13px] tabular-nums shrink-0">
              {formatDuration(recordSeconds)}
            </span>
            <div className="flex flex-1 items-center gap-[3px] h-8">
              {liveBars.map((bar, idx) => (
                <span
                  key={idx}
                  className="flex-1 rounded-full bg-[#F7F6F2]/80 transition-all duration-[110ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
                  style={{ height: `${bar}%` }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={stopRecording}
              aria-label="Stop recording"
              className="dizzi-tap flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E25838] text-white"
            >
              <Square className="h-4 w-4 fill-white" />
            </button>
          </div>
        )}

        {/* Recorded voice playback */}
        {!recording && voice && (
          <div className="dizzi-crossfade mt-5 flex items-center gap-2">
            <div className="flex-1">
              <VoicePlayer voice={voice} />
            </div>
            <button
              type="button"
              onClick={() => setVoice(undefined)}
              aria-label="Delete voice note"
              className="dizzi-tap flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ECEAE3] dark:bg-[#222222] text-[#767570] hover:text-[#E25838]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom capture toolbar with staggered 40ms rise + keyboard-safe offset */}
      <div
        className="theme-morph border-t border-[var(--dizzi-hairline)] bg-[var(--dizzi-canvas)] px-5 pb-6 pt-3 transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: keyboardOffset > 0 ? `translate3d(0, -${keyboardOffset}px, 0)` : undefined,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach picture"
              style={{ animationDelay: '0ms' }}
              className="dizzi-stagger-up dizzi-tap flex h-11 w-11 items-center justify-center rounded-full text-[#4D4C47] dark:text-[#C5C4BE] hover:bg-[#ECEAE3] dark:hover:bg-[#242424]"
            >
              <ImageIcon className="h-5 w-5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => setShowTagInput((v) => !v)}
              aria-label="Add tag"
              style={{ animationDelay: '40ms' }}
              className={`dizzi-stagger-up dizzi-tap flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#ECEAE3] dark:hover:bg-[#242424] ${
                showTagInput ? 'text-[#E25838]' : 'text-[#4D4C47] dark:text-[#C5C4BE]'
              }`}
            >
              <Tag className="h-5 w-5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => setShowMoodPicker((v) => !v)}
              aria-label="Choose mood"
              style={{ animationDelay: '80ms' }}
              className="dizzi-stagger-up dizzi-tap flex h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-[#4D4C47] dark:text-[#C5C4BE] hover:bg-[#ECEAE3] dark:hover:bg-[#242424]"
            >
              <Smile className="h-5 w-5" strokeWidth={1.7} />
              <span>{mood}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              aria-label={recording ? 'Stop voice recording' : 'Record voice'}
              style={{ animationDelay: '120ms' }}
              className={`dizzi-stagger-up dizzi-tap flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                recording
                  ? 'bg-[#E25838] text-white'
                  : 'bg-[#ECEAE3] dark:bg-[#242424] text-[#111111] dark:text-[#F3F2EE]'
              }`}
            >
              {recording ? (
                <Square className="h-4 w-4 fill-white" />
              ) : (
                <Mic className="h-5 w-5" strokeWidth={1.8} />
              )}
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={!canSave || savingPhase !== 'idle'}
              style={{ animationDelay: '160ms' }}
              className={`dizzi-stagger-up flex h-11 min-w-[78px] items-center justify-center rounded-full px-6 text-[14px] font-semibold transition-all duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                savingPhase === 'check'
                  ? 'scale-95 bg-[#E25838] text-white'
                  : canSave
                  ? 'bg-[#111111] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111] active:scale-[0.96]'
                  : 'bg-[#DFDDD6] text-[#9E9D97] dark:bg-[#262626] dark:text-[#5E5D58] cursor-not-allowed'
              }`}
            >
              {savingPhase === 'check' ? (
                <Check className="dizzi-check-path h-5 w-5" strokeWidth={2.5} />
              ) : (
                'Done'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function sampleArray(arr: number[], targetLength: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < targetLength; i++) {
    const idx = Math.floor((i / targetLength) * arr.length);
    result.push(arr[idx]);
  }
  return result;
}
