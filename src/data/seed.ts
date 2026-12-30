import { CuratedQuote, DizziSettings, Entry, QuoteCategory } from '../types';

export const QUOTE_CATEGORIES: QuoteCategory[] = [
  'Courage',
  'Discipline',
  'Money',
  'Love',
  'Dark reality',
  'Success',
  'Calm',
];

export const DEFAULT_SETTINGS: DizziSettings = {
  displayName: '',
  theme: 'light',
  quoteCategories: [...QUOTE_CATEGORIES],
  dailyQuoteTime: '08:00',
  widgetStyle: 'auto',
  googleConnected: false,
  googleEmail: '',
  googleName: '',
  labsMotion: true,
  notificationsEnabled: false,
  randomNudges: true,
  hapticsEnabled: true,
};

export const CURATED_QUOTES: CuratedQuote[] = [
  { id: 'q01', text: 'You do not rise to the level of your goals. You fall to the level of your habits.', author: 'James Clear', category: 'Discipline' },
  { id: 'q02', text: 'Courage is not having the strength to go on. It is going on when you do not have the strength.', author: 'Theodore Roosevelt', category: 'Courage' },
  { id: 'q03', text: 'Wealth is what you do not see. It is the freedom sitting quietly in the background.', author: 'Morgan Housel', category: 'Money' },
  { id: 'q04', text: 'We accept the love we think we deserve.', author: 'Stephen Chbosky', category: 'Love' },
  { id: 'q05', text: 'Nobody is coming to save you. Your life changes the morning you accept that fully.', author: 'Naval Ravikant', category: 'Dark reality' },
  { id: 'q06', text: 'Work in silence until the result feels calm instead of loud.', author: 'Frank Ocean', category: 'Success' },
  { id: 'q07', text: 'Almost everything will work again if you unplug it for a few minutes, including you.', author: 'Anne Lamott', category: 'Calm' },
  { id: 'q08', text: 'Start before you feel ready. Readiness grows only after the first honest step.', author: 'Steven Pressfield', category: 'Courage' },
  { id: 'q09', text: 'How we spend our days is how we spend our lives.', author: 'Annie Dillard', category: 'Discipline' },
  { id: 'q10', text: 'Do not save what is left after spending. Spend what is left after saving.', author: 'Warren Buffett', category: 'Money' },
  { id: 'q11', text: 'Attention is the rarest and purest form of generosity.', author: 'Simone Weil', category: 'Love' },
  { id: 'q12', text: 'People rarely judge you as harshly as you imagine. They are busy worrying about themselves.', author: 'Eleanor Roosevelt', category: 'Dark reality' },
  { id: 'q13', text: 'Amateurs sit and wait for inspiration. The rest of us get up and go to work.', author: 'Stephen King', category: 'Success' },
  { id: 'q14', text: 'Quiet minds notice what rushed minds walk right past.', author: 'Seneca', category: 'Calm' },
  { id: 'q15', text: 'Do the thing you fear most and the fear shrinks to its true size.', author: 'Ralph Waldo Emerson', category: 'Courage' },
  { id: 'q16', text: 'Small daily improvements look invisible until a year passes.', author: 'Marcus Aurelius', category: 'Discipline' },
  { id: 'q17', text: 'Richness is owning your Tuesday morning without asking anyone for permission.', author: 'Felix Dennis', category: 'Money' },
  { id: 'q18', text: 'To be loved properly is to feel safe enough to stop performing.', author: 'Bell Hooks', category: 'Love' },
  { id: 'q19', text: 'Comfort can slowly steal a whole decade without raising its voice.', author: 'Carl Jung', category: 'Dark reality' },
  { id: 'q20', text: 'Taste is knowing what to remove before you add anything else.', author: 'Dieter Rams', category: 'Success' },
  { id: 'q21', text: 'Nature does not hurry, yet everything is accomplished.', author: 'Lao Tzu', category: 'Calm' },
  { id: 'q22', text: 'A ship is safe in harbor, but that is not what ships are built for.', author: 'John A. Shedd', category: 'Courage' },
  { id: 'q23', text: 'Mood follows action far more reliably than action follows mood.', author: 'Oliver Burkeman', category: 'Discipline' },
  { id: 'q24', text: 'If you buy things you do not need, soon you will sell things you need.', author: 'Benjamin Franklin', category: 'Money' },
  { id: 'q25', text: 'Stay close to people who make your nervous system drop its shoulders.', author: 'Rainer Maria Rilke', category: 'Love' },
  { id: 'q26', text: 'You cannot heal in the exact environment that keeps draining you.', author: 'Brianna Wiest', category: 'Dark reality' },
  { id: 'q27', text: 'Focus means saying no to a hundred good ideas so one real one breathes.', author: 'Steve Jobs', category: 'Success' },
  { id: 'q28', text: 'Rest is not a reward you earn after collapse. It is part of the rhythm.', author: 'Tricia Hersey', category: 'Calm' },
  { id: 'q29', text: 'Every time you choose truth over ease, your spine gets stronger.', author: 'Maya Angelou', category: 'Courage' },
  { id: 'q30', text: 'Less noise, fewer promises, deeper mornings.', author: 'Dieter Rams', category: 'Calm' },
];

