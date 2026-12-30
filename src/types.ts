export type EntryType = 'idea' | 'thought' | 'quote' | 'journal';

export type QuoteCategory =
  | 'Courage'
  | 'Discipline'
  | 'Money'
  | 'Love'
  | 'Dark reality'
  | 'Success'
  | 'Calm';

export type MoodType = 'Calm' | 'Curious' | 'Focused' | 'Restless' | 'Hopeful' | 'Grateful';

export type ReflectionDecision = 'keep' | 'grow' | 'let_go';

export interface Reflection {
  id: string;
  why: string;
  changed: string;
  nextStep: string;
  decision: ReflectionDecision;
  createdAt: string;
}

export interface VoiceNote {
  dataUrl?: string;
  duration: number;
  waveform: number[];
}

export interface Entry {
  id: string;
  type: EntryType;
  text: string;
  photo?: string;
  voice?: VoiceNote;
  tags: string[];
  mood: MoodType;
  favourite: boolean;
  createdAt: string;
  updatedAt?: string;
  reflections: Reflection[];
  completed?: boolean;
  quoteAuthor?: string;
  quoteCategory?: QuoteCategory;
}

export interface CuratedQuote {
  id: string;
  text: string;
  author: string;
  category: QuoteCategory;
}

export type TabRoute = 'home' | 'vault' | 'reflect' | 'calendar' | 'me';

export type WidgetStyle = 'light' | 'dark' | 'auto';

export interface DizziSettings {
  displayName?: string;
  theme: 'light' | 'dark';
  quoteCategories: QuoteCategory[];
  dailyQuoteTime: string;
  widgetStyle: WidgetStyle;
  googleConnected: boolean;
  googleEmail: string;
  googleName: string;
  labsMotion: boolean;
  notificationsEnabled: boolean;
  randomNudges: boolean;
  hapticsEnabled: boolean;
}

export interface CaptureDraft {
  id?: string;
  type: EntryType;
  text: string;
  photo?: string;
  voice?: VoiceNote;
  tags: string[];
  mood: MoodType;
  favourite: boolean;
  createdAt: string;
  quoteAuthor?: string;
  startVoice?: boolean;
  originCenter?: { x: number; y: number };
}
