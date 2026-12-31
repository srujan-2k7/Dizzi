import { useEffect, useState } from 'react';

export type DizziMood = 'waiting' | 'saved' | 'memory' | 'sleeping' | 'listening' | 'happy' | 'sad';

interface DizziCatProps {
  size?: number;
  mood?: DizziMood;
  className?: string;
  onTap?: () => void;
  inverted?: boolean;
  eyesOnly?: boolean;
  tilt?: number;
  /** Splash intro: one early blink and ear flop shortly after mount. */
  intro?: boolean;
}

/**
 * Clean inline SVG Dizzi cat companion matching the chubby black silhouette,
 * one tall ear, one slightly tilted ear, thick curved tail, and mint oval eyes.
 * Always remains a black silhouette in dark theme with subtle off-white rim glow.
 */
export function DizziCat({
  size = 84,
  mood = 'waiting',
  className = '',
  onTap,
  inverted = false,
  eyesOnly = false,
  tilt = 0,
  intro = false,
}: DizziCatProps) {
  const [flopKey, setFlopKey] = useState(0);
  const [blinking, setBlinking] = useState(false);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  // Natural randomized blink every 3 to 5 seconds (140ms smooth close/open)
  useEffect(() => {
    if (mood === 'sleeping' || mood === 'saved' || mood === 'happy') return;
    let blinkTimeout: number | null = null;
    let reopenTimeout: number | null = null;
    let cancelled = false;

    const scheduleBlink = () => {
      const delay = 3000 + Math.random() * 2000;
      blinkTimeout = window.setTimeout(() => {
        if (cancelled) return;
        setBlinking(true);
        reopenTimeout = window.setTimeout(() => {
          if (cancelled) return;
          setBlinking(false);
          scheduleBlink();
        }, 140);
      }, delay);
    };

    if (intro) {
      // One gentle blink during the splash, then normal rhythm.
      blinkTimeout = window.setTimeout(() => {
        if (cancelled) return;
        setBlinking(true);
        reopenTimeout = window.setTimeout(() => {
          if (cancelled) return;
          setBlinking(false);
          scheduleBlink();
        }, 150);
      }, 430);
    } else {
      scheduleBlink();
    }
    return () => {
      cancelled = true;
      if (blinkTimeout) window.clearTimeout(blinkTimeout);
      if (reopenTimeout) window.clearTimeout(reopenTimeout);
    };
  }, [mood, intro]);

  // Splash ear flop once, shortly after mount
  useEffect(() => {
    if (!intro) return;
    const t = window.setTimeout(() => setFlopKey((k) => k + 1), 300);
    return () => window.clearTimeout(t);
  }, [intro]);

  // Subtle eye tracking limited to 4px following pointer or touch
  useEffect(() => {
    if (mood === 'sleeping' || eyesOnly) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const updateGaze = (clientX: number, clientY: number) => {
      const nx = (clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      setEyeOffset({
        x: Math.max(-4, Math.min(4, nx * 4)),
        y: Math.max(-3, Math.min(3, ny * 3)),
      });
    };

    const onMouseMove = (e: MouseEvent) => updateGaze(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) updateGaze(e.touches[0].clientX, e.touches[0].clientY);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [mood, eyesOnly]);

  const handleClick = () => {
    setFlopKey((k) => k + 1);
    onTap?.();
  };

  const blinkScaleY = blinking ? 0.1 : 1;

  if (eyesOnly) {
    return (
      <svg
        width={size}
        height={size * 0.42}
        viewBox="0 0 80 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Dizzi eyes"
      >
        <g
          style={{
            transform: `scaleY(${blinkScaleY})`,
            transformOrigin: '40px 17px',
            transition: 'transform 140ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <ellipse cx="24" cy="17" rx="8.5" ry="12" transform="rotate(-7 24 17)" fill="#B6E5CF" />
          <ellipse cx="56" cy="17" rx="8.5" ry="12" transform="rotate(6 56 17)" fill="#B6E5CF" />
        </g>
      </svg>
    );
  }

  // Dizzi always remains a deep black silhouette — never inverted to white.
  const bodyFill = '#0E0E0E';

  const tailPath =
    'M126 128 C142 126, 154 114, 156 95 C158 76, 153 56, 140 53 C128 50, 124 63, 128 80 C131 94, 132 108, 122 117 Z';
  const leftEarPath = 'M46 66 C45 45, 53 24, 65 25 C73 26, 77 38, 76 52 Z';
  const rightEarPath = 'M92 48 C100 32, 114 25, 121 31 C127 36, 122 52, 111 66 Z';
  const bodyPath =
    'M36 146 C22 142, 17 128, 22 108 C27 89, 34 80, 42 74 C43 56, 56 44, 78 44 C100 44, 115 56, 116 74 C124 81, 134 94, 136 112 C139 131, 130 144, 112 147 C90 150, 56 150, 36 146 Z';

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Tap Dizzi"
      className={`group relative inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E25838] rounded-full transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] ${className}`}
      style={{
        width: size,
        height: size,
        transform: tilt !== 0 ? `rotate(${tilt}deg)` : undefined,
        transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 180 165"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`overflow-visible transition-[filter] duration-[450ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
          inverted
            ? 'drop-shadow-[0_0_9px_rgba(243,242,238,0.19)]'
            : 'dark:drop-shadow-[0_0_9px_rgba(243,242,238,0.19)]'
        }`}
      >
        {/* Subtle ground shadow */}
        <ellipse
          cx="82"
          cy="149"
          rx="58"
          ry="7"
          fill="currentColor"
          className="text-black/8 dark:text-black/45 transition-colors duration-[450ms]"
        />

        {/* Thick tail curving up on the right */}
        <g className={mood === 'sleeping' ? '' : 'dizzi-tail'}>
          <path
            d={tailPath}
            fill="none"
            stroke="#F3F2EE"
            strokeWidth="3.2"
            strokeLinejoin="round"
            className={`transition-opacity duration-[450ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
              inverted ? 'opacity-45' : 'opacity-0 dark:opacity-45'
            }`}
          />
          <path d={tailPath} fill={bodyFill} />
        </g>

        {/* Main chubby body + haunch + head */}
        <g className="dizzi-breathe">
          {/* Dark-theme seamless outer outline layer behind filled silhouette */}
          <g
            className={`transition-opacity duration-[450ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
              inverted ? 'opacity-50' : 'opacity-0 dark:opacity-50'
            }`}
          >
            <path
              d={leftEarPath}
              fill="none"
              stroke="#F3F2EE"
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
            <g key={`outline-${flopKey}`} className={flopKey > 0 ? 'dizzi-ear-flop' : ''}>
              <path
                d={rightEarPath}
                fill="none"
                stroke="#F3F2EE"
                strokeWidth="3.6"
                strokeLinejoin="round"
              />
            </g>
            <path
              d={bodyPath}
              fill="none"
              stroke="#F3F2EE"
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
          </g>

          {/* Tall left ear */}
          <path d={leftEarPath} fill={bodyFill} />

          {/* Tilted right ear with tap flop */}
          <g key={flopKey} className={flopKey > 0 ? 'dizzi-ear-flop' : ''}>
            <path d={rightEarPath} fill={bodyFill} />
          </g>

          {/* Chubby silhouette body + rounded haunch */}
          <path d={bodyPath} fill={bodyFill} />

          {/* Subtle tail/body separation highlight line so curved tail stays distinct in dark mode */}
          <path
            d="M126 113 C129 121, 127 129, 122 136"
            fill="none"
            stroke="#F3F2EE"
            strokeWidth="1.2"
            strokeLinecap="round"
            className={`transition-opacity duration-[450ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
              inverted ? 'opacity-28' : 'opacity-0 dark:opacity-28'
            }`}
          />

          {/* Mint oval eyes with subtle gaze tracking (no pupils, no nose, no whiskers) */}
          <g
            style={{
              transform: `translate3d(${mood === 'sleeping' ? 0 : eyeOffset.x}px, ${
                mood === 'sleeping' ? 0 : eyeOffset.y
              }px, 0)`,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {mood === 'sad' ? (
              <g>
                <path
                  d="M55 79 Q63 72 71 78"
                  stroke="#B6E5CF"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M84 77 Q92 70 100 76"
                  stroke="#B6E5CF"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <ellipse cx="53" cy="84" rx="2.1" ry="3.2" fill="#B6E5CF" opacity="0.65" />
              </g>
            ) : mood === 'sleeping' ? (
              <g>
                <path
                  d="M55 77 Q63 82 71 76"
                  stroke="#B6E5CF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M84 75 Q92 80 99 74"
                  stroke="#B6E5CF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            ) : mood === 'happy' || mood === 'saved' ? (
              <g>
                {/* Happy upward arc eyes morph after save */}
                <path
                  d="M55 76 Q63 66 71 76"
                  stroke="#B6E5CF"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M83 74 Q91 64 99 74"
                  stroke="#B6E5CF"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle
                  cx="132"
                  cy="24"
                  r="3.5"
                  fill="#E25838"
                  className="dizzi-pulse-once"
                />
              </g>
            ) : (
              <g
                style={{
                  transform: `scaleY(${blinkScaleY})`,
                  transformOrigin: '77px 73px',
                  transition: 'transform 140ms cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <ellipse
                  cx="63"
                  cy={mood === 'listening' ? 72 : 74}
                  rx={mood === 'memory' ? 8 : 7.2}
                  ry={mood === 'listening' ? 12 : 10.6}
                  transform="rotate(-8 63 74)"
                  fill="#B6E5CF"
                />
                <ellipse
                  cx="91"
                  cy={mood === 'listening' ? 70 : 72}
                  rx={mood === 'memory' ? 8 : 7.2}
                  ry={mood === 'listening' ? 12 : 10.6}
                  transform="rotate(6 91 72)"
                  fill="#B6E5CF"
                />
              </g>
            )}
          </g>
        </g>

        {/* Quiet drifting z for sleeping empty state */}
        {mood === 'sleeping' && (
          <text
            x="126"
            y="42"
            fill="#8E8D88"
            fontSize="15"
            fontFamily="DM Mono, monospace"
            className="dizzi-sleep-z"
          >
            z
          </text>
        )}
      </svg>
    </button>
  );
}