// Minimal inline SVG photography placeholders (zero external URLs, always loads offline)
export const SEED_PHOTO_DESK = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="#E8E4DC"/>
    <rect x="0" y="185" width="400" height="115" fill="#D8D2C6"/>
    <rect x="44" y="66" width="142" height="112" rx="8" fill="#F6F4EE"/>
    <polygon points="44,178 186,178 242,240 100,240" fill="#F2EFE8" opacity="0.55"/>
    <rect x="242" y="156" width="66" height="58" rx="12" fill="#2A2825"/>
    <path d="M308 168 h14 a12 12 0 0 1 0 24 h-14" fill="none" stroke="#2A2825" stroke-width="6"/>
    <circle cx="118" cy="218" r="24" fill="#E25838" opacity="0.88"/>
    <rect x="160" y="210" width="90" height="10" rx="5" fill="#1E1D1B" opacity="0.2"/>
    <rect x="160" y="228" width="62" height="8" rx="4" fill="#1E1D1B" opacity="0.14"/>
  </svg>`
)}`;

export const SEED_PHOTO_WINDOW = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="#202124"/>
    <rect x="34" y="28" width="332" height="190" rx="12" fill="#2E323A"/>
    <circle cx="290" cy="86" r="28" fill="#F3EFE2" opacity="0.92"/>
    <path d="M34 176 Q115 130 205 168 T366 156 L366 218 L34 218 Z" fill="#1C1E22"/>
    <rect x="196" y="28" width="8" height="190" fill="#202124"/>
    <rect x="34" y="122" width="332" height="8" fill="#202124"/>
    <rect x="0" y="218" width="400" height="82" fill="#171717"/>
    <ellipse cx="136" cy="242" rx="44" ry="10" fill="#2C2E33"/>
    <rect x="108" y="226" width="56" height="14" rx="7" fill="#B6E5CF" opacity="0.32"/>
  </svg>`
)}`;

export const SEED_PHOTO_NOTEBOOK = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="#EFECE4"/>
    <rect x="92" y="34" width="216" height="232" rx="14" fill="#1C1C1B"/>
    <rect x="102" y="42" width="196" height="216" rx="10" fill="#FAF8F4"/>
    <line x1="126" y1="90" x2="274" y2="90" stroke="#DDD9CE" stroke-width="2"/>
    <line x1="126" y1="118" x2="254" y2="118" stroke="#DDD9CE" stroke-width="2"/>
    <line x1="126" y1="146" x2="268" y2="146" stroke="#DDD9CE" stroke-width="2"/>
    <line x1="126" y1="174" x2="210" y2="174" stroke="#DDD9CE" stroke-width="2"/>
    <circle cx="256" cy="216" r="14" fill="#E25838"/>
    <rect x="92" y="34" width="14" height="232" rx="4" fill="#111111"/>
  </svg>`
)}`;

