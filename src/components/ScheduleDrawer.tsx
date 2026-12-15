import { useState } from 'react';
import { Clock, FileText, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import {
  SCHEDULE_PRESETS,
  SchedulePeriod,
  parseScheduleText,
  sortPeriods,
} from '../schedule';
import { SmartboardTheme } from '../themes';

interface ScheduleDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  periods: SchedulePeriod[];
  onChangePeriods: (periods: SchedulePeriod[]) => void;
  fridayPeriods: SchedulePeriod[];
  onChangeFridayPeriods: (periods: SchedulePeriod[]) => void;
  isFridayToday: boolean;
  activeTheme: SmartboardTheme;
  previewTime: string | null;
  onChangePreviewTime: (hhmm: string | null) => void;
}

export function ScheduleDrawer({
  isOpen,
  onClose,
  periods,
  onChangePeriods,
  fridayPeriods,
  onChangeFridayPeriods,
  isFridayToday,
  activeTheme,
  previewTime,
  onChangePreviewTime,
}: ScheduleDrawerProps) {
  const [editingDay, setEditingDay] = useState<'mon-thu' | 'fri'>(
    isFridayToday ? 'fri' : 'mon-thu'
  );
  const [pasteMode, setPasteMode] = useState(false);
  const [rawText, setRawText] = useState('');
  const [parseMessage, setParseMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const surfaceBg = activeTheme.isDark ? '#111827' : '#FFFFFF';
  const cardBg = activeTheme.isDark ? '#1F2937' : '#F8FAFC';
  const borderCol = activeTheme.isDark
    ? 'rgba(255,255,255,0.12)'
    : 'rgba(15,23,42,0.12)';
  const textMain = activeTheme.isDark ? '#F8FAFC' : '#0F172A';
  const textSub = activeTheme.isDark ? '#94A3B8' : '#475569';

  const currentList = editingDay === 'fri' ? fridayPeriods : periods;
  const setCurrentList =
    editingDay === 'fri' ? onChangeFridayPeriods : onChangePeriods;

  const handleUpdatePeriod = (
    id: string,
    field: keyof SchedulePeriod,
    value: string
  ) => {
    const updated = currentList.map((p) =>
      p.id === id ? { ...p, [field]: value } : p
    );
    setCurrentList(updated);
  };

  const handleAddPeriod = () => {
    const sorted = sortPeriods(currentList);
    const last = sorted[sorted.length - 1];
    const nextStart = last ? last.end : '08:37';
    const [h, m] = nextStart.split(':').map(Number);
    const totalEndMin = Math.min(23 * 60 + 55, (h || 8) * 60 + (m || 0) + 50);
    const endH = String(Math.floor(totalEndMin / 60)).padStart(2, '0');
    const endM = String(totalEndMin % 60).padStart(2, '0');

    setCurrentList([
      ...currentList,
      {
        id: `p-${Date.now()}`,
        name: `Period ${currentList.length + 1}`,
        start: nextStart,
        end: `${endH}:${endM}`,
      },
    ]);
  };

  const handleDeletePeriod = (id: string) => {
    setCurrentList(currentList.filter((p) => p.id !== id));
  };

  const handleApplyPasted = () => {
    const parsed = parseScheduleText(rawText);
    if (parsed.length === 0) {
      setParseMessage(
        'Could not find time ranges. Try lines like "Period 1: 8:47 - 9:42".'
      );
      return;
    }
    setCurrentList(parsed);
    setParseMessage(`Imported ${parsed.length} periods.`);
    setPasteMode(false);
    setRawText('');
  };

  const sortedPeriods = sortPeriods(currentList);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Class schedule editor"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <aside
        className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-hidden border-l shadow-2xl"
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
            <Clock className="h-5 w-5" style={{ color: activeTheme.colors.accent }} />
            <h2 className="font-display text-lg font-semibold">Class Schedule</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close class schedule"
            className="flex h-10 w-10 items-center justify-center rounded-lg transition-opacity hover:opacity-75"
            style={{ color: textSub }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {/* Quick Presets */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold" style={{ color: textSub }}>
                Schedule Presets
              </h3>
              <button
                type="button"
                onClick={() => {
                  setPasteMode((v) => !v);
                  setParseMessage(null);
                }}
                className="flex items-center gap-1.5 text-xs font-semibold hover:underline whitespace-nowrap shrink-0"
                style={{ color: activeTheme.colors.accent }}
              >
                <FileText className="h-3.5 w-3.5" />
                {pasteMode ? 'Back to Editor' : 'Paste Schedule Text'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {SCHEDULE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onChangePeriods(preset.periods);
                    onChangeFridayPeriods(preset.fridayPeriods);
                    setParseMessage(null);
                  }}
                  className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-85 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <p className="text-xs leading-relaxed" style={{ color: textSub }}>
              Dr. Martha Cohen (CBE) starts at 8:37 AM with Lunch at 12:41 PM
              (3:00 PM dismissal Mon–Thu, 12:30 PM Fridays). Adjust any period
              below to match your grade or pod.
            </p>
          </section>

          {/* Mon-Thu vs Friday Switcher */}
          <section>
            <div
              className="grid grid-cols-2 gap-1 rounded-lg p-1 border"
              style={{ backgroundColor: cardBg, borderColor: borderCol }}
            >
              <button
                type="button"
                onClick={() => setEditingDay('mon-thu')}
                className="rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                style={{
                  backgroundColor:
                    editingDay === 'mon-thu'
                      ? activeTheme.colors.accent
                      : 'transparent',
                  color:
                    editingDay === 'mon-thu'
                      ? activeTheme.colors.accentText
                      : textSub,
                }}
              >
                Mon – Thu (3:00 PM){!isFridayToday ? ' · Today' : ''}
              </button>
              <button
                type="button"
                onClick={() => setEditingDay('fri')}
                className="rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                style={{
                  backgroundColor:
                    editingDay === 'fri'
                      ? activeTheme.colors.accent
                      : 'transparent',
                  color:
                    editingDay === 'fri'
                      ? activeTheme.colors.accentText
                      : textSub,
                }}
              >
                Friday Early (12:30 PM){isFridayToday ? ' · Today' : ''}
              </button>
            </div>
          </section>

          {/* Paste Text Importer */}
          {pasteMode && (
            <section
              className="space-y-3 rounded-xl border p-4"
              style={{ backgroundColor: cardBg, borderColor: borderCol }}
            >
              <label
                htmlFor="schedule-paste-box"
                className="block text-sm font-semibold"
              >
                Paste {editingDay === 'fri' ? 'Friday' : 'Mon–Thu'} bell schedule
              </label>
              <p className="text-xs leading-relaxed" style={{ color: textSub }}>
                Include a period name and start–end time on each line (for example:{' '}
                <span className="font-mono-tabular">Period 1: 8:47 - 9:42</span>).
              </p>
              <textarea
                id="schedule-paste-box"
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={`Homeroom: 8:37 - 8:47\nPeriod 1: 8:47 - 9:42\nNutrition Break: 9:42 - 9:57\nPeriod 2: 9:57 - 10:52`}
                className="w-full rounded-lg border p-3 font-mono-tabular text-xs focus-visible:outline-2"
                style={{
                  backgroundColor: surfaceBg,
                  borderColor: borderCol,
                  color: textMain,
                }}
              />
              {parseMessage && (
                <p className="text-xs font-medium" style={{ color: activeTheme.colors.accent }}>
                  {parseMessage}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPasteMode(false)}
                  className="rounded-lg border px-3.5 py-2 text-xs font-medium"
                  style={{ borderColor: borderCol }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyPasted}
                  className="rounded-lg px-4 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: activeTheme.colors.accent,
                    color: activeTheme.colors.accentText,
                  }}
                >
                  Import Periods
                </button>
              </div>
            </section>
          )}

          {/* Periods List */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold" style={{ color: textSub }}>
                {editingDay === 'fri' ? 'Friday' : 'Mon–Thu'} Periods (
                {sortedPeriods.length})
              </h3>
              <button
                type="button"
                onClick={handleAddPeriod}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: activeTheme.colors.accent,
                  color: activeTheme.colors.accentText,
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Period
              </button>
            </div>

            <div className="space-y-2.5">
              {sortedPeriods.map((period) => (
                <div
                  key={period.id}
                  className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 rounded-xl border p-2.5"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                  }}
                >
                  <input
                    type="text"
                    value={period.name}
                    aria-label="Period name"
                    onChange={(e) =>
                      handleUpdatePeriod(period.id, 'name', e.target.value)
                    }
                    className="min-w-0 rounded-md border px-2.5 py-1.5 text-sm font-medium focus-visible:outline-2"
                    style={{
                      backgroundColor: surfaceBg,
                      borderColor: borderCol,
                      color: textMain,
                    }}
                  />
                  <input
                    type="time"
                    value={period.start}
                    aria-label={`${period.name} start time`}
                    onChange={(e) =>
                      handleUpdatePeriod(period.id, 'start', e.target.value)
                    }
                    className="rounded-md border px-2 py-1.5 font-mono-tabular text-xs focus-visible:outline-2"
                    style={{
                      backgroundColor: surfaceBg,
                      borderColor: borderCol,
                      color: textMain,
                    }}
                  />
                  <input
                    type="time"
                    value={period.end}
                    aria-label={`${period.name} end time`}
                    onChange={(e) =>
                      handleUpdatePeriod(period.id, 'end', e.target.value)
                    }
                    className="rounded-md border px-2 py-1.5 font-mono-tabular text-xs focus-visible:outline-2"
                    style={{
                      backgroundColor: surfaceBg,
                      borderColor: borderCol,
                      color: textMain,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleDeletePeriod(period.id)}
                    aria-label={`Remove ${period.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-md transition-opacity hover:opacity-75"
                    style={{ color: textSub }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Time Preview for Testing Off-Hours */}
          <section
            className="space-y-3 rounded-xl border p-4"
            style={{ backgroundColor: cardBg, borderColor: borderCol }}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold">Preview Time of Day</h3>
                <p className="text-xs" style={{ color: textSub }}>
                  Test how the smartboard looks during a class period.
                </p>
              </div>
              {previewTime && (
                <button
                  type="button"
                  onClick={() => onChangePreviewTime(null)}
                  className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
                  style={{ borderColor: borderCol }}
                >
                  <RotateCcw className="h-3 w-3" />
                  Live Time
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="time"
                value={previewTime ?? ''}
                aria-label="Simulate time of day"
                onChange={(e) =>
                  onChangePreviewTime(e.target.value ? e.target.value : null)
                }
                className="rounded-lg border px-3 py-1.5 font-mono-tabular text-sm"
                style={{
                  backgroundColor: surfaceBg,
                  borderColor: borderCol,
                  color: textMain,
                }}
              />
              {sortedPeriods[1] && (
                <button
                  type="button"
                  onClick={() => {
                    const [h, m] = sortedPeriods[1].start.split(':').map(Number);
                    const total = (h || 8) * 60 + (m || 0) + 15;
                    const ph = String(Math.floor(total / 60)).padStart(2, '0');
                    const pm = String(total % 60).padStart(2, '0');
                    onChangePreviewTime(`${ph}:${pm}`);
                  }}
                  className="rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
                  style={{ borderColor: borderCol }}
                >
                  Simulate Mid-Period
                </button>
              )}
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
