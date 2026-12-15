export interface SchedulePeriod {
  id: string;
  name: string;
  /** 24-hour "HH:MM" */
  start: string;
  /** 24-hour "HH:MM" */
  end: string;
}

export interface SchedulePreset {
  id: string;
  label: string;
  periods: SchedulePeriod[];
  fridayPeriods: SchedulePeriod[];
}

export const SCHEDULE_PRESETS: SchedulePreset[] = [
  {
    id: 'dmc-cbe',
    label: 'Dr. Martha Cohen (CBE)',
    periods: [
      { id: 'dmc-hr', name: 'Homeroom', start: '08:37', end: '08:47' },
      { id: 'dmc-p1', name: 'Period 1', start: '08:47', end: '09:42' },
      { id: 'dmc-nb', name: 'Nutrition Break', start: '09:42', end: '09:57' },
      { id: 'dmc-p2', name: 'Period 2', start: '09:57', end: '10:52' },
      { id: 'dmc-p3', name: 'Period 3', start: '10:52', end: '11:47' },
      { id: 'dmc-p4', name: 'Period 4', start: '11:47', end: '12:41' },
      { id: 'dmc-lunch', name: 'Lunch', start: '12:41', end: '13:23' },
      { id: 'dmc-p5', name: 'Period 5', start: '13:23', end: '14:12' },
      { id: 'dmc-p6', name: 'Period 6', start: '14:12', end: '15:00' },
    ],
    fridayPeriods: [
      { id: 'dmcf-hr', name: 'Homeroom', start: '08:37', end: '08:45' },
      { id: 'dmcf-p1', name: 'Period 1', start: '08:45', end: '09:38' },
      { id: 'dmcf-nb', name: 'Nutrition Break', start: '09:38', end: '09:53' },
      { id: 'dmcf-p2', name: 'Period 2', start: '09:53', end: '10:45' },
      { id: 'dmcf-p3', name: 'Period 3', start: '10:45', end: '11:37' },
      { id: 'dmcf-p4', name: 'Period 4', start: '11:37', end: '12:30' },
    ],
  },
  {
    id: 'standard-7',
    label: 'Standard 7-Period',
    periods: [
      { id: 'p1', name: 'Period 1', start: '08:00', end: '08:50' },
      { id: 'p2', name: 'Period 2', start: '08:55', end: '09:45' },
      { id: 'p3', name: 'Period 3', start: '09:50', end: '10:40' },
      { id: 'p4', name: 'Period 4', start: '10:45', end: '11:35' },
      { id: 'lunch', name: 'Lunch', start: '11:35', end: '12:15' },
      { id: 'p5', name: 'Period 5', start: '12:20', end: '13:10' },
      { id: 'p6', name: 'Period 6', start: '13:15', end: '14:05' },
      { id: 'p7', name: 'Period 7', start: '14:10', end: '15:00' },
    ],
    fridayPeriods: [
      { id: 'fp1', name: 'Period 1', start: '08:00', end: '08:40' },
      { id: 'fp2', name: 'Period 2', start: '08:45', end: '09:25' },
      { id: 'fp3', name: 'Period 3', start: '09:30', end: '10:10' },
      { id: 'fp4', name: 'Period 4', start: '10:15', end: '10:55' },
      { id: 'fp5', name: 'Period 5', start: '11:00', end: '11:40' },
      { id: 'fp6', name: 'Period 6', start: '11:45', end: '12:25' },
    ],
  },
  {
    id: 'block-schedule',
    label: 'Block Schedule (90m)',
    periods: [
      { id: 'b1', name: 'Block 1', start: '08:00', end: '09:30' },
      { id: 'b2', name: 'Block 2', start: '09:40', end: '11:10' },
      { id: 'blunch', name: 'Lunch', start: '11:10', end: '11:50' },
      { id: 'b3', name: 'Block 3', start: '11:55', end: '13:25' },
      { id: 'b4', name: 'Block 4', start: '13:35', end: '15:05' },
    ],
    fridayPeriods: [
      { id: 'fb1', name: 'Block 1', start: '08:00', end: '09:05' },
      { id: 'fb2', name: 'Block 2', start: '09:10', end: '10:15' },
      { id: 'fb3', name: 'Block 3', start: '10:20', end: '11:25' },
      { id: 'fb4', name: 'Block 4', start: '11:30', end: '12:35' },
    ],
  },
];

export type ScheduleStatus =
  | {
      kind: 'in-period';
      period: SchedulePeriod;
      nextPeriod: SchedulePeriod | null;
      remainingSeconds: number;
      elapsedSeconds: number;
      totalSeconds: number;
      progress: number;
      previousMarkLabel: string;
      endMarkLabel: string;
    }
  | {
      kind: 'passing';
      previousPeriod: SchedulePeriod;
      nextPeriod: SchedulePeriod;
      remainingSeconds: number;
      elapsedSeconds: number;
      totalSeconds: number;
      progress: number;
      previousMarkLabel: string;
      endMarkLabel: string;
    }
  | {
      kind: 'before-school';
      nextPeriod: SchedulePeriod;
      remainingSeconds: number;
    }
  | {
      kind: 'after-school';
      lastPeriod: SchedulePeriod;
      nextSchoolDayPeriod: SchedulePeriod;
      remainingSeconds: number;
    }
  | {
      kind: 'empty';
    };