function makeDayIso(daysAgo: number, hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function createSeedEntries(): Entry[] {
  const now = new Date();
  const h = now.getHours();
  const clampPastHour = (offset: number, fallback: number) => Math.max(0, Math.min(23, h - offset >= 0 ? h - offset : fallback));

  return [
    {
      id: 'seed-01',
      type: 'idea',
      text: 'Build a tiny Sunday reset app that plays one vinyl loop and clears your desk list',
      tags: ['Product', 'Weekend'],
      mood: 'Curious',
      favourite: true,
      createdAt: makeDayIso(0, clampPastHour(3, 8), 18),
      completed: false,
      photo: SEED_PHOTO_DESK,
      reflections: [],
    },
    {
      id: 'seed-02',
      type: 'thought',
      text: 'Notice how calm my morning feels when the phone stays in the hallway until after coffee',
      tags: ['Habit', 'Morning'],
      mood: 'Calm',
      favourite: false,
      createdAt: makeDayIso(0, clampPastHour(2, 9), 42),
      completed: true,
      reflections: [],
    },
    {
      id: 'seed-03',
      type: 'thought',
      text: 'Quick voice memo about the poster typography I saw outside the train station',
      tags: ['Design', 'Type'],
      mood: 'Focused',
      favourite: false,
      createdAt: makeDayIso(0, clampPastHour(1, 10), 12),
      voice: {
        duration: 24,
        waveform: [18, 34, 52, 41, 76, 63, 44, 82, 90, 58, 36, 48, 72, 65, 38, 22, 46, 70, 54, 30, 42, 26, 18, 12],
      },
      reflections: [],
    },
    {
      id: 'seed-04',
      type: 'journal',
      text: 'Slept late again, yet waking up to cool air made everything feel slightly lighter today',
      tags: ['Daily'],
      mood: 'Hopeful',
      favourite: false,
      createdAt: makeDayIso(1, 22, 15),
      photo: SEED_PHOTO_WINDOW,
      reflections: [],
    },
    {
      id: 'seed-05',
      type: 'quote',
      text: 'Taste is knowing what to remove before you add anything else.',
      quoteAuthor: 'Dieter Rams',
      quoteCategory: 'Success',
      tags: ['Design'],
      mood: 'Focused',
      favourite: true,
      createdAt: makeDayIso(2, 14, 20),
      reflections: [],
    },
    {
      id: 'seed-06',
      type: 'idea',
      text: 'Neighborhood book swap box painted milk white with one small orange stamp inside each cover',
      tags: ['Community', 'Craft'],
      mood: 'Curious',
      favourite: false,
      createdAt: makeDayIso(4, 16, 48),
      photo: SEED_PHOTO_NOTEBOOK,
      reflections: [],
    },
    {
      id: 'seed-07',
      type: 'thought',
      text: 'Most burnout feels like carrying ten unfinished tabs in my head instead of writing one down',
      tags: ['Focus'],
      mood: 'Restless',
      favourite: false,
      createdAt: makeDayIso(6, 19, 30),
      reflections: [
        {
          id: 'ref-seed-1',
          why: 'I kept feeling overwhelmed right before dinner even on quiet days.',
          changed: 'Dumping thoughts into one list stopped the mental looping.',
          nextStep: 'Keep evenings strictly offline after nine.',
          decision: 'grow',
          createdAt: makeDayIso(2, 21, 5),
        },
      ],
    },
    {
      id: 'seed-08',
      type: 'journal',
      text: 'Walked forty minutes with no headphones. Heard rain, shop bells, and my own thoughts again',
      tags: ['Walk', 'Reset'],
      mood: 'Grateful',
      favourite: true,
      createdAt: makeDayIso(9, 17, 55),
      reflections: [],
    },
    {
      id: 'seed-09',
      type: 'idea',
      text: 'Create a mini zine collecting overheard lines from late night buses across the city',
      tags: ['Print', 'Writing'],
      mood: 'Curious',
      favourite: false,
      createdAt: makeDayIso(13, 23, 8),
      voice: {
        duration: 18,
        waveform: [22, 48, 60, 38, 72, 86, 62, 44, 30, 58, 74, 52, 34, 46, 66, 42, 26, 18, 30, 24, 16, 12, 10, 8],
      },
      reflections: [],
    },
    {
      id: 'seed-10',
      type: 'quote',
      text: 'Almost everything will work again if you unplug it for a few minutes, including you.',
      quoteAuthor: 'Anne Lamott',
      quoteCategory: 'Calm',
      tags: ['Rest'],
      mood: 'Calm',
      favourite: false,
      createdAt: makeDayIso(16, 11, 40),
      reflections: [],
    },
    {
      id: 'seed-11',
      type: 'idea',
      text: 'A disposable camera diary where only one frame unlocks every Friday evening at sunset',
      tags: ['Photo', 'App'],
      mood: 'Hopeful',
      favourite: true,
      createdAt: makeDayIso(20, 18, 12),
      reflections: [],
    },
    {
      id: 'seed-12',
      type: 'journal',
      text: 'Finished my first real draft without comparing it to anyone else. Quiet pride tonight',
      tags: ['Milestone'],
      mood: 'Grateful',
      favourite: true,
      createdAt: makeDayIso(24, 21, 50),
      reflections: [],
    },
  ];
}
