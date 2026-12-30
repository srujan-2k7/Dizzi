import { useState } from 'react';
import { ChevronLeft, Mic } from 'lucide-react';
import { CuratedQuote, WidgetStyle } from '../types';
import { DizziCat } from './DizziCat';

interface WidgetsViewProps {
  dailyQuote: CuratedQuote;
  widgetStyle: WidgetStyle;
  isDark: boolean;
  onBack: () => void;
  onChangeStyle: (style: WidgetStyle) => void;
  onQuickVoice: () => void;
  onQuickReflect: () => void;
}

export function WidgetsView({
  dailyQuote,
  widgetStyle,
  isDark,
  onBack,
  onChangeStyle,
  onQuickVoice,
  onQuickReflect,
}: WidgetsViewProps) {
  const [rippleKey, setRippleKey] = useState(0);
  const [rippling, setRippling] = useState(false);

  const quoteDark =
    widgetStyle === 'dark' || (widgetStyle === 'auto' && isDark);

  const quoteSurface = quoteDark
    ? 'bg-[#171717] text-[#F3F2EE] shadow-[0_12px_30px_rgba(0,0,0,0.28)]'
    : 'bg-[#FAF9F6] text-[#111111] shadow-[0_10px_28px_rgba(17,17,17,0.08)]';

  const quoteMuted = quoteDark ? 'text-[#8E8D88]' : 'text-[#767570]';

  const triggerVoiceRipple = () => {
    setRippleKey((k) => k + 1);
    setRippling(true);
    window.setTimeout(() => {
      setRippling(false);
      onQuickVoice();
    }, 240);
  };

  return (
    <div className="dizzi-screen-enter pb-32">
      <header className="flex items-center justify-between px-5 pt-6">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to settings"
          className="dizzi-tap flex h-11 w-11 -ml-2 items-center justify-center rounded-full text-[#111111] dark:text-[#F3F2EE] hover:bg-[#EAE8E1] dark:hover:bg-[#242424]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-[18px] font-bold tracking-[-0.02em] text-[#111111] dark:text-[#F3F2EE]">
          Widgets
        </h1>
        <div className="w-9" />
      </header>

      {/* Style selector */}
      <div className="mt-4 flex items-center justify-center gap-2 px-6">
        {(['auto', 'light', 'dark'] as WidgetStyle[]).map((style) => (
          <button
            key={style}
            type="button"
            onClick={() => onChangeStyle(style)}
            className={`dizzi-tap h-9 rounded-full px-4 text-[13px] font-medium capitalize transition-colors duration-[260ms] ${
              widgetStyle === style
                ? 'bg-[#111111] text-[#F7F6F2] dark:bg-[#F3F2EE] dark:text-[#111111]'
                : 'bg-[#ECEAE3] text-[#5F5E59] dark:bg-[#202020] dark:text-[#A6A5A0]'
            }`}
          >
            {style === 'light' ? 'Milk white' : style === 'dark' ? 'Charcoal' : 'Auto'}
          </button>
        ))}
      </div>

      {/* 2 x 2 Widgets */}
      <section className="mt-7 px-6">
        <p className="mb-3 font-mono-dizzi text-[11px] tracking-[0.12em] text-[#767570] dark:text-[#8E8D88]">
          2 BY 2
        </p>

        <div className="grid grid-cols-2 gap-3.5">
          {/* Daily Quote 2x2 */}
          <button
            type="button"
            onClick={onQuickReflect}
            className={`dizzi-door-tap theme-morph flex aspect-square flex-col justify-between rounded-[28px] p-4 text-left ${quoteSurface}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold tracking-[-0.01em]">Dizzi</span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#E25838]" />
            </div>

            <p
              key={`${widgetStyle}-2x2`}
              className="dizzi-crossfade line-clamp-4 text-[13px] font-medium leading-[1.38] tracking-[-0.01em]"
            >
              {dailyQuote.text}
            </p>

            <span className={`truncate text-[11px] ${quoteMuted}`}>
              {dailyQuote.author}
            </span>
          </button>

          {/* Record Idea 2x2 */}
          <button
            type="button"
            onClick={triggerVoiceRipple}
            className="dizzi-door-tap flex aspect-square flex-col justify-between rounded-[28px] bg-[#141414] p-4 text-left text-[#F3F2EE] shadow-[0_12px_30px_rgba(0,0,0,0.28)]"
          >
            <div className="flex items-center justify-between">
              <DizziCat eyesOnly size={42} />
              <span className="font-mono-dizzi text-[10px] tracking-[0.12em] text-[#8E8D88]">
                VOICE
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] font-medium leading-tight">
                Record idea
              </span>
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2A2A2A] text-[#F3F2EE]">
                {rippling && (
                  <span
                    key={rippleKey}
                    className="dizzi-ripple-ring absolute inset-0 rounded-full border-2 border-[#E25838]"
                  />
                )}
                <Mic className="relative z-10 h-5 w-5" strokeWidth={1.8} />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* 4 x 2 Wide Widgets */}
      <section className="mt-8 space-y-4 px-6">
        <p className="font-mono-dizzi text-[11px] tracking-[0.12em] text-[#767570] dark:text-[#8E8D88]">
          4 BY 2
        </p>

        {/* Daily Quote 4x2 */}
        <button
          type="button"
          onClick={onQuickReflect}
          className={`dizzi-door-tap theme-morph flex min-h-[154px] w-full flex-col justify-between rounded-[30px] p-5 text-left ${quoteSurface}`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-semibold tracking-[-0.01em]">Dizzi</span>
              <span className={`font-mono-dizzi text-[10px] ${quoteMuted}`}>
                {dailyQuote.category}
              </span>
            </div>
            <span className="h-2.5 w-2.5 rounded-full bg-[#E25838]" />
          </div>

          <p
            key={`${widgetStyle}-4x2`}
            className="dizzi-crossfade my-2 text-[17px] font-normal leading-[1.38] tracking-[-0.015em]"
          >
            “{dailyQuote.text}”
          </p>

          <span className={`text-[12px] ${quoteMuted}`}>{dailyQuote.author}</span>
        </button>

        {/* Record Idea 4x2 */}
        <button
          type="button"
          onClick={triggerVoiceRipple}
          className="dizzi-door-tap flex min-h-[148px] w-full items-center justify-between gap-4 rounded-[30px] bg-[#141414] p-5 text-left text-[#F3F2EE] shadow-[0_12px_30px_rgba(0,0,0,0.28)]"
        >
          <div className="flex flex-col justify-between self-stretch">
            <DizziCat eyesOnly size={54} />
            <div className="mt-4">
              <span className="font-mono-dizzi text-[10px] tracking-[0.14em] text-[#8E8D88]">
                VOICE
              </span>
              <p className="mt-0.5 text-[20px] font-medium tracking-[-0.02em]">
                Record idea
              </p>
            </div>
          </div>

          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#272727] text-[#F3F2EE]">
            {rippling && (
              <span
                key={`wide-${rippleKey}`}
                className="dizzi-ripple-ring absolute inset-0 rounded-full border-2 border-[#E25838]"
              />
            )}
            <Mic className="relative z-10 h-7 w-7" strokeWidth={1.7} />
          </div>
        </button>
      </section>
    </div>
  );
}
