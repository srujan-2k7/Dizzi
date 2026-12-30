import { TabRoute } from '../types';

interface BottomNavProps {
  active: TabRoute;
  onChange: (tab: TabRoute) => void;
}

const NAV_ITEMS: { id: TabRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'vault', label: 'Vault' },
  { id: 'reflect', label: 'Reflect' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'me', label: 'Me' },
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === active)
  );

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-4">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto theme-morph relative grid grid-cols-5 items-center rounded-full bg-[#111111] dark:bg-[#0B0B0B] p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.24)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.6)]"
      >
        {/* Fluid sliding white pill indicator */}
        <div
          aria-hidden="true"
          className="absolute bottom-1.5 left-1.5 top-1.5 w-[calc((100%-12px)/5)] rounded-full bg-[#F7F6F2] transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
          }}
        />

        {NAV_ITEMS.map((item) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`dizzi-tap relative z-10 flex h-11 items-center justify-center rounded-full text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors duration-[260ms] ease-[cubic-bezier(0.4,0,0.2,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E25838] ${
                isActive
                  ? 'text-[#111111] font-semibold'
                  : 'text-[#F7F6F2]/88 hover:text-[#F7F6F2]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
