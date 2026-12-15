import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  Delete,
  Dices,
  Eraser,
  Globe,
  Grid,
  History,
  Mic,
  MicOff,
  Minus,
  OctagonAlert,
  Pause,
  Pencil,
  Play,
  Plus,
  Quote,
  RefreshCw,
  RotateCcw,
  Save,
  Shuffle,
  SlidersHorizontal,
  Trash2,
  Trophy,
  Undo2,
  Users,
  Volume2,
} from 'lucide-react';
import {
  SchedulePeriod,
  ScheduleStatus,
  formatCountdown,
  formatTimeMark,
  parseTimeToSeconds,
  sortPeriods,
} from '../schedule';
import { SmartboardTheme } from '../themes';
import { playPeriodChime } from '../utils/chime';
import {
  loadWhiteboardImage,
  saveWhiteboardImage,
} from '../utils/whiteboardStorage';
import {
  AssignmentItem,
  ChecklistItem,
  EmbedSize,
  SmartboardWidget,
  TallyOption,
  TrafficSignalMode,
  VoiceLevelMode,
  WhiteboardBackground,
} from '../widgets';

interface WidgetContentProps {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  effectiveNow: Date;
  scheduleStatus: ScheduleStatus;
  activeDayPeriods: SchedulePeriod[];
  isFridayToday: boolean;
  roomLabel: string;
  use24Hour: boolean;
  showSeconds: boolean;
  chimeEnabled: boolean;
  isEditMode: boolean;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
  onOpenSchedule: () => void;
}

const VOICE_MODES: Array<{
  id: VoiceLevelMode;
  label: string;
  hint: string;
}> = [
  { id: 'silent', label: '0 · Silent', hint: 'Independent focus' },
  { id: 'whisper', label: '1 · Whisper', hint: 'Quiet check-ins' },
  { id: 'partner', label: '2 · Partner', hint: 'Table pair talk' },
  { id: 'group', label: '3 · Group', hint: 'Team discussion' },
];

const TRAFFIC_SIGNALS: Array<{
  id: TrafficSignalMode;
  label: string;
  sub: string;
  color: string;
}> = [
  { id: 'stop', label: 'Stop & Listen', sub: 'Eyes to the front', color: '#EF4444' },
  { id: 'wrap', label: 'Wrap Up', sub: '2-minute transition', color: '#F59E0B' },
  { id: 'go', label: 'Work Time', sub: 'Stay on task', color: '#10B981' },
];

const CURATED_QUOTES: Array<{ text: string; author: string }> = [
  {
    text: 'Mistakes are proof that you are trying.',
    author: 'Classroom Mindset',
  },
  {
    text: 'Small consistent steps lead to big breakthroughs.',
    author: 'Daily Focus',
  },
  {
    text: 'Curiosity is the spark behind every great discovery.',
    author: 'Science & Inquiry',
  },
  {
    text: 'Be kind, work hard, and stay curious today.',
    author: 'Middle School Charter',
  },
  {
    text: 'You do not have to know everything yet—just stay open to learning.',
    author: 'Growth Mindset',
  },
  {
    text: 'Listen with intent, speak with respect, and lift your table up.',
    author: 'Community Note',
  },
];

function sanitizeEmbedUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function WidgetContent({
  widget,
  theme,
  effectiveNow,
  scheduleStatus,
  activeDayPeriods,
  isFridayToday,
  roomLabel,
  use24Hour,
  showSeconds,
  chimeEnabled,
  isEditMode,
  onUpdateWidget,
  onOpenSchedule,
}: WidgetContentProps) {
  switch (widget.type) {
    case 'clock': {
      const h24 = effectiveNow.getHours();
      const m = effectiveNow.getMinutes();
      const s = effectiveNow.getSeconds();
      const minutesStr = String(m).padStart(2, '0');
      const secondsStr = String(s).padStart(2, '0');

      const main = use24Hour
        ? `${String(h24).padStart(2, '0')}:${minutesStr}${
            showSeconds ? `:${secondsStr}` : ''
          }`
        : `${h24 % 12 === 0 ? 12 : h24 % 12}:${minutesStr}${
            showSeconds ? `:${secondsStr}` : ''
          }`;
      const meridiem = use24Hour ? '' : h24 >= 12 ? 'PM' : 'AM';

      return (
        <div className="flex items-baseline justify-center gap-3 sm:gap-4 whitespace-nowrap">
          <time
            dateTime={effectiveNow.toISOString()}
            className="font-display font-semibold tabular-nums tracking-tight leading-none"
            style={{
              fontSize: showSeconds
                ? 'clamp(3.25rem, 10vw, 8.75rem)'
                : 'clamp(4.25rem, 13vw, 11rem)',
              color: theme.colors.textPrimary,
            }}
          >
            {main}
          </time>
          {meridiem && (
            <span
              className="font-display font-medium tracking-wide"
              style={{
                fontSize: 'clamp(1.15rem, 2.5vw, 2.4rem)',
                color: theme.colors.textMuted,
              }}
            >
              {meridiem}
            </span>
          )}
        </div>
      );
    }

    case 'date-banner': {
      const formattedDate = effectiveNow.toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      });
      return (
        <div
          className="flex flex-wrap items-center justify-center gap-2 text-sm sm:text-base font-medium whitespace-nowrap"
          style={{ color: theme.colors.textSecondary }}
        >
          {roomLabel.trim() && (
            <>
              <span
                className="font-semibold"
                style={{ color: theme.colors.textPrimary }}
              >
                {roomLabel.trim()}
              </span>
              <span aria-hidden="true" style={{ color: theme.colors.textMuted }}>
                ·
              </span>
            </>
          )}
          <span>{formattedDate}</span>
          {isFridayToday && (
            <>
              <span aria-hidden="true" style={{ color: theme.colors.textMuted }}>
                ·
              </span>
              <span style={{ color: theme.colors.accent }}>
                Friday Early Dismissal
              </span>
            </>
          )}
        </div>
      );
    }

    case 'countdown': {
      if (scheduleStatus.kind === 'empty') {
        return (
          <div className="min-w-[280px] text-center">
            <p
              className="text-base font-medium"
              style={{ color: theme.colors.textSecondary }}
            >
              No class periods configured
            </p>
            {!isEditMode && (
              <button
                type="button"
                onClick={onOpenSchedule}
                className="mt-3 rounded-lg px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: theme.colors.accent,
                  color: theme.colors.accentText,
                }}
              >
                Add Class Schedule
              </button>
            )}
          </div>
        );
      }

      if (scheduleStatus.kind === 'in-period') {
        const elapsedMin = Math.floor(scheduleStatus.elapsedSeconds / 60);
        const remainingMin = Math.ceil(scheduleStatus.remainingSeconds / 60);

        return (
          <div className="flex w-[min(86vw,500px)] flex-col items-center text-center">
            <p
              className="font-display text-lg sm:text-2xl font-medium tracking-wide"
              style={{ color: theme.colors.textSecondary }}
            >
              Period Ends In
            </p>
            <div
              className="mt-1 font-mono-tabular font-semibold tracking-tight leading-none"
              style={{
                fontSize: 'clamp(2.5rem, 6vw, 4.75rem)',
                color: theme.colors.accent,
              }}
            >
              {formatCountdown(scheduleStatus.remainingSeconds)}
            </div>
            <div className="mt-5 w-full">
              <div
                className="h-2 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: theme.colors.progressTrack }}
              >
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${Math.round(scheduleStatus.progress * 100)}%`,
                    backgroundColor: theme.colors.progressFill,
                  }}
                />
              </div>
              <div
                className="mt-2.5 grid grid-cols-[auto_1fr_auto] items-center gap-3 text-xs sm:text-sm font-medium tabular-nums"
                style={{ color: theme.colors.textMuted }}
              >
                <span className="text-left">
                  {scheduleStatus.previousMarkLabel}
                </span>
                <span className="truncate text-center">
                  {scheduleStatus.period.name} · {elapsedMin}m elapsed ·{' '}
                  {remainingMin}m left
                </span>
                <span className="text-right">
                  {scheduleStatus.endMarkLabel}
                </span>
              </div>
            </div>
          </div>
        );
      }

      if (scheduleStatus.kind === 'passing') {
        return (
          <div className="flex w-[min(86vw,500px)] flex-col items-center text-center">
            <p
              className="font-display text-lg sm:text-2xl font-medium tracking-wide"
              style={{ color: theme.colors.textSecondary }}
            >
              Next Period Starts In
            </p>
            <div
              className="mt-1 font-mono-tabular font-semibold tracking-tight leading-none"
              style={{
                fontSize: 'clamp(2.5rem, 6vw, 4.75rem)',
                color: theme.colors.accent,
              }}
            >
              {formatCountdown(scheduleStatus.remainingSeconds)}
            </div>
            <div className="mt-5 w-full">
              <div
                className="h-2 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: theme.colors.progressTrack }}
              >
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${Math.round(scheduleStatus.progress * 100)}%`,
                    backgroundColor: theme.colors.progressFill,
                  }}
                />
              </div>
              <div
                className="mt-2.5 grid grid-cols-[auto_1fr_auto] items-center gap-3 text-xs sm:text-sm font-medium tabular-nums"
                style={{ color: theme.colors.textMuted }}
              >
                <span className="text-left">
                  {scheduleStatus.previousMarkLabel}
                </span>
                <span className="truncate text-center">
                  Passing · Up next: {scheduleStatus.nextPeriod.name}
                </span>
                <span className="text-right">
                  {scheduleStatus.endMarkLabel}
                </span>
              </div>
            </div>
          </div>
        );
      }

      if (scheduleStatus.kind === 'before-school') {
        return (
          <div className="flex w-[min(86vw,440px)] flex-col items-center text-center">
            <p
              className="font-display text-lg sm:text-xl font-medium tracking-wide"
              style={{ color: theme.colors.textSecondary }}
            >
              Period Ends In — Before First Bell
            </p>
            <div
              className="mt-1 font-mono-tabular font-semibold tracking-tight leading-none"
              style={{
                fontSize: 'clamp(2.25rem, 5vw, 4rem)',
                color: theme.colors.accent,
              }}
            >
              {formatCountdown(scheduleStatus.remainingSeconds)}
            </div>
            <p
              className="mt-3 text-sm font-medium"
              style={{ color: theme.colors.textMuted }}
            >
              {scheduleStatus.nextPeriod.name} begins at{' '}
              {formatTimeMark(scheduleStatus.nextPeriod.start, use24Hour)}
            </p>
          </div>
        );
      }

      return (
        <div className="flex w-[min(86vw,440px)] flex-col items-center text-center">
          <p
            className="font-display text-lg sm:text-xl font-medium tracking-wide"
            style={{ color: theme.colors.textSecondary }}
          >
            School Day Complete · Next Bell In
          </p>
          <div
            className="mt-1 font-mono-tabular font-semibold tracking-tight leading-none"
            style={{
              fontSize: 'clamp(2.25rem, 5vw, 4rem)',
              color: theme.colors.accent,
            }}
          >
            {formatCountdown(scheduleStatus.remainingSeconds)}
          </div>
          <p
            className="mt-3 text-sm font-medium"
            style={{ color: theme.colors.textMuted }}
          >
            {scheduleStatus.nextSchoolDayPeriod.name} starts at{' '}
            {formatTimeMark(
              scheduleStatus.nextSchoolDayPeriod.start,
              use24Hour
            )}
          </p>
        </div>
      );
    }

    case 'schedule-card': {
      const sorted = sortPeriods(activeDayPeriods);
      const nowSec =
        effectiveNow.getHours() * 3600 +
        effectiveNow.getMinutes() * 60 +
        effectiveNow.getSeconds();

      return (
        <div className="w-[290px] sm:w-[320px] space-y-2.5">
          <div className="flex items-center justify-between">
            <h3
              className="font-display text-sm font-semibold"
              style={{ color: theme.colors.textPrimary }}
            >
              {isFridayToday ? 'Friday Schedule' : "Today's Schedule"}
            </h3>
            <span
              className="text-xs font-medium"
              style={{ color: theme.colors.textMuted }}
            >
              {sorted.length} blocks
            </span>
          </div>
          <div className="space-y-1">
            {sorted.map((p) => {
              const startSec = parseTimeToSeconds(p.start);
              const endSec = parseTimeToSeconds(p.end);
              const isCurrent = nowSec >= startSec && nowSec < endSec;
              const isPast = nowSec >= endSec;

              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors"
                  style={{
                    backgroundColor: isCurrent
                      ? 'rgba(255,255,255,0.09)'
                      : 'transparent',
                    color: isCurrent
                      ? theme.colors.textPrimary
                      : isPast
                      ? theme.colors.textMuted
                      : theme.colors.textSecondary,
                    opacity: isPast ? 0.65 : 1,
                  }}
                >
                  <span
                    className={isCurrent ? 'font-semibold' : 'font-medium'}
                    style={
                      isCurrent ? { color: theme.colors.accent } : undefined
                    }
                  >
                    {p.name}
                  </span>
                  <span className="font-mono-tabular">
                    {formatTimeMark(p.start, use24Hour).replace(/ [AP]M/, '')} –{' '}
                    {formatTimeMark(p.end, use24Hour)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case 'sticky-note':
      return (
        <StickyNoteWidget
          widget={widget}
          theme={theme}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'quick-timer':
      return (
        <QuickTimerWidget
          widget={widget}
          theme={theme}
          chimeEnabled={chimeEnabled}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'stopwatch':
      return <StopwatchWidget theme={theme} />;

    case 'voice-level':
      return (
        <VoiceLevelWidget
          widget={widget}
          theme={theme}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'traffic-light': {
      const current = widget.trafficSignal ?? 'go';
      const activeSignal =
        TRAFFIC_SIGNALS.find((s) => s.id === current) ?? TRAFFIC_SIGNALS[2];

      return (
        <div className="w-[310px] sm:w-[340px] space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span
              className="font-display font-semibold"
              style={{ color: theme.colors.textPrimary }}
            >
              Work Mode
            </span>
            <span style={{ color: theme.colors.textMuted }}>
              {activeSignal.sub}
            </span>
          </div>
          <div
            className="grid grid-cols-3 gap-1 rounded-lg p-1"
            style={{ backgroundColor: 'rgba(148,163,184,0.14)' }}
          >
            {TRAFFIC_SIGNALS.map((sig) => {
              const selected = current === sig.id;
              return (
                <button
                  key={sig.id}
                  type="button"
                  onClick={() => onUpdateWidget({ trafficSignal: sig.id })}
                  className="flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: selected ? sig.color : 'transparent',
                    color: selected ? '#0F172A' : theme.colors.textSecondary,
                  }}
                >
                  {sig.id === 'stop' && <OctagonAlert className="h-3.5 w-3.5" />}
                  {sig.id === 'wrap' && <AlertTriangle className="h-3.5 w-3.5" />}
                  {sig.id === 'go' && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {sig.label.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    case 'checklist':
      return (
        <ChecklistWidget
          widget={widget}
          theme={theme}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'random-picker':
      return (
        <RandomPickerWidget
          widget={widget}
          theme={theme}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'event-countdown':
      return (
        <EventCountdownWidget
          widget={widget}
          theme={theme}
          effectiveNow={effectiveNow}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'tally-counter':
      return (
        <TallyCounterWidget
          widget={widget}
          theme={theme}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'embed-website':
      return (
        <EmbedWebsiteWidget
          widget={widget}
          theme={theme}
          isEditMode={isEditMode}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'scoreboard':
      return (
        <ScoreboardWidget
          widget={widget}
          theme={theme}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'group-maker':
      return (
        <GroupMakerWidget
          widget={widget}
          theme={theme}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'quote-card':
      return (
        <QuoteCardWidget
          widget={widget}
          theme={theme}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'scratchpad':
      return (
        <ScratchpadWidget
          widget={widget}
          theme={theme}
          isEditMode={isEditMode}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'calculator':
      return (
        <CalculatorWidget
          widget={widget}
          theme={theme}
          onUpdateWidget={onUpdateWidget}
        />
      );

    case 'assignments':
      return (
        <AssignmentsWidget
          widget={widget}
          theme={theme}
          effectiveNow={effectiveNow}
          onUpdateWidget={onUpdateWidget}
        />
      );
  }
}

function EmbedWebsiteWidget({
  widget,
  theme,
  isEditMode,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  isEditMode: boolean;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draftUrl, setDraftUrl] = useState(
    widget.embedUrl ?? 'https://www.desmos.com/calculator'
  );
  const [reloadNonce, setReloadNonce] = useState(0);

  const activeUrl = sanitizeEmbedUrl(
    widget.embedUrl ?? 'https://www.desmos.com/calculator'
  );
  const size: EmbedSize = widget.embedSize ?? 'md';

  const dimensions =
    size === 'sm'
      ? 'w-[340px] h-[220px]'
      : size === 'lg'
      ? 'w-[min(84vw,680px)] h-[430px]'
      : 'w-[min(80vw,500px)] h-[320px]';

  const applyUrl = (urlToUse?: string) => {
    const clean = sanitizeEmbedUrl(urlToUse ?? draftUrl);
    if (!clean) return;
    onUpdateWidget({ embedUrl: clean });
    setDraftUrl(clean);
    setEditing(false);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex min-w-0 items-center gap-1.5">
          <Globe
            className="h-3.5 w-3.5 shrink-0"
            style={{ color: theme.colors.accent }}
          />
          <span
            className="truncate font-display font-semibold"
            style={{ color: theme.colors.textPrimary }}
          >
            {widget.title || 'Embedded Website'}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {(['sm', 'md', 'lg'] as EmbedSize[]).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => onUpdateWidget({ embedSize: sz })}
              className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase"
              style={{
                backgroundColor:
                  size === sz ? theme.colors.accent : 'rgba(148,163,184,0.16)',
                color:
                  size === sz ? theme.colors.accentText : theme.colors.textMuted,
              }}
            >
              {sz}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            aria-label="Reload embedded page"
            title="Reload website"
            className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
            style={{ color: theme.colors.textMuted }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setDraftUrl(activeUrl);
              setEditing((v) => !v);
            }}
            aria-label="Edit website URL"
            title="Change website URL"
            className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
            style={{ color: theme.colors.textMuted }}
          >
            {editing ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Pencil className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {editing && (
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-1.5">
            <input
              type="url"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyUrl();
              }}
              placeholder="https://www.desmos.com/calculator"
              className="min-w-0 flex-1 rounded-lg border bg-transparent px-2.5 py-1.5 font-mono-tabular text-xs"
              style={{
                borderColor: theme.colors.surfaceBorder,
                color: theme.colors.textPrimary,
              }}
            />
            <button
              type="button"
              onClick={() => applyUrl()}
              className="rounded-lg px-3 py-1.5 font-semibold whitespace-nowrap shrink-0"
              style={{
                backgroundColor: theme.colors.accent,
                color: theme.colors.accentText,
              }}
            >
              Load
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: 'Desmos', url: 'https://www.desmos.com/calculator' },
              {
                label: 'PhET Labs',
                url: 'https://phet.colorado.edu/sims/html/build-an-atom/latest/build-an-atom_en.html',
              },
              { label: 'Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Main_Page' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  onUpdateWidget({
                    title: preset.label,
                    embedUrl: preset.url,
                  });
                  setDraftUrl(preset.url);
                  setEditing(false);
                }}
                className="rounded border px-2 py-0.5 text-[11px] hover:opacity-80"
                style={{
                  borderColor: theme.colors.surfaceBorder,
                  color: theme.colors.textSecondary,
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <p className="text-[11px]" style={{ color: theme.colors.textMuted }}>
            Note: Some websites block embedding via X-Frame-Options; use embed URLs when available.
          </p>
        </div>
      )}

      <div
        className={`relative overflow-hidden rounded-xl border bg-white ${dimensions}`}
        style={{ borderColor: theme.colors.surfaceBorder }}
      >
        {activeUrl ? (
          <iframe
            key={`${activeUrl}-${reloadNonce}`}
            src={activeUrl}
            title={widget.title || 'Embedded Website'}
            className="h-full w-full border-0"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center text-xs text-slate-600">
            Click the pencil icon to enter a website URL.
          </div>
        )}

        {/* Transparent drag shield in Edit Layout mode so dragging never gets trapped inside the iframe */}
        {isEditMode && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 bg-black/5 cursor-grab active:cursor-grabbing"
          />
        )}
      </div>
    </div>
  );
}

function ScoreboardWidget({
  widget,
  theme,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const teamAName = widget.teamAName ?? 'Team A';
  const teamBName = widget.teamBName ?? 'Team B';
  const teamAScore = widget.teamAScore ?? 0;
  const teamBScore = widget.teamBScore ?? 0;

  return (
    <div className="w-[300px] sm:w-[320px] space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span
          className="flex items-center gap-1.5 font-display font-semibold"
          style={{ color: theme.colors.textPrimary }}
        >
          <Trophy
            className="h-3.5 w-3.5"
            style={{ color: theme.colors.accent }}
          />
          {widget.title || 'Scoreboard'}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onUpdateWidget({ teamAScore: 0, teamBScore: 0 })}
            aria-label="Reset scores"
            className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
            style={{ color: theme.colors.textMuted }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            aria-label="Edit team names"
            className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
            style={{ color: theme.colors.textMuted }}
          >
            {editing ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Pencil className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {[
          {
            name: teamAName,
            score: teamAScore,
            nameKey: 'teamAName' as const,
            scoreKey: 'teamAScore' as const,
          },
          {
            name: teamBName,
            score: teamBScore,
            nameKey: 'teamBName' as const,
            scoreKey: 'teamBScore' as const,
          },
        ].map((team) => (
          <div
            key={team.nameKey}
            className="flex flex-col items-center rounded-xl p-2.5"
            style={{ backgroundColor: 'rgba(148,163,184,0.12)' }}
          >
            {editing ? (
              <input
                type="text"
                value={team.name}
                onChange={(e) =>
                  onUpdateWidget({ [team.nameKey]: e.target.value })
                }
                className="w-full rounded border bg-transparent px-1.5 py-0.5 text-center text-xs font-semibold"
                style={{
                  borderColor: theme.colors.surfaceBorder,
                  color: theme.colors.textPrimary,
                }}
              />
            ) : (
              <span
                className="max-w-full truncate text-xs font-semibold"
                style={{ color: theme.colors.textSecondary }}
              >
                {team.name}
              </span>
            )}
            <div
              className="my-1.5 font-mono-tabular text-3xl font-semibold"
              style={{ color: theme.colors.accent }}
            >
              {team.score}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateWidget({ [team.scoreKey]: Math.max(0, team.score - 1) })
                }
                aria-label={`Subtract point from ${team.name}`}
                className="flex h-7 w-7 items-center justify-center rounded-md border hover:opacity-80"
                style={{
                  borderColor: theme.colors.surfaceBorder,
                  color: theme.colors.textSecondary,
                }}
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateWidget({ [team.scoreKey]: team.score + 1 })
                }
                aria-label={`Add point to ${team.name}`}
                className="flex h-7 w-7 items-center justify-center rounded-md"
                style={{
                  backgroundColor: theme.colors.accent,
                  color: theme.colors.accentText,
                }}
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function GroupMakerWidget({
  widget,
  theme,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [shuffleTick, setShuffleTick] = useState(0);

  const groupCount = Math.max(2, Math.min(8, widget.groupCount ?? 4));
  const maxNum = Math.max(4, widget.pickerMax ?? 24);

  const groups = useMemo(() => {
    const names = (widget.pickerNames ?? '')
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const pool =
      names.length >= 2
        ? [...names]
        : Array.from({ length: maxNum }, (_, i) => `#${i + 1}`);

    // Deterministic-friendly Fisher-Yates shuffle triggered by shuffleTick
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const buckets: string[][] = Array.from({ length: groupCount }, () => []);
    pool.forEach((member, idx) => {
      buckets[idx % groupCount].push(member);
    });
    return buckets;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupCount, maxNum, widget.pickerNames, shuffleTick]);

  return (
    <div className="w-[320px] sm:w-[360px] space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span
          className="flex items-center gap-1.5 font-display font-semibold"
          style={{ color: theme.colors.textPrimary }}
        >
          <Users
            className="h-3.5 w-3.5"
            style={{ color: theme.colors.accent }}
          />
          Group Maker ({groupCount})
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShuffleTick((t) => t + 1)}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold"
            style={{
              backgroundColor: theme.colors.accent,
              color: theme.colors.accentText,
            }}
          >
            <Shuffle className="h-3 w-3" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            aria-label="Configure group maker"
            className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
            style={{ color: theme.colors.textMuted }}
          >
            {editing ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Pencil className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {editing ? (
        <div className="space-y-2 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <label style={{ color: theme.colors.textMuted }}>
              Groups (2–8)
              <input
                type="number"
                min={2}
                max={8}
                value={groupCount}
                onChange={(e) =>
                  onUpdateWidget({
                    groupCount: Math.max(2, Math.min(8, Number(e.target.value) || 4)),
                  })
                }
                className="mt-1 w-full rounded border bg-transparent px-2 py-1 font-mono-tabular"
                style={{
                  borderColor: theme.colors.surfaceBorder,
                  color: theme.colors.textPrimary,
                }}
              />
            </label>
            <label style={{ color: theme.colors.textMuted }}>
              Max # (if no names)
              <input
                type="number"
                min={4}
                max={60}
                value={maxNum}
                onChange={(e) =>
                  onUpdateWidget({
                    pickerMax: Math.max(4, Math.min(60, Number(e.target.value) || 24)),
                  })
                }
                className="mt-1 w-full rounded border bg-transparent px-2 py-1 font-mono-tabular"
                style={{
                  borderColor: theme.colors.surfaceBorder,
                  color: theme.colors.textPrimary,
                }}
              />
            </label>
          </div>
          <label className="block" style={{ color: theme.colors.textMuted }}>
            Roster Names (comma-separated)
            <textarea
              rows={2}
              value={widget.pickerNames ?? ''}
              onChange={(e) => onUpdateWidget({ pickerNames: e.target.value })}
              placeholder="Alex, Maya, Liam, Priya..."
              className="mt-1 w-full rounded border bg-transparent px-2 py-1 text-xs"
              style={{
                borderColor: theme.colors.surfaceBorder,
                color: theme.colors.textPrimary,
              }}
            />
          </label>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 max-h-[210px] overflow-y-auto pr-0.5">
          {groups.map((members, idx) => (
            <div
              key={idx}
              className="rounded-lg p-2 text-xs"
              style={{ backgroundColor: 'rgba(148,163,184,0.12)' }}
            >
              <div
                className="mb-1 font-semibold"
                style={{ color: theme.colors.accent }}
              >
                Group {idx + 1}
              </div>
              <div
                className="leading-snug"
                style={{ color: theme.colors.textSecondary }}
              >
                {members.join(', ')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function QuoteCardWidget({
  widget,
  theme,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const idx = (widget.quoteIndex ?? 0) % CURATED_QUOTES.length;
  const fallbackQuote = CURATED_QUOTES[idx];
  const displayQuote = widget.customQuote?.trim() || fallbackQuote.text;
  const displayAuthor =
    widget.customQuote?.trim()
      ? widget.customQuoteAuthor?.trim() || 'Room Note'
      : fallbackQuote.author;

  return (
    <div className="w-[300px] sm:w-[340px] space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span
          className="flex items-center gap-1.5 font-display font-semibold"
          style={{ color: theme.colors.accent }}
        >
          <Quote className="h-3.5 w-3.5" />
          Daily Reflection
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              onUpdateWidget({
                customQuote: '',
                quoteIndex: (idx + 1) % CURATED_QUOTES.length,
              })
            }
            aria-label="Next quote"
            title="Next quote"
            className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
            style={{ color: theme.colors.textMuted }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            aria-label="Edit quote"
            className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
            style={{ color: theme.colors.textMuted }}
          >
            {editing ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Pencil className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {editing ? (
        <div className="space-y-2 text-xs">
          <textarea
            rows={2}
            value={widget.customQuote ?? ''}
            onChange={(e) => onUpdateWidget({ customQuote: e.target.value })}
            placeholder="Write a custom quote or word of the day..."
            className="w-full rounded border bg-transparent p-2"
            style={{
              borderColor: theme.colors.surfaceBorder,
              color: theme.colors.textPrimary,
            }}
          />
          <input
            type="text"
            value={widget.customQuoteAuthor ?? ''}
            onChange={(e) =>
              onUpdateWidget({ customQuoteAuthor: e.target.value })
            }
            placeholder="Author or label (optional)"
            className="w-full rounded border bg-transparent px-2 py-1"
            style={{
              borderColor: theme.colors.surfaceBorder,
              color: theme.colors.textPrimary,
            }}
          />
        </div>
      ) : (
        <div className="space-y-1">
          <p
            className="text-sm sm:text-base font-medium leading-relaxed"
            style={{ color: theme.colors.textPrimary }}
          >
            “{displayQuote}”
          </p>
          <p className="text-xs" style={{ color: theme.colors.textMuted }}>
            — {displayAuthor}
          </p>
        </div>
      )}
    </div>
  );
}

function ScratchpadWidget({
  widget,
  theme,
  isEditMode,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  isEditMode: boolean;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const historyRef = useRef<string[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [strokeWidth, setStrokeWidth] = useState<number>(4);
  const [savedNotice, setSavedNotice] = useState(false);

  const boardBg: WhiteboardBackground = widget.whiteboardBg ?? 'dark';
  const boardSize: EmbedSize = widget.whiteboardSize ?? 'md';
  const defaultInk = boardBg === 'dark' ? '#F8FAFC' : '#0F172A';
  const [penColor, setPenColor] = useState('#F8FAFC');

  const drawColors =
    boardBg === 'dark'
      ? ['#F8FAFC', '#FBBF24', '#38BDF8', '#34D399', '#F472B6']
      : ['#0F172A', '#D97706', '#0284C7', '#059669', '#E11D48'];

  const activeInk = drawColors.includes(penColor) ? penColor : defaultInk;

  // Load saved drawing from localStorage on mount or widget ID change
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const saved = loadWhiteboardImage(widget.id);
    if (!saved) {
      historyRef.current = [];
      setCanUndo(false);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      historyRef.current = [saved];
      setCanUndo(false);
    };
    img.src = saved;
    return () => {
      cancelled = true;
    };
  }, [widget.id]);

  const persistCanvas = (showNotice = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const ok = saveWhiteboardImage(widget.id, dataUrl);
    if (ok && showNotice) {
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 1600);
    }
  };

  const pushHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const snap = canvas.toDataURL('image/png');
    const next = [...historyRef.current, snap].slice(-16);
    historyRef.current = next;
    setCanUndo(next.length > 1);
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isEditMode) return;
    e.stopPropagation();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    if (historyRef.current.length === 0) {
      historyRef.current = [canvas.toDataURL('image/png')];
    }

    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;

    const { x, y } = getCoords(e);
    ctx.save();
    ctx.globalCompositeOperation =
      tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = activeInk;
    ctx.fillStyle = activeInk;
    ctx.lineWidth = tool === 'eraser' ? strokeWidth * 3.2 : strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y + 0.01);
    ctx.stroke();
    ctx.restore();
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || isEditMode) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.save();
    ctx.globalCompositeOperation =
      tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = activeInk;
    ctx.lineWidth = tool === 'eraser' ? strokeWidth * 3.2 : strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
  };

  const handleUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    pushHistory();
    persistCanvas(false);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || historyRef.current.length <= 1) return;

    const nextStack = historyRef.current.slice(0, -1);
    historyRef.current = nextStack;
    setCanUndo(nextStack.length > 1);
    const targetUrl = nextStack[nextStack.length - 1];

    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      persistCanvas(false);
    };
    img.src = targetUrl;
  };

  const clearPad = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pushHistory();
      persistCanvas(false);
    }
  };

  const cycleBoardBg = () => {
    const order: WhiteboardBackground[] = ['dark', 'light', 'grid'];
    const next = order[(order.indexOf(boardBg) + 1) % order.length];
    onUpdateWidget({ whiteboardBg: next });
  };

  const dimensions =
    boardSize === 'sm'
      ? 'w-[320px] h-[185px]'
      : boardSize === 'lg'
      ? 'w-[min(86vw,660px)] h-[380px]'
      : 'w-[min(78vw,460px)] h-[265px]';

  const boardStyle: React.CSSProperties =
    boardBg === 'dark'
      ? {
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          borderColor: theme.colors.surfaceBorder,
        }
      : boardBg === 'light'
      ? {
          backgroundColor: '#FFFFFF',
          borderColor: theme.colors.surfaceBorder,
        }
      : {
          backgroundColor: '#FFFFFF',
          borderColor: theme.colors.surfaceBorder,
          backgroundImage:
            'linear-gradient(to right, rgba(148, 163, 184, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.22) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        };

  return (
    <div className="space-y-2">
      {/* Header row */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="font-display font-semibold truncate"
            style={{ color: theme.colors.textPrimary }}
          >
            {widget.title || 'Drawing Whiteboard'}
          </span>
          <span
            className="text-[11px] whitespace-nowrap"
            style={{ color: savedNotice ? theme.colors.accent : theme.colors.textMuted }}
          >
            {savedNotice ? 'Saved' : 'Auto-saved'}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {(['sm', 'md', 'lg'] as EmbedSize[]).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => onUpdateWidget({ whiteboardSize: sz })}
              className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase whitespace-nowrap shrink-0"
              style={{
                backgroundColor:
                  boardSize === sz
                    ? theme.colors.accent
                    : 'rgba(148,163,184,0.16)',
                color:
                  boardSize === sz
                    ? theme.colors.accentText
                    : theme.colors.textMuted,
              }}
            >
              {sz}
            </button>
          ))}
          <button
            type="button"
            onClick={cycleBoardBg}
            title={`Board surface: ${boardBg}`}
            className="ml-0.5 flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize hover:opacity-80 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'rgba(148,163,184,0.16)',
              color: theme.colors.textSecondary,
            }}
          >
            <Grid className="h-3 w-3" />
            {boardBg}
          </button>
        </div>
      </div>

      {/* Drawing Canvas */}
      <div
        className={`relative overflow-hidden rounded-xl border ${dimensions}`}
        style={boardStyle}
      >
        <canvas
          ref={canvasRef}
          width={660}
          height={380}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          className={`h-full w-full touch-none ${
            isEditMode ? 'pointer-events-none' : 'cursor-crosshair'
          }`}
        />
        {isEditMode && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing"
          />
        )}
      </div>

      {/* Tools Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          {drawColors.map((col) => {
            const active = tool === 'pen' && activeInk === col;
            return (
              <button
                key={col}
                type="button"
                onClick={() => {
                  setPenColor(col);
                  setTool('pen');
                }}
                aria-label={`Ink color ${col}`}
                className="h-4.5 w-4.5 rounded-full border transition-transform"
                style={{
                  backgroundColor: col,
                  borderColor: active
                    ? theme.colors.accent
                    : 'rgba(148,163,184,0.45)',
                  transform: active ? 'scale(1.22)' : 'scale(1)',
                }}
              />
            );
          })}

          <div
            className="mx-1 h-4 w-px"
            style={{ backgroundColor: theme.colors.surfaceBorder }}
          />

          {[
            { label: 'S', size: 2.5 },
            { label: 'M', size: 4 },
            { label: 'L', size: 8 },
          ].map((stroke) => (
            <button
              key={stroke.label}
              type="button"
              onClick={() => {
                setStrokeWidth(stroke.size);
                setTool('pen');
              }}
              aria-label={`Pen thickness ${stroke.label}`}
              className="flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-semibold"
              style={{
                backgroundColor:
                  tool === 'pen' && strokeWidth === stroke.size
                    ? theme.colors.accent
                    : 'rgba(148,163,184,0.14)',
                color:
                  tool === 'pen' && strokeWidth === stroke.size
                    ? theme.colors.accentText
                    : theme.colors.textSecondary,
              }}
            >
              {stroke.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() =>
              setTool((prev) => (prev === 'eraser' ? 'pen' : 'eraser'))
            }
            aria-label="Eraser tool"
            title="Eraser"
            className="flex h-6 items-center gap-1 rounded-md px-2 text-[11px] font-semibold whitespace-nowrap shrink-0"
            style={{
              backgroundColor:
                tool === 'eraser'
                  ? theme.colors.accent
                  : 'rgba(148,163,184,0.14)',
              color:
                tool === 'eraser'
                  ? theme.colors.accentText
                  : theme.colors.textSecondary,
            }}
          >
            <Eraser className="h-3 w-3" />
            Erase
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            aria-label="Undo stroke"
            title="Undo"
            className="flex h-6 w-6 items-center justify-center rounded-md hover:opacity-80 disabled:opacity-35"
            style={{ color: theme.colors.textSecondary }}
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={clearPad}
            aria-label="Clear whiteboard"
            title="Clear whiteboard"
            className="flex h-6 w-6 items-center justify-center rounded-md hover:opacity-80"
            style={{ color: theme.colors.textMuted }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => persistCanvas(true)}
            aria-label="Save whiteboard to local storage"
            title="Save drawing"
            className="flex h-6 items-center gap-1 rounded-md px-2 text-[11px] font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: theme.colors.accent,
              color: theme.colors.accentText,
            }}
          >
            <Save className="h-3 w-3" />
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function evaluateMathExpression(raw: string): number | null {
  const normalized = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, String(Math.PI))
    .replace(/\s+/g, '');

  if (!normalized) return null;

  let pos = 0;

  const peek = () => normalized[pos] ?? '';
  const consume = () => normalized[pos++] ?? '';

  const parseExpression = (): number => {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const right = parsePower();
      if (op === '*') {
        val *= right;
      } else if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        val /= right;
      } else {
        if (right === 0) throw new Error('Modulo by zero');
        val %= right;
      }
    }
    return val;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    if (peek() === '^') {
      consume();
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  };

  const parseUnary = (): number => {
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    if (peek() === '(') {
      consume();
      const val = parseExpression();
      if (peek() !== ')') throw new Error('Unmatched parenthesis');
      consume();
      return val;
    }

    const start = pos;
    while (/[0-9.]/.test(peek())) {
      consume();
    }
    if (start === pos) throw new Error('Unexpected token');
    const num = Number(normalized.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('Invalid number');
    return num;
  };

  try {
    const result = parseExpression();
    if (pos !== normalized.length || !Number.isFinite(result)) {
      return null;
    }
    return Math.round(result * 1e10) / 1e10;
  } catch {
    return null;
  }
}

function formatCalcNumber(num: number): string {
  if (!Number.isFinite(num)) return 'Error';
  if (Math.abs(num) >= 1e12 || (num !== 0 && Math.abs(num) < 1e-9)) {
    return num.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return String(num);
}

function CalculatorWidget({
  widget,
  theme,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [showHistory, setShowHistory] = useState(false);
  const [justEvaluated, setJustEvaluated] = useState(false);

  const display = widget.calcDisplay ?? '0';
  const expression = widget.calcExpression ?? '';
  const history = widget.calcHistory ?? [];
  const scientific = Boolean(widget.calcScientific);

  const handleClear = () => {
    setJustEvaluated(false);
    onUpdateWidget({ calcDisplay: '0', calcExpression: '' });
  };

  const handleBackspace = () => {
    if (display === 'Error') {
      handleClear();
      return;
    }
    if (justEvaluated) {
      setJustEvaluated(false);
      onUpdateWidget({ calcDisplay: '0', calcExpression: '' });
      return;
    }
    const next = display.length <= 1 ? '0' : display.slice(0, -1);
    onUpdateWidget({ calcDisplay: next });
  };

  const handleInput = (token: string) => {
    const isOperator = ['+', '−', '×', '÷', '%'].includes(token);

    if (display === 'Error') {
      setJustEvaluated(false);
      onUpdateWidget({
        calcDisplay: isOperator ? '0' + token : token,
        calcExpression: '',
      });
      return;
    }

    if (justEvaluated) {
      setJustEvaluated(false);
      if (isOperator) {
        onUpdateWidget({
          calcDisplay: `${display}${token}`,
          calcExpression: '',
        });
      } else {
        onUpdateWidget({
          calcDisplay: token === '.' ? '0.' : token,
          calcExpression: '',
        });
      }
      return;
    }

    if (display === '0') {
      if (token === '.') {
        onUpdateWidget({ calcDisplay: '0.' });
      } else if (isOperator) {
        onUpdateWidget({ calcDisplay: `0${token}` });
      } else {
        onUpdateWidget({ calcDisplay: token });
      }
      return;
    }

    // Prevent consecutive binary operators
    const lastChar = display.slice(-1);
    if (isOperator && ['+', '−', '×', '÷', '%'].includes(lastChar)) {
      onUpdateWidget({ calcDisplay: `${display.slice(0, -1)}${token}` });
      return;
    }

    onUpdateWidget({ calcDisplay: `${display}${token}` });
  };

  const handleToggleSign = () => {
    const val = evaluateMathExpression(display);
    if (val === null) return;
    const toggled = formatCalcNumber(-val);
    onUpdateWidget({ calcDisplay: toggled });
  };

  const handleUnaryOp = (kind: 'sq' | 'sqrt') => {
    const val = evaluateMathExpression(display);
    if (val === null) {
      onUpdateWidget({ calcDisplay: 'Error' });
      return;
    }
    if (kind === 'sqrt' && val < 0) {
      onUpdateWidget({ calcDisplay: 'Error' });
      return;
    }
    const computed =
      kind === 'sq'
        ? Math.round(val * val * 1e10) / 1e10
        : Math.round(Math.sqrt(val) * 1e10) / 1e10;
    const formatted = formatCalcNumber(computed);
    const label = kind === 'sq' ? `(${display})²` : `√(${display})`;
    setJustEvaluated(true);
    onUpdateWidget({
      calcExpression: `${label} =`,
      calcDisplay: formatted,
      calcHistory: [`${label} = ${formatted}`, ...history].slice(0, 8),
    });
  };

  const handleEquals = () => {
    const val = evaluateMathExpression(display);
    if (val === null) {
      onUpdateWidget({ calcDisplay: 'Error' });
      return;
    }
    const formatted = formatCalcNumber(val);
    setJustEvaluated(true);
    onUpdateWidget({
      calcExpression: `${display} =`,
      calcDisplay: formatted,
      calcHistory: [`${display} = ${formatted}`, ...history].slice(0, 8),
    });
  };

  const keyBg = 'rgba(148,163,184,0.14)';
  const opBg = 'rgba(148,163,184,0.24)';

  return (
    <div
      tabIndex={0}
      onKeyDown={(e) => {
        if (
          ['INPUT', 'TEXTAREA'].includes(
            (e.target as HTMLElement)?.tagName ?? ''
          )
        ) {
          return;
        }
        const key = e.key;
        if (/^[0-9.()]$/.test(key)) {
          e.stopPropagation();
          handleInput(key);
        } else if (key === '+') {
          e.stopPropagation();
          handleInput('+');
        } else if (key === '-') {
          e.stopPropagation();
          handleInput('−');
        } else if (key === '*') {
          e.stopPropagation();
          handleInput('×');
        } else if (key === '/') {
          e.preventDefault();
          e.stopPropagation();
          handleInput('÷');
        } else if (key === '%') {
          e.stopPropagation();
          handleInput('%');
        } else if (key === 'Enter' || key === '=') {
          e.preventDefault();
          e.stopPropagation();
          handleEquals();
        } else if (key === 'Backspace') {
          e.stopPropagation();
          handleBackspace();
        } else if (key === 'Escape') {
          e.stopPropagation();
          handleClear();
        }
      }}
      className="w-[290px] sm:w-[310px] space-y-2.5 outline-none"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span
          className="flex items-center gap-1.5 font-display font-semibold"
          style={{ color: theme.colors.textPrimary }}
        >
          <Calculator
            className="h-3.5 w-3.5"
            style={{ color: theme.colors.accent }}
          />
          Calculator
        </span>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onUpdateWidget({ calcScientific: !scientific })}
            className="rounded px-2 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0"
            style={{
              backgroundColor: scientific ? theme.colors.accent : keyBg,
              color: scientific
                ? theme.colors.accentText
                : theme.colors.textSecondary,
            }}
          >
            Sci
          </button>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            aria-label="Toggle calculation history"
            title="Calculation history"
            className="flex h-6 w-6 items-center justify-center rounded transition-colors"
            style={{
              backgroundColor: showHistory ? theme.colors.accent : 'transparent',
              color: showHistory
                ? theme.colors.accentText
                : theme.colors.textMuted,
            }}
          >
            <History className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Display */}
      <div
        className="rounded-xl border px-3 py-2.5 text-right"
        style={{
          backgroundColor: 'rgba(15, 23, 42, 0.25)',
          borderColor: theme.colors.surfaceBorder,
        }}
      >
        <div
          className="min-h-[16px] truncate font-mono-tabular text-xs"
          style={{ color: theme.colors.textMuted }}
        >
          {expression || '\u00A0'}
        </div>
        <div
          className="mt-0.5 overflow-x-auto font-mono-tabular text-2xl sm:text-3xl font-semibold leading-tight tracking-tight whitespace-nowrap"
          style={{ color: theme.colors.textPrimary }}
        >
          {display}
        </div>
      </div>

      {/* Optional History Drawer */}
      {showHistory && (
        <div
          className="space-y-1 rounded-xl border p-2 text-xs"
          style={{
            backgroundColor: 'rgba(148,163,184,0.08)',
            borderColor: theme.colors.surfaceBorder,
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="text-[11px] font-semibold"
              style={{ color: theme.colors.textMuted }}
            >
              Recent Calculations
            </span>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => onUpdateWidget({ calcHistory: [] })}
                className="text-[11px] font-medium hover:underline"
                style={{ color: theme.colors.accent }}
              >
                Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="py-1 text-[11px]" style={{ color: theme.colors.textMuted }}>
              No calculations yet
            </p>
          ) : (
            <div className="max-h-24 space-y-1 overflow-y-auto">
              {history.map((item, i) => {
                const eqIdx = item.lastIndexOf('=');
                const valPart = eqIdx >= 0 ? item.slice(eqIdx + 1).trim() : item;
                return (
                  <button
                    key={`${item}-${i}`}
                    type="button"
                    onClick={() => {
                      setJustEvaluated(false);
                      onUpdateWidget({ calcDisplay: valPart });
                    }}
                    className="block w-full truncate rounded px-1.5 py-0.5 text-right font-mono-tabular text-[11px] hover:opacity-80"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Optional Scientific Row */}
      {scientific && (
        <div className="grid grid-cols-5 gap-1.5">
          {[
            { label: '(', action: () => handleInput('(') },
            { label: ')', action: () => handleInput(')') },
            { label: 'x²', action: () => handleUnaryOp('sq') },
            { label: '√', action: () => handleUnaryOp('sqrt') },
            { label: 'π', action: () => handleInput('π') },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={btn.action}
              className="h-8 rounded-lg font-mono-tabular text-xs font-semibold transition-opacity hover:opacity-80"
              style={{
                backgroundColor: opBg,
                color: theme.colors.textSecondary,
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>
      )}

      {/* Main Keypad */}
      <div className="grid grid-cols-4 gap-1.5">
        {[
          { label: 'C', kind: 'fn', action: handleClear },
          { label: '⌫', kind: 'fn', action: handleBackspace, icon: true },
          { label: '%', kind: 'op', action: () => handleInput('%') },
          { label: '÷', kind: 'op', action: () => handleInput('÷') },
          { label: '7', kind: 'num', action: () => handleInput('7') },
          { label: '8', kind: 'num', action: () => handleInput('8') },
          { label: '9', kind: 'num', action: () => handleInput('9') },
          { label: '×', kind: 'op', action: () => handleInput('×') },
          { label: '4', kind: 'num', action: () => handleInput('4') },
          { label: '5', kind: 'num', action: () => handleInput('5') },
          { label: '6', kind: 'num', action: () => handleInput('6') },
          { label: '−', kind: 'op', action: () => handleInput('−') },
          { label: '1', kind: 'num', action: () => handleInput('1') },
          { label: '2', kind: 'num', action: () => handleInput('2') },
          { label: '3', kind: 'num', action: () => handleInput('3') },
          { label: '+', kind: 'op', action: () => handleInput('+') },
          { label: '±', kind: 'fn', action: handleToggleSign },
          { label: '0', kind: 'num', action: () => handleInput('0') },
          { label: '.', kind: 'num', action: () => handleInput('.') },
          { label: '=', kind: 'eq', action: handleEquals },
        ].map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={btn.action}
            aria-label={btn.label === '⌫' ? 'Backspace' : btn.label}
            className="flex h-10 items-center justify-center rounded-xl font-mono-tabular text-sm font-semibold transition-transform active:scale-95 hover:opacity-90"
            style={{
              backgroundColor:
                btn.kind === 'eq'
                  ? theme.colors.accent
                  : btn.kind === 'op'
                  ? opBg
                  : keyBg,
              color:
                btn.kind === 'eq'
                  ? theme.colors.accentText
                  : btn.kind === 'op'
                  ? theme.colors.accent
                  : theme.colors.textPrimary,
            }}
          >
            {btn.icon ? <Delete className="h-4 w-4" /> : btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function StickyNoteWidget({
  widget,
  theme,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="w-[290px] sm:w-[320px] space-y-2">
      <div className="flex items-center justify-between gap-2">
        {editing ? (
          <input
            type="text"
            value={widget.title ?? 'Class Note'}
            onChange={(e) => onUpdateWidget({ title: e.target.value })}
            className="w-full rounded-md border bg-transparent px-2 py-1 font-display text-sm font-semibold focus-visible:outline-2"
            style={{
              borderColor: theme.colors.surfaceBorder,
              color: theme.colors.textPrimary,
            }}
          />
        ) : (
          <h3
            className="font-display text-sm font-semibold"
            style={{ color: theme.colors.accent }}
          >
            {widget.title || 'Class Note'}
          </h3>
        )}
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          aria-label={editing ? 'Save note' : 'Edit note'}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-opacity hover:opacity-75"
          style={{ color: theme.colors.textMuted }}
        >
          {editing ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Pencil className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {editing ? (
        <textarea
          rows={3}
          value={widget.noteText ?? ''}
          onChange={(e) => onUpdateWidget({ noteText: e.target.value })}
          className="w-full rounded-lg border bg-transparent p-2 text-sm leading-relaxed focus-visible:outline-2"
          style={{
            borderColor: theme.colors.surfaceBorder,
            color: theme.colors.textPrimary,
          }}
        />
      ) : (
        <p
          onDoubleClick={() => setEditing(true)}
          className="text-sm leading-relaxed whitespace-pre-wrap"
          style={{ color: theme.colors.textSecondary }}
        >
          {widget.noteText || 'Double-click to write a reminder or warm-up.'}
        </p>
      )}
    </div>
  );
}

function ChecklistWidget({
  widget,
  theme,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [newItemText, setNewItemText] = useState('');
  const items: ChecklistItem[] = widget.checklistItems ?? [];

  const toggleItem = (id: string) => {
    onUpdateWidget({
      checklistItems: items.map((it) =>
        it.id === id ? { ...it, done: !it.done } : it
      ),
    });
  };

  const addItem = () => {
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    onUpdateWidget({
      checklistItems: [
        ...items,
        { id: `ci-${Date.now()}`, text: trimmed, done: false },
      ],
    });
    setNewItemText('');
  };

  const deleteItem = (id: string) => {
    onUpdateWidget({
      checklistItems: items.filter((it) => it.id !== id),
    });
  };

  const doneCount = items.filter((i) => i.done).length;

  return (
    <div className="w-[290px] sm:w-[320px] space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        {editing ? (
          <input
            type="text"
            value={widget.title ?? 'Steps for Today'}
            onChange={(e) => onUpdateWidget({ title: e.target.value })}
            className="w-full rounded-md border bg-transparent px-2 py-1 font-display text-sm font-semibold"
            style={{
              borderColor: theme.colors.surfaceBorder,
              color: theme.colors.textPrimary,
            }}
          />
        ) : (
          <h3
            className="font-display text-sm font-semibold"
            style={{ color: theme.colors.accent }}
          >
            {widget.title || 'Steps for Today'}
          </h3>
        )}
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="font-mono-tabular text-xs"
            style={{ color: theme.colors.textMuted }}
          >
            {doneCount}/{items.length}
          </span>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            aria-label={editing ? 'Done editing checklist' : 'Edit checklist'}
            className="flex h-7 w-7 items-center justify-center rounded-md hover:opacity-75"
            style={{ color: theme.colors.textMuted }}
          >
            {editing ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Pencil className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => toggleItem(item.id)}
              className="flex flex-1 items-start gap-2 text-left text-sm transition-opacity hover:opacity-85"
              style={{
                color: item.done
                  ? theme.colors.textMuted
                  : theme.colors.textPrimary,
                textDecoration: item.done ? 'line-through' : 'none',
              }}
            >
              {item.done ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: theme.colors.accent }}
                />
              ) : (
                <Circle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: theme.colors.textMuted }}
                />
              )}
              <span>{item.text}</span>
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => deleteItem(item.id)}
                aria-label={`Remove ${item.text}`}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded hover:opacity-75"
                style={{ color: theme.colors.textMuted }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>

      {editing && (
        <div className="flex items-center gap-1.5 pt-1">
          <input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') addItem();
            }}
            placeholder="Add step..."
            className="min-w-0 flex-1 rounded-md border bg-transparent px-2.5 py-1 text-xs"
            style={{
              borderColor: theme.colors.surfaceBorder,
              color: theme.colors.textPrimary,
            }}
          />
          <button
            type="button"
            onClick={addItem}
            aria-label="Add checklist item"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
            style={{
              backgroundColor: theme.colors.accent,
              color: theme.colors.accentText,
            }}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

function QuickTimerWidget({
  widget,
  theme,
  chimeEnabled,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  chimeEnabled: boolean;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const duration = widget.timerDurationSec ?? 300;
  const [remaining, setRemaining] = useState(duration);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) {
      setRemaining(duration);
    }
  }, [duration, running]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (chimeEnabled) playPeriodChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, chimeEnabled]);

  const setPresetMinutes = (mins: number) => {
    setRunning(false);
    const sec = mins * 60;
    onUpdateWidget({ timerDurationSec: sec });
    setRemaining(sec);
  };

  return (
    <div className="w-[260px] space-y-3 text-center">
      <div className="flex items-center justify-between text-xs">
        <span
          className="font-display font-semibold"
          style={{ color: theme.colors.textSecondary }}
        >
          Activity Timer
        </span>
        <div className="flex items-center gap-1">
          {[5, 10, 15].map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => setPresetMinutes(mins)}
              className="rounded px-1.5 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-80"
              style={{
                backgroundColor:
                  duration === mins * 60
                    ? theme.colors.accent
                    : 'rgba(148,163,184,0.16)',
                color:
                  duration === mins * 60
                    ? theme.colors.accentText
                    : theme.colors.textSecondary,
              }}
            >
              {mins}m
            </button>
          ))}
        </div>
      </div>

      <div
        className="font-mono-tabular text-4xl font-semibold leading-none"
        style={{ color: theme.colors.textPrimary }}
      >
        {formatCountdown(remaining)}
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (remaining === 0) setRemaining(duration);
            setRunning((r) => !r);
          }}
          className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
          style={{
            backgroundColor: theme.colors.accent,
            color: theme.colors.accentText,
          }}
        >
          {running ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              Start
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setRemaining(duration);
          }}
          aria-label="Reset activity timer"
          className="flex h-8 w-8 items-center justify-center rounded-lg border transition-opacity hover:opacity-75"
          style={{
            borderColor: theme.colors.surfaceBorder,
            color: theme.colors.textSecondary,
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function StopwatchWidget({ theme }: { theme: SmartboardTheme }) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  return (
    <div className="w-[240px] space-y-3 text-center">
      <div className="flex items-center justify-between text-xs">
        <span
          className="font-display font-semibold"
          style={{ color: theme.colors.textSecondary }}
        >
          Lab Stopwatch
        </span>
        <span style={{ color: theme.colors.textMuted }}>Count Up</span>
      </div>

      <div
        className="font-mono-tabular text-4xl font-semibold leading-none"
        style={{ color: theme.colors.textPrimary }}
      >
        {formatCountdown(elapsed)}
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
          style={{
            backgroundColor: theme.colors.accent,
            color: theme.colors.accentText,
          }}
        >
          {running ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              Start
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setElapsed(0);
          }}
          aria-label="Reset stopwatch"
          className="flex h-8 w-8 items-center justify-center rounded-lg border transition-opacity hover:opacity-75"
          style={{
            borderColor: theme.colors.surfaceBorder,
            color: theme.colors.textSecondary,
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function RandomPickerWidget({
  widget,
  theme,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [result, setResult] = useState<string>('—');
  const [editing, setEditing] = useState(false);

  const maxNum = widget.pickerMax ?? 28;
  const namesList = (widget.pickerNames ?? '')
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const pickRandom = () => {
    if (namesList.length > 0) {
      const choice = namesList[Math.floor(Math.random() * namesList.length)];
      setResult(choice);
    } else {
      const n = Math.floor(Math.random() * Math.max(2, maxNum)) + 1;
      setResult(`#${n}`);
    }
  };

  const rollDice = () => {
    const d = Math.floor(Math.random() * 6) + 1;
    setResult(`Rolled ${d}`);
  };

  return (
    <div className="w-[260px] space-y-2.5 text-center">
      <div className="flex items-center justify-between text-xs">
        <span
          className="font-display font-semibold"
          style={{ color: theme.colors.textSecondary }}
        >
          Quick Picker
        </span>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          aria-label="Configure picker"
          className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
          style={{ color: theme.colors.textMuted }}
        >
          {editing ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Pencil className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {editing ? (
        <div className="space-y-2 text-left text-xs">
          <label className="block" style={{ color: theme.colors.textMuted }}>
            Max Number (1–N)
            <input
              type="number"
              min={2}
              max={999}
              value={maxNum}
              onChange={(e) =>
                onUpdateWidget({
                  pickerMax: Math.max(2, Number(e.target.value) || 28),
                })
              }
              className="mt-1 w-full rounded border bg-transparent px-2 py-1 font-mono-tabular"
              style={{
                borderColor: theme.colors.surfaceBorder,
                color: theme.colors.textPrimary,
              }}
            />
          </label>
          <label className="block" style={{ color: theme.colors.textMuted }}>
            Or Roster Names (comma-separated)
            <textarea
              rows={2}
              value={widget.pickerNames ?? ''}
              onChange={(e) => onUpdateWidget({ pickerNames: e.target.value })}
              placeholder="Alex, Maya, Liam, Priya..."
              className="mt-1 w-full rounded border bg-transparent px-2 py-1 text-xs"
              style={{
                borderColor: theme.colors.surfaceBorder,
                color: theme.colors.textPrimary,
              }}
            />
          </label>
        </div>
      ) : (
        <>
          <div
            className="font-display text-3xl font-semibold tracking-tight truncate py-1"
            style={{ color: theme.colors.accent }}
          >
            {result}
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={pickRandom}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: theme.colors.accent,
                color: theme.colors.accentText,
              }}
            >
              <Shuffle className="h-3.5 w-3.5" />
              {namesList.length > 0 ? 'Pick Name' : `Pick 1–${maxNum}`}
            </button>
            <button
              type="button"
              onClick={rollDice}
              aria-label="Roll 6-sided die"
              className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:opacity-80"
              style={{
                borderColor: theme.colors.surfaceBorder,
                color: theme.colors.textSecondary,
              }}
            >
              <Dices className="h-3.5 w-3.5" />
              Die
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function EventCountdownWidget({
  widget,
  theme,
  effectiveNow,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  effectiveNow: Date;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const name = widget.eventName ?? 'Winter Break';
  const targetStr = widget.eventDate ?? '2026-12-19';

  const targetDate = new Date(`${targetStr}T00:00:00`);
  const todayMidnight = new Date(
    effectiveNow.getFullYear(),
    effectiveNow.getMonth(),
    effectiveNow.getDate()
  );
  const diffDays = Math.ceil(
    (targetDate.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="w-[260px] space-y-2 text-center">
      <div className="flex items-center justify-between text-xs">
        <span
          className="flex items-center gap-1.5 font-display font-semibold"
          style={{ color: theme.colors.textSecondary }}
        >
          <Calendar
            className="h-3.5 w-3.5"
            style={{ color: theme.colors.accent }}
          />
          {name}
        </span>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          aria-label="Edit event countdown"
          className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
          style={{ color: theme.colors.textMuted }}
        >
          {editing ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Pencil className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {editing ? (
        <div className="space-y-2 text-left text-xs">
          <input
            type="text"
            value={name}
            onChange={(e) => onUpdateWidget({ eventName: e.target.value })}
            placeholder="Event name"
            className="w-full rounded border bg-transparent px-2 py-1"
            style={{
              borderColor: theme.colors.surfaceBorder,
              color: theme.colors.textPrimary,
            }}
          />
          <input
            type="date"
            value={targetStr}
            onChange={(e) => onUpdateWidget({ eventDate: e.target.value })}
            className="w-full rounded border bg-transparent px-2 py-1 font-mono-tabular"
            style={{
              borderColor: theme.colors.surfaceBorder,
              color: theme.colors.textPrimary,
            }}
          />
        </div>
      ) : (
        <div>
          <div
            className="font-mono-tabular text-3xl font-semibold leading-tight"
            style={{ color: theme.colors.accent }}
          >
            {diffDays > 0
              ? `${diffDays} ${diffDays === 1 ? 'Day' : 'Days'}`
              : diffDays === 0
              ? 'Today'
              : 'Completed'}
          </div>
          <div
            className="mt-0.5 text-xs"
            style={{ color: theme.colors.textMuted }}
          >
            {targetDate.toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function TallyCounterWidget({
  widget,
  theme,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const options: TallyOption[] = widget.tallyOptions ?? [
    { id: 't1', label: 'Option A', count: 0 },
    { id: 't2', label: 'Option B', count: 0 },
    { id: 't3', label: 'Option C', count: 0 },
  ];

  const adjust = (id: string, delta: number) => {
    onUpdateWidget({
      tallyOptions: options.map((o) =>
        o.id === id ? { ...o, count: Math.max(0, o.count + delta) } : o
      ),
    });
  };

  const resetAll = () => {
    onUpdateWidget({
      tallyOptions: options.map((o) => ({ ...o, count: 0 })),
    });
  };

  return (
    <div className="w-[280px] space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        {editing ? (
          <input
            type="text"
            value={widget.title ?? 'Class Tally'}
            onChange={(e) => onUpdateWidget({ title: e.target.value })}
            className="w-full rounded border bg-transparent px-2 py-1 font-display font-semibold"
            style={{
              borderColor: theme.colors.surfaceBorder,
              color: theme.colors.textPrimary,
            }}
          />
        ) : (
          <span
            className="font-display font-semibold"
            style={{ color: theme.colors.textPrimary }}
          >
            {widget.title || 'Class Tally'}
          </span>
        )}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={resetAll}
            aria-label="Reset tally counts"
            className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
            style={{ color: theme.colors.textMuted }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            aria-label="Edit tally labels"
            className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
            style={{ color: theme.colors.textMuted }}
          >
            {editing ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Pencil className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        {options.map((opt) => (
          <div
            key={opt.id}
            className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5"
            style={{ backgroundColor: 'rgba(148,163,184,0.12)' }}
          >
            {editing ? (
              <input
                type="text"
                value={opt.label}
                onChange={(e) =>
                  onUpdateWidget({
                    tallyOptions: options.map((o) =>
                      o.id === opt.id ? { ...o, label: e.target.value } : o
                    ),
                  })
                }
                className="min-w-0 flex-1 rounded border bg-transparent px-1.5 py-0.5 text-xs"
                style={{
                  borderColor: theme.colors.surfaceBorder,
                  color: theme.colors.textPrimary,
                }}
              />
            ) : (
              <span
                className="truncate text-xs font-medium"
                style={{ color: theme.colors.textSecondary }}
              >
                {opt.label}
              </span>
            )}

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => adjust(opt.id, -1)}
                aria-label={`Decrease ${opt.label}`}
                className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
                style={{ color: theme.colors.textMuted }}
              >
                <Minus className="h-3 w-3" />
              </button>
              <span
                className="min-w-[24px] text-center font-mono-tabular text-sm font-semibold"
                style={{ color: theme.colors.accent }}
              >
                {opt.count}
              </span>
              <button
                type="button"
                onClick={() => adjust(opt.id, 1)}
                aria-label={`Increase ${opt.label}`}
                className="flex h-6 w-6 items-center justify-center rounded"
                style={{
                  backgroundColor: theme.colors.accent,
                  color: theme.colors.accentText,
                }}
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AssignmentsWidget({
  widget,
  theme,
  effectiveNow,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  effectiveNow: Date;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'today' | 'upcoming'>('all');
  const [subjectDraft, setSubjectDraft] = useState('');
  const [titleDraft, setTitleDraft] = useState('');
  const [notesDraft, setNotesDraft] = useState('');

  const todayIso = `${effectiveNow.getFullYear()}-${String(
    effectiveNow.getMonth() + 1
  ).padStart(2, '0')}-${String(effectiveNow.getDate()).padStart(2, '0')}`;
  const [dueDraft, setDueDraft] = useState(todayIso);

  const items: AssignmentItem[] = widget.assignments ?? [];

  const todayMidnight = useMemo(
    () =>
      new Date(
        effectiveNow.getFullYear(),
        effectiveNow.getMonth(),
        effectiveNow.getDate()
      ),
    [effectiveNow]
  );

  const getDueMeta = (dueDate: string) => {
    if (!dueDate) {
      return {
        diffDays: 0,
        label: 'Ongoing',
        tone: 'neutral' as const,
      };
    }
    const target = new Date(`${dueDate}T00:00:00`);
    if (Number.isNaN(target.getTime())) {
      return {
        diffDays: 999,
        label: dueDate,
        tone: 'neutral' as const,
      };
    }
    const diffDays = Math.round(
      (target.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24)
    );
    const shortDate = target.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });

    if (diffDays < 0) {
      return {
        diffDays,
        label: `Overdue · ${shortDate}`,
        tone: 'overdue' as const,
      };
    }
    if (diffDays === 0) {
      return {
        diffDays,
        label: 'Due Today',
        tone: 'today' as const,
      };
    }
    if (diffDays === 1) {
      return {
        diffDays,
        label: `Tomorrow · ${shortDate}`,
        tone: 'soon' as const,
      };
    }
    return {
      diffDays,
      label: `In ${diffDays}d · ${shortDate}`,
      tone: 'neutral' as const,
    };
  };

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return (a.dueDate || '9999-99-99').localeCompare(
        b.dueDate || '9999-99-99'
      );
    });
  }, [items]);

  const filteredItems = useMemo(() => {
    return sortedItems.filter((item) => {
      if (filter === 'all') return true;
      const meta = getDueMeta(item.dueDate);
      if (filter === 'today') return meta.diffDays <= 0;
      return meta.diffDays > 0;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortedItems, filter, todayIso]);

  const toggleDone = (id: string) => {
    onUpdateWidget({
      assignments: items.map((it) =>
        it.id === id ? { ...it, done: !it.done } : it
      ),
    });
  };

  const deleteAssignment = (id: string) => {
    onUpdateWidget({
      assignments: items.filter((it) => it.id !== id),
    });
  };

  const clearCompleted = () => {
    onUpdateWidget({
      assignments: items.filter((it) => !it.done),
    });
  };

  const addAssignment = () => {
    const cleanTitle = titleDraft.trim();
    if (!cleanTitle) return;
    const next: AssignmentItem = {
      id: `asg-${Date.now()}`,
      subject: subjectDraft.trim() || 'Class',
      title: cleanTitle,
      dueDate: dueDraft || todayIso,
      notes: notesDraft.trim(),
      done: false,
    };
    onUpdateWidget({
      assignments: [...items, next],
    });
    setSubjectDraft('');
    setTitleDraft('');
    setNotesDraft('');
    setDueDraft(todayIso);
  };

  const completedCount = items.filter((i) => i.done).length;

  return (
    <div className="w-[330px] sm:w-[390px] space-y-2.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        {editing ? (
          <input
            type="text"
            value={widget.title ?? "Today’s Assignments"}
            onChange={(e) => onUpdateWidget({ title: e.target.value })}
            className="min-w-0 flex-1 rounded-md border bg-transparent px-2 py-1 font-display text-sm font-semibold"
            style={{
              borderColor: theme.colors.surfaceBorder,
              color: theme.colors.textPrimary,
            }}
          />
        ) : (
          <h3
            className="flex items-center gap-1.5 font-display text-sm font-semibold truncate"
            style={{ color: theme.colors.textPrimary }}
          >
            <ClipboardList
              className="h-4 w-4 shrink-0"
              style={{ color: theme.colors.accent }}
            />
            <span className="truncate">
              {widget.title || "Today’s Assignments"}
            </span>
          </h3>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="font-mono-tabular text-xs"
            style={{ color: theme.colors.textMuted }}
          >
            {items.length - completedCount} left
          </span>
          <button
            type="button"
            onClick={() => {
              setDueDraft(todayIso);
              setEditing((v) => !v);
            }}
            aria-label={
              editing ? 'Done editing assignments' : 'Edit assignments'
            }
            title={editing ? 'Done editing' : 'Add or edit assignments'}
            className="flex h-7 w-7 items-center justify-center rounded-md hover:opacity-75"
            style={{ color: theme.colors.textMuted }}
          >
            {editing ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Pencil className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      {!editing && (
        <div
          className="grid grid-cols-3 gap-1 rounded-lg p-1 text-[11px] font-semibold"
          style={{ backgroundColor: 'rgba(148,163,184,0.14)' }}
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'today', label: 'Due Today' },
              { id: 'upcoming', label: 'Upcoming' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className="rounded-md px-2 py-1 transition-colors whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: active ? theme.colors.accent : 'transparent',
                  color: active
                    ? theme.colors.accentText
                    : theme.colors.textSecondary,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Assignment Rows */}
      <div className="max-h-[250px] space-y-1.5 overflow-y-auto pr-0.5">
        {filteredItems.length === 0 ? (
          <p
            className="py-3 text-center text-xs"
            style={{ color: theme.colors.textMuted }}
          >
            {items.length === 0
              ? 'No assignments posted yet. Click the pencil icon to add one.'
              : filter === 'today'
              ? 'Nothing due today.'
              : 'No upcoming assignments.'}
          </p>
        ) : (
          filteredItems.map((item) => {
            const meta = getDueMeta(item.dueDate);
            const dueColor = item.done
              ? theme.colors.textMuted
              : meta.tone === 'overdue'
              ? '#F87171'
              : meta.tone === 'today'
              ? theme.colors.accent
              : theme.colors.textMuted;

            return (
              <div
                key={item.id}
                className="flex items-start justify-between gap-2.5 rounded-xl px-2.5 py-2"
                style={{ backgroundColor: 'rgba(148,163,184,0.11)' }}
              >
                <button
                  type="button"
                  onClick={() => toggleDone(item.id)}
                  className="flex min-w-0 flex-1 items-start gap-2 text-left transition-opacity hover:opacity-85"
                >
                  {item.done ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: theme.colors.accent }}
                    />
                  ) : (
                    <Circle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: theme.colors.textMuted }}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs sm:text-sm font-medium leading-snug ${
                        item.done ? 'line-through opacity-60' : ''
                      }`}
                      style={{ color: theme.colors.textPrimary }}
                    >
                      {item.subject && (
                        <span
                          className="font-semibold"
                          style={{
                            color: item.done
                              ? theme.colors.textMuted
                              : theme.colors.accent,
                          }}
                        >
                          {item.subject} ·{' '}
                        </span>
                      )}
                      {item.title}
                    </div>
                    {item.notes && (
                      <div
                        className={`mt-0.5 text-[11px] leading-snug ${
                          item.done ? 'line-through opacity-55' : ''
                        }`}
                        style={{ color: theme.colors.textMuted }}
                      >
                        {item.notes}
                      </div>
                    )}
                  </div>
                </button>

                <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                  <span
                    className="font-mono-tabular text-[11px] font-semibold whitespace-nowrap"
                    style={{ color: dueColor }}
                  >
                    {meta.label}
                  </span>
                  {editing && (
                    <button
                      type="button"
                      onClick={() => deleteAssignment(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75"
                      style={{ color: theme.colors.textMuted }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add New Assignment Form in Edit Mode */}
      {editing && (
        <div
          className="space-y-2 rounded-xl border p-2.5 text-xs"
          style={{ borderColor: theme.colors.surfaceBorder }}
        >
          <div className="grid grid-cols-[95px_1fr] gap-1.5">
            <input
              type="text"
              value={subjectDraft}
              onChange={(e) => setSubjectDraft(e.target.value)}
              placeholder="Subject"
              className="rounded-md border bg-transparent px-2 py-1 text-xs"
              style={{
                borderColor: theme.colors.surfaceBorder,
                color: theme.colors.textPrimary,
              }}
            />
            <input
              type="text"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addAssignment();
              }}
              placeholder="Assignment title..."
              className="min-w-0 rounded-md border bg-transparent px-2 py-1 text-xs"
              style={{
                borderColor: theme.colors.surfaceBorder,
                color: theme.colors.textPrimary,
              }}
            />
          </div>

          <div className="grid grid-cols-[130px_1fr] gap-1.5">
            <input
              type="date"
              value={dueDraft}
              onChange={(e) => setDueDraft(e.target.value)}
              className="rounded-md border bg-transparent px-2 py-1 font-mono-tabular text-xs"
              style={{
                borderColor: theme.colors.surfaceBorder,
                color: theme.colors.textPrimary,
              }}
            />
            <input
              type="text"
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addAssignment();
              }}
              placeholder="Notes (optional, e.g. Page 14)"
              className="min-w-0 rounded-md border bg-transparent px-2 py-1 text-xs"
              style={{
                borderColor: theme.colors.surfaceBorder,
                color: theme.colors.textPrimary,
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            {completedCount > 0 ? (
              <button
                type="button"
                onClick={clearCompleted}
                className="text-[11px] font-medium hover:underline"
                style={{ color: theme.colors.textMuted }}
              >
                Clear {completedCount} done
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={addAssignment}
              disabled={!titleDraft.trim()}
              className="flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-opacity disabled:opacity-45 whitespace-nowrap shrink-0"
              style={{
                backgroundColor: theme.colors.accent,
                color: theme.colors.accentText,
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Assignment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const VOICE_DB_PRESETS: Array<{ mode: VoiceLevelMode; label: string; db: number }> = [
  { mode: 'silent', label: 'Silent', db: 45 },
  { mode: 'whisper', label: 'Whisper', db: 55 },
  { mode: 'partner', label: 'Partner', db: 65 },
  { mode: 'group', label: 'Group', db: 75 },
];

function VoiceLevelWidget({
  widget,
  theme,
  onUpdateWidget,
}: {
  widget: SmartboardWidget;
  theme: SmartboardTheme;
  onUpdateWidget: (patch: Partial<SmartboardWidget>) => void;
}) {
  const [activeTab, setActiveTab] = useState<'monitor' | 'advanced'>('monitor');
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [liveDb, setLiveDb] = useState<number>(0);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const smoothedDbRef = useRef<number>(35);
  const overSinceRef = useRef<number | null>(null);
  const lastChimeAtRef = useRef<number>(0);

  const currentMode = widget.voiceLevel ?? 'partner';
  const activeMode =
    VOICE_MODES.find((v) => v.id === currentMode) ?? VOICE_MODES[2];
  const dbLimit = Math.max(35, Math.min(100, widget.voiceDbLimit ?? 65));
  const dbOffset = Math.max(-20, Math.min(20, widget.voiceDbOffset ?? 0));
  const alertChime = Boolean(widget.voiceAlertChime);

  const dbLimitRef = useRef(dbLimit);
  const dbOffsetRef = useRef(dbOffset);
  const alertChimeRef = useRef(alertChime);

  useEffect(() => {
    dbLimitRef.current = dbLimit;
  }, [dbLimit]);

  useEffect(() => {
    dbOffsetRef.current = dbOffset;
  }, [dbOffset]);

  useEffect(() => {
    alertChimeRef.current = alertChime;
  }, [alertChime]);

  const stopMic = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    overSinceRef.current = null;
    setMicActive(false);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const startMic = async () => {
    setMicError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Microphone API unavailable in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);

      const buffer = new Float32Array(analyser.fftSize);
      streamRef.current = stream;
      audioCtxRef.current = ctx;
      smoothedDbRef.current = 35;
      setMicActive(true);

      const tick = () => {
        if (!streamRef.current) return;
        analyser.getFloatTimeDomainData(buffer);
        let sumSquares = 0;
        for (let i = 0; i < buffer.length; i++) {
          sumSquares += buffer[i] * buffer[i];
        }
        const rms = Math.sqrt(sumSquares / buffer.length);
        const dbfs = 20 * Math.log10(Math.max(rms, 1e-6));
        const rawApproxDb = Math.max(
          25,
          Math.min(105, dbfs + 98 + dbOffsetRef.current)
        );
        const nextDb = smoothedDbRef.current * 0.72 + rawApproxDb * 0.28;
        smoothedDbRef.current = nextDb;
        const rounded = Math.round(nextDb);
        setLiveDb(rounded);

        const now = Date.now();
        if (rounded > dbLimitRef.current) {
          if (overSinceRef.current === null) {
            overSinceRef.current = now;
          } else if (
            alertChimeRef.current &&
            now - overSinceRef.current >= 1500 &&
            now - lastChimeAtRef.current >= 6000
          ) {
            lastChimeAtRef.current = now;
            playPeriodChime();
          }
        } else {
          overSinceRef.current = null;
        }

        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);
    } catch {
      stopMic();
      setMicError('Microphone permission denied or no mic found.');
    }
  };

  const isOverLimit = micActive && liveDb > dbLimit;
  const meterPercent = micActive
    ? Math.max(0, Math.min(100, ((liveDb - 25) / 80) * 100))
    : 0;
  const limitPercent = Math.max(0, Math.min(100, ((dbLimit - 25) / 80) * 100));

  return (
    <div className="w-[330px] sm:w-[370px] space-y-2.5">
      {/* Header & Tabs */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Volume2
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: theme.colors.accent }}
            />
            <span
              className="font-display font-semibold"
              style={{ color: theme.colors.textPrimary }}
            >
              Voice Level
            </span>
          </div>
          <div
            className="truncate text-[11px]"
            style={{ color: theme.colors.textMuted }}
          >
            {activeMode.hint} · Limit {dbLimit} dB
          </div>
        </div>

        <div
          className="flex items-center gap-1 rounded-lg p-0.5 shrink-0"
          style={{ backgroundColor: 'rgba(148,163,184,0.14)' }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('monitor')}
            className="rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0"
            style={{
              backgroundColor:
                activeTab === 'monitor' ? theme.colors.accent : 'transparent',
              color:
                activeTab === 'monitor'
                  ? theme.colors.accentText
                  : theme.colors.textSecondary,
            }}
          >
            Monitor
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('advanced')}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0"
            style={{
              backgroundColor:
                activeTab === 'advanced' ? theme.colors.accent : 'transparent',
              color:
                activeTab === 'advanced'
                  ? theme.colors.accentText
                  : theme.colors.textSecondary,
            }}
          >
            <SlidersHorizontal className="h-3 w-3" />
            Advanced
          </button>
        </div>
      </div>

      {activeTab === 'monitor' ? (
        <>
          {/* Expectation Mode Selector */}
          <div
            className="grid grid-cols-4 gap-1 rounded-lg p-1"
            style={{ backgroundColor: 'rgba(148,163,184,0.14)' }}
          >
            {VOICE_MODES.map((mode) => {
              const selected = currentMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onUpdateWidget({ voiceLevel: mode.id })}
                  className="rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: selected
                      ? theme.colors.accent
                      : 'transparent',
                    color: selected
                      ? theme.colors.accentText
                      : theme.colors.textSecondary,
                  }}
                >
                  {mode.label.split(' · ')[1]}
                </button>
              );
            })}
          </div>

          {/* Live Microphone dB Meter */}
          <div
            className="rounded-xl border p-2.5 space-y-2"
            style={{
              backgroundColor: 'rgba(148,163,184,0.1)',
              borderColor: isOverLimit ? '#EF4444' : theme.colors.surfaceBorder,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span
                  className="font-mono-tabular text-2xl font-semibold leading-none"
                  style={{
                    color: isOverLimit ? '#F87171' : theme.colors.textPrimary,
                  }}
                >
                  {micActive ? `${liveDb}` : '--'}
                </span>
                <span
                  className="font-mono-tabular text-xs font-medium"
                  style={{ color: theme.colors.textMuted }}
                >
                  dB / {dbLimit} dB max
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (micActive) stopMic();
                  else void startMic();
                }}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: micActive
                    ? '#EF4444'
                    : theme.colors.accent,
                  color: micActive ? '#FFFFFF' : theme.colors.accentText,
                }}
              >
                {micActive ? (
                  <>
                    <MicOff className="h-3.5 w-3.5" />
                    Stop Mic
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5" />
                    Start Mic
                  </>
                )}
              </button>
            </div>

            {/* Meter Track with dB Limit Marker */}
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-900/40">
              <div
                className="h-full rounded-full transition-all duration-100"
                style={{
                  width: `${meterPercent}%`,
                  backgroundColor: isOverLimit ? '#EF4444' : theme.colors.accent,
                }}
              />
              <div
                aria-hidden="true"
                title={`Limit: ${dbLimit} dB`}
                className="absolute inset-y-0 w-0.5 bg-white shadow"
                style={{ left: `${limitPercent}%` }}
              />
            </div>

            {/* Explicit State Text (dual-coded with icon) */}
            <div className="flex items-center justify-between text-[11px]">
              {micError ? (
                <span className="flex items-center gap-1 text-rose-400 font-medium">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  {micError}
                </span>
              ) : micActive ? (
                isOverLimit ? (
                  <span className="flex items-center gap-1 text-rose-400 font-semibold">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    Over Limit (+{liveDb - dbLimit} dB)
                  </span>
                ) : (
                  <span
                    className="flex items-center gap-1 font-medium"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: theme.colors.accent }}
                    />
                    Within Limit
                  </span>
                )
              ) : (
                <span style={{ color: theme.colors.textMuted }}>
                  Tap Start Mic to detect room volume in dB
                </span>
              )}
              <span
                className="font-mono-tabular"
                style={{ color: theme.colors.textMuted }}
              >
                25–105 dB
              </span>
            </div>
          </div>
        </>
      ) : (
        /* Advanced Tab: dB Volume Limit, Presets, Calibration & Alert Chime */
        <div
          className="rounded-xl border p-3 space-y-3 text-xs"
          style={{
            backgroundColor: 'rgba(148,163,184,0.1)',
            borderColor: theme.colors.surfaceBorder,
          }}
        >
          {/* Volume Limit Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`db-limit-${widget.id}`}
                className="font-semibold"
                style={{ color: theme.colors.textPrimary }}
              >
                Volume Limit: {dbLimit} dB
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateWidget({
                      voiceDbLimit: Math.max(35, dbLimit - 1),
                    })
                  }
                  aria-label="Decrease dB limit"
                  className="flex h-6 w-6 items-center justify-center rounded border hover:opacity-80"
                  style={{
                    borderColor: theme.colors.surfaceBorder,
                    color: theme.colors.textSecondary,
                  }}
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span
                  className="min-w-[46px] text-center font-mono-tabular font-semibold"
                  style={{ color: theme.colors.accent }}
                >
                  {dbLimit} dB
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateWidget({
                      voiceDbLimit: Math.min(100, dbLimit + 1),
                    })
                  }
                  aria-label="Increase dB limit"
                  className="flex h-6 w-6 items-center justify-center rounded border hover:opacity-80"
                  style={{
                    borderColor: theme.colors.surfaceBorder,
                    color: theme.colors.textSecondary,
                  }}
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
            <input
              id={`db-limit-${widget.id}`}
              type="range"
              min={35}
              max={100}
              step={1}
              value={dbLimit}
              onChange={(e) =>
                onUpdateWidget({ voiceDbLimit: Number(e.target.value) })
              }
              className="w-full accent-current"
              style={{ color: theme.colors.accent }}
            />
          </div>

          {/* Quick dB Presets */}
          <div className="space-y-1">
            <div
              className="text-[11px]"
              style={{ color: theme.colors.textMuted }}
            >
              Quick Limit Presets
            </div>
            <div className="grid grid-cols-4 gap-1">
              {VOICE_DB_PRESETS.map((p) => {
                const active = dbLimit === p.db;
                return (
                  <button
                    key={p.mode}
                    type="button"
                    onClick={() =>
                      onUpdateWidget({
                        voiceLevel: p.mode,
                        voiceDbLimit: p.db,
                      })
                    }
                    className="rounded-md px-1.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor: active
                        ? theme.colors.accent
                        : 'rgba(148,163,184,0.16)',
                      color: active
                        ? theme.colors.accentText
                        : theme.colors.textSecondary,
                    }}
                  >
                    {p.db} dB
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mic Calibration Offset */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`db-offset-${widget.id}`}
                style={{ color: theme.colors.textSecondary }}
              >
                Mic Calibration Offset: {dbOffset >= 0 ? `+${dbOffset}` : dbOffset} dB
              </label>
              {dbOffset !== 0 && (
                <button
                  type="button"
                  onClick={() => onUpdateWidget({ voiceDbOffset: 0 })}
                  className="text-[11px] font-medium hover:underline"
                  style={{ color: theme.colors.accent }}
                >
                  Reset
                </button>
              )}
            </div>
            <input
              id={`db-offset-${widget.id}`}
              type="range"
              min={-20}
              max={20}
              step={1}
              value={dbOffset}
              onChange={(e) =>
                onUpdateWidget({ voiceDbOffset: Number(e.target.value) })
              }
              className="w-full accent-current"
              style={{ color: theme.colors.accent }}
            />
          </div>

          {/* Alert Chime Toggle */}
          <label className="flex items-center justify-between gap-2 cursor-pointer pt-0.5">
            <span style={{ color: theme.colors.textSecondary }}>
              Play chime if over limit for 1.5s
            </span>
            <input
              type="checkbox"
              checked={alertChime}
              onChange={(e) =>
                onUpdateWidget({ voiceAlertChime: e.target.checked })
              }
              className="h-4 w-4 rounded"
              style={{ accentColor: theme.colors.accent }}
            />
          </label>
        </div>
      )}
    </div>
  );
}


