import { Sliders, Volume2, X } from 'lucide-react';
import { SmartboardTheme } from '../themes';
import { playPeriodChime } from '../utils/chime';

export interface DisplaySettings {
  roomLabel: string;
  use24Hour: boolean;
  showSeconds: boolean;
  ambientEnabled: boolean;
  chimeEnabled: boolean;
}

interface DisplayDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: DisplaySettings;
  onChangeSettings: (next: DisplaySettings) => void;
  activeTheme: SmartboardTheme;
}

export function DisplayDrawer({
  isOpen,
  onClose,
  settings,
  onChangeSettings,
  activeTheme,
}: DisplayDrawerProps) {
  if (!isOpen) return null;

  const surfaceBg = activeTheme.isDark ? '#111827' : '#FFFFFF';
  const cardBg = activeTheme.isDark ? '#1F2937' : '#F8FAFC';
  const borderCol = activeTheme.isDark
    ? 'rgba(255,255,255,0.12)'
    : 'rgba(15,23,42,0.12)';
  const textMain = activeTheme.isDark ? '#F8FAFC' : '#0F172A';
  const textSub = activeTheme.isDark ? '#94A3B8' : '#475569';

  const update = <K extends keyof DisplaySettings>(
    key: K,
    value: DisplaySettings[K]
  ) => {
    onChangeSettings({ ...settings, [key]: value });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Display options"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden border-l shadow-2xl"
        style={{
          backgroundColor: surfaceBg,
          borderColor: borderCol,
          color: textMain,
        }}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-5"
          style={{ borderColor: borderCol }}
        >
          <div className="flex items-center gap-2.5">
            <Sliders
              className="h-5 w-5"
              style={{ color: activeTheme.colors.accent }}
            />
            <h2 className="font-display text-lg font-semibold">Display Options</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close display options"
            className="flex h-10 w-10 items-center justify-center rounded-lg transition-opacity hover:opacity-75"
            style={{ color: textSub }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {/* Classroom / Room Label */}
          <section className="space-y-2">
            <label
              htmlFor="room-label-input"
              className="block text-sm font-semibold"
            >
              Classroom Header Label
            </label>
            <input
              id="room-label-input"
              type="text"
              value={settings.roomLabel}
              onChange={(e) => update('roomLabel', e.target.value)}
              placeholder="e.g., Room 204 · AP Biology"
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus-visible:outline-2"
              style={{
                backgroundColor: cardBg,
                borderColor: borderCol,
                color: textMain,
              }}
            />
            <p className="text-xs" style={{ color: textSub }}>
              Shown quietly in the top-left corner of the smartboard. Leave blank
              to show only the date.
            </p>
          </section>

          {/* Toggle List */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold" style={{ color: textSub }}>
              Clock & Atmosphere
            </h3>

            <ToggleRow
              label="24-Hour Clock"
              description="Display 14:30 instead of 2:30 PM"
              checked={settings.use24Hour}
              onToggle={() => update('use24Hour', !settings.use24Hour)}
              accent={activeTheme.colors.accent}
              cardBg={cardBg}
              borderCol={borderCol}
              textSub={textSub}
            />

            <ToggleRow
              label="Show Seconds on Main Clock"
              description="Display live seconds alongside hours and minutes"
              checked={settings.showSeconds}
              onToggle={() => update('showSeconds', !settings.showSeconds)}
              accent={activeTheme.colors.accent}
              cardBg={cardBg}
              borderCol={borderCol}
              textSub={textSub}
            />

            <ToggleRow
              label="Ambient Seasonal Motion"
              description="Gentle falling snow, leaves, or chalk dust in the background"
              checked={settings.ambientEnabled}
              onToggle={() =>
                update('ambientEnabled', !settings.ambientEnabled)
              }
              accent={activeTheme.colors.accent}
              cardBg={cardBg}
              borderCol={borderCol}
              textSub={textSub}
            />

            <div
              className="rounded-xl border p-4 space-y-3"
              style={{ backgroundColor: cardBg, borderColor: borderCol }}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold">Period-End Chime</div>
                  <div className="text-xs" style={{ color: textSub }}>
                    Play a soft two-tone chime when a period finishes
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.chimeEnabled}
                  onClick={() => update('chimeEnabled', !settings.chimeEnabled)}
                  className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors"
                  style={{
                    backgroundColor: settings.chimeEnabled
                      ? activeTheme.colors.accent
                      : 'rgba(148,163,184,0.35)',
                  }}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                      settings.chimeEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
              <button
                type="button"
                onClick={playPeriodChime}
                className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                style={{ borderColor: borderCol }}
              >
                <Volume2 className="h-3.5 w-3.5" />
                Preview Chime
              </button>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
  accent: string;
  cardBg: string;
  borderCol: string;
  textSub: string;
}

function ToggleRow({
  label,
  description,
  checked,
  onToggle,
  accent,
  cardBg,
  borderCol,
  textSub,
}: ToggleRowProps) {
  return (
    <div
      className="flex items-center justify-between gap-4 rounded-xl border p-4"
      style={{ backgroundColor: cardBg, borderColor: borderCol }}
    >
      <div>
        <div className="text-sm font-semibold">{label}</div>
        <div className="text-xs" style={{ color: textSub }}>
          {description}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors"
        style={{
          backgroundColor: checked ? accent : 'rgba(148,163,184,0.35)',
        }}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
            checked ? 'translate-x-5.5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}