export function parseTimeToSeconds(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 3600 + m * 60;
}

export function formatTimeMark(hhmm: string, use24Hour: boolean): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  if (use24Hour) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function sortPeriods(periods: SchedulePeriod[]): SchedulePeriod[] {
  return [...periods].sort(
    (a, b) => parseTimeToSeconds(a.start) - parseTimeToSeconds(b.start)
  );
}

export function computeScheduleStatus(
  rawPeriods: SchedulePeriod[],
  now: Date,
  use24Hour: boolean
): ScheduleStatus {
  const periods = sortPeriods(rawPeriods).filter(
    (p) => parseTimeToSeconds(p.end) > parseTimeToSeconds(p.start)
  );

  if (periods.length === 0) {
    return { kind: 'empty' };
  }

  const nowSeconds =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  // Check if inside any period
  for (let i = 0; i < periods.length; i++) {
    const p = periods[i];
    const startSec = parseTimeToSeconds(p.start);
    const endSec = parseTimeToSeconds(p.end);
    if (nowSeconds >= startSec && nowSeconds < endSec) {
      const totalSeconds = endSec - startSec;
      const elapsedSeconds = nowSeconds - startSec;
      const remainingSeconds = endSec - nowSeconds;
      return {
        kind: 'in-period',
        period: p,
        nextPeriod: periods[i + 1] ?? null,
        remainingSeconds,
        elapsedSeconds,
        totalSeconds,
        progress: Math.min(1, Math.max(0, elapsedSeconds / totalSeconds)),
        previousMarkLabel: formatTimeMark(p.start, use24Hour),
        endMarkLabel: formatTimeMark(p.end, use24Hour),
      };
    }
  }

  // Check if between two periods (passing period)
  for (let i = 0; i < periods.length - 1; i++) {
    const prev = periods[i];
    const next = periods[i + 1];
    const prevEndSec = parseTimeToSeconds(prev.end);
    const nextStartSec = parseTimeToSeconds(next.start);
    if (nowSeconds >= prevEndSec && nowSeconds < nextStartSec) {
      const totalSeconds = nextStartSec - prevEndSec;
      const elapsedSeconds = nowSeconds - prevEndSec;
      const remainingSeconds = nextStartSec - nowSeconds;
      return {
        kind: 'passing',
        previousPeriod: prev,
        nextPeriod: next,
        remainingSeconds,
        elapsedSeconds,
        totalSeconds,
        progress: Math.min(1, Math.max(0, elapsedSeconds / totalSeconds)),
        previousMarkLabel: formatTimeMark(prev.end, use24Hour),
        endMarkLabel: formatTimeMark(next.start, use24Hour),
      };
    }
  }

  // Before first period
  const first = periods[0];
  const firstStartSec = parseTimeToSeconds(first.start);
  if (nowSeconds < firstStartSec) {
    return {
      kind: 'before-school',
      nextPeriod: first,
      remainingSeconds: firstStartSec - nowSeconds,
    };
  }

  // After last period: countdown to tomorrow's first mark
  const last = periods[periods.length - 1];
  const secondsUntilMidnight = 24 * 3600 - nowSeconds;
  return {
    kind: 'after-school',
    lastPeriod: last,
    nextSchoolDayPeriod: first,
    remainingSeconds: secondsUntilMidnight + firstStartSec,
  };
}

/**
 * Normalizes a time token like "8:05", "1:30 PM", "13:30", or "8:05am" into "HH:MM" 24-hour.
 * Heuristic: school hours without AM/PM between 1:00 and 6:59 default to PM (13:00–18:59).
 */
function normalizeTimeToken(token: string, assumeSchoolPm = true): string | null {
  const match = token.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toLowerCase();

  if (hours > 23 || minutes > 59) return null;

  if (meridiem === 'pm' && hours < 12) {
    hours += 12;
  } else if (meridiem === 'am' && hours === 12) {
    hours = 0;
  } else if (!meridiem && assumeSchoolPm && hours >= 1 && hours <= 6) {
    hours += 12;
  }

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/**
 * Parses pasted classroom schedule text into SchedulePeriod items.
 * Supports lines like:
 * - "Period 1: 8:47 - 9:42"
 * - "8:37 AM - 8:47 AM Homeroom"
 */
export function parseScheduleText(rawText: string): SchedulePeriod[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed: SchedulePeriod[] = [];
  const timeRangeRegex =
    /(\d{1,2}:\d{2}\s*(?:am|pm)?)\s*(?:-|–|—|to)\s*(\d{1,2}:\d{2}\s*(?:am|pm)?)/i;

  lines.forEach((line, idx) => {
    const match = line.match(timeRangeRegex);
    if (!match) return;

    const start = normalizeTimeToken(match[1]);
    const end = normalizeTimeToken(match[2]);
    if (!start || !end) return;

    const remainder = line
      .replace(match[0], '')
      .replace(/^[:\-–—|\s]+|[:\-–—|\s]+$/g, '')
      .trim();

    parsed.push({
      id: `custom-${Date.now()}-${idx}`,
      name: remainder || `Period ${parsed.length + 1}`,
      start,
      end,
    });
  });

  return sortPeriods(parsed);
}
