import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { VoiceNote } from '../types';
import { formatDuration } from '../utils/storage';

interface VoicePlayerProps {
  voice: VoiceNote;
  compact?: boolean;
}

export function VoicePlayer({ voice, compact = false }: VoicePlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const stopPlayback = () => {
    setPlaying(false);
    setProgress(0);
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) {
      setPlaying(false);
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }

    if (voice.dataUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(voice.dataUrl);
        audioRef.current.onended = stopPlayback;
        audioRef.current.ontimeupdate = () => {
          if (audioRef.current && audioRef.current.duration) {
            setProgress(audioRef.current.currentTime / audioRef.current.duration);
          }
        };
      }
      audioRef.current.play().catch(() => {
        // Fallback to visual timer playback if audio playback blocked
        startSimulatedTimer();
      });
      setPlaying(true);
    } else {
      startSimulatedTimer();
    }
  };

  const startSimulatedTimer = () => {
    setPlaying(true);
    const totalMs = Math.max(1500, voice.duration * 1000);
    const startAt = Date.now() - progress * totalMs;
    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startAt;
      const pct = Math.min(1, elapsed / totalMs);
      setProgress(pct);
      if (pct >= 1) {
        stopPlayback();
      }
    }, 60);
  };

  const bars = voice.waveform.length > 0 ? voice.waveform : [20, 42, 65, 38, 70, 50, 32, 60, 48, 28, 18];
  const currentSec = progress * voice.duration;

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-[#ECEAE3] dark:bg-[#272727] px-2.5 py-1">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pause voice note' : 'Play voice note'}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111111] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111] transition-transform active:scale-95"
        >
          {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 translate-x-[0.5px]" />}
        </button>
        <span className="font-mono-dizzi text-[11px] tabular-nums text-[#4E4D48] dark:text-[#C5C4BE]">
          {formatDuration(playing ? currentSec : voice.duration)}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3.5 rounded-2xl bg-[#EEECE6] dark:bg-[#202020] px-3.5 py-3">
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Pause voice note' : 'Play voice note'}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111] transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E25838]"
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
      </button>

      <div className="flex flex-1 items-center gap-[3px] h-9">
        {bars.map((amp, i) => {
          const barPct = i / bars.length;
          const active = barPct <= progress;
          return (
            <span
              key={i}
              className={`flex-1 rounded-full transition-colors duration-150 ${
                active
                  ? 'bg-[#E25838]'
                  : 'bg-[#111111]/20 dark:bg-[#F3F2EE]/22'
              }`}
              style={{ height: `${Math.max(18, Math.min(100, amp))}%` }}
            />
          );
        })}
      </div>

      <span className="font-mono-dizzi text-xs tabular-nums text-[#6B6A65] dark:text-[#9A9994] shrink-0">
        {formatDuration(playing ? currentSec : voice.duration)}
      </span>
    </div>
  );
}
