import { DEFAULT_SETTINGS, createSeedEntries } from '../data/seed';
import { DizziSettings, Entry } from '../types';

const ENTRIES_KEY = 'dizzi_entries_v1';
const SETTINGS_KEY = 'dizzi_settings_v1';
const SAVED_QUOTES_KEY = 'dizzi_saved_quote_ids_v1';

export function loadEntries(): Entry[] {
  try {
    const raw = localStorage.getItem(ENTRIES_KEY);
    if (!raw) {
      const seed = createSeedEntries();
      localStorage.setItem(ENTRIES_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createSeedEntries();
    return parsed as Entry[];
  } catch {
    return createSeedEntries();
  }
}

export function clearAllDizziData(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('dizzi_')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore storage error
  }
}

export function saveEntries(entries: Entry[]): void {
  try {
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  } catch {
    // Handle storage quota gracefully
  }
}

export function loadSettings(): DizziSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    // Keep only known settings keys so legacy account-preview fields from
    // older builds are dropped on upgrade. All user data stays untouched.
    const known = Object.fromEntries(
      Object.entries(parsed).filter(([key]) => key in DEFAULT_SETTINGS)
    );
    return { ...DEFAULT_SETTINGS, ...known } as DizziSettings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: DizziSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage error
  }
}

export function loadSavedQuoteIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_QUOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedQuoteIds(ids: string[]): void {
  try {
    localStorage.setItem(SAVED_QUOTES_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage error
  }
}

export function getStorageUsageBytes(): number {
  let total = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('dizzi_')) {
        const value = localStorage.getItem(key) || '';
        total += (key.length + value.length) * 2;
      }
    }
  } catch {
    return 0;
  }
  return total;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function formatRelativeAge(isoDate: string): string {
  const now = new Date();
  const then = new Date(isoDate);
  const diffMs = now.getTime() - then.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Earlier today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays} days ago`;
  const months = Math.floor(diffDays / 30);
  return months === 1 ? '1 month ago' : `${months} months ago`;
}

export function formatShortTime(isoDate: string): string {
  const d = new Date(isoDate);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}

export function getGreetingByHour(
  hour: number,
  lateNightWhispers = true,
  name?: string
): {
  title: string;
  subtitle: string;
} {
  const cleanName = name?.trim();
  const suffix = cleanName ? `, ${cleanName}` : '';

  if (hour >= 5 && hour < 12) {
    return {
      title: `Good morning${suffix}.`,
      subtitle: 'What is in your mind?',
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      title: `Quiet afternoon${suffix}.`,
      subtitle: 'Save something worth keeping.',
    };
  }
  if (hour >= 17 && hour < 22) {
    return {
      title: `Evening${suffix}.`,
      subtitle: 'Drop it here.',
    };
  }
  return {
    title: lateNightWhispers
      ? cleanName
        ? `Late night thoughts, ${cleanName}?`
        : 'Late night thoughts?'
      : `Night time${suffix}.`,
    subtitle: 'Dizzi is listening.',
  };
}

export function formatEntryTypeLabel(type: string): string {
  if (!type) return 'Thought';
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 900;
        let { width, height } = img;
        if (width > height && width > maxSide) {
          height = Math.round((height * maxSide) / width);
          width = maxSide;
        } else if (height > maxSide) {
          width = Math.round((width * maxSide) / height);
          height = maxSide;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
