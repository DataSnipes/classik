import { SmartboardTheme } from '../themes';

interface ThemeMotifProps {
  theme: SmartboardTheme;
}

/**
 * Architectural hairline framing & subtle seasonal botanical/geometric corner accents.
 * Never steals focus from the central smartboard clock & countdown.
 */
export function ThemeMotif({ theme }: ThemeMotifProps) {
  const stroke = theme.colors.surfaceBorder;
  const accent = theme.colors.accent;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle classroom smartboard architectural frame */}
      <div
        className="absolute inset-5 sm:inset-8 rounded-2xl border transition-colors duration-500"
        style={{ borderColor: stroke }}
      />

      {/* Subtle corner geometric ornament matching theme */}
      {theme.id === 'winter-holidays' && (
        <svg
          className="absolute right-10 top-10 h-28 w-28 opacity-20"
          viewBox="0 0 120 120"
          fill="none"
        >
          <g stroke={accent} strokeWidth="1.5" strokeLinecap="round">
            <line x1="60" y1="12" x2="60" y2="108" />
            <line x1="12" y1="60" x2="108" y2="60" />
            <line x1="26" y1="26" x2="94" y2="94" />
            <line x1="94" y1="26" x2="26" y2="94" />
            <polyline points="50,24 60,34 70,24" />
            <polyline points="50,96 60,86 70,96" />
            <polyline points="24,50 34,60 24,70" />
            <polyline points="96,50 86,60 96,70" />
          </g>
        </svg>
      )}

      {(theme.id === 'new-year' || theme.id === 'taylor-swift') && (
        <svg
          className="absolute right-10 top-10 h-28 w-28 opacity-20"
          viewBox="0 0 120 120"
          fill="none"
        >
          <circle cx="60" cy="60" r="42" stroke={accent} strokeWidth="1" strokeDasharray="4 6" />
          <path d="M60 18 L64 56 L102 60 L64 64 L60 102 L56 64 L18 60 L56 56 Z" stroke={accent} strokeWidth="1.2" />
        </svg>
      )}

      {(theme.id === 'spring-earth' || theme.id === 'back-to-school' || theme.id === 'thanksgiving') && (
        <svg
          className="absolute right-10 top-10 h-28 w-28 opacity-20"
          viewBox="0 0 120 120"
          fill="none"
        >
          <path
            d="M25 95 C45 55, 65 35, 98 22 C88 58, 66 80, 25 95 Z"
            stroke={accent}
            strokeWidth="1.5"
          />
          <path d="M25 95 C52 70, 72 48, 98 22" stroke={accent} strokeWidth="1" />
        </svg>
      )}

      {theme.id === 'chalkboard' && (
        <div
          className="absolute inset-x-12 bottom-8 h-[1px] opacity-30"
          style={{
            background: `linear-gradient(90deg, transparent, ${theme.colors.textMuted}, transparent)`,
          }}
        />
      )}
    </div>
  );
}
