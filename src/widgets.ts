export type WidgetType =
  | 'clock'
  | 'countdown'
  | 'date-banner'
  | 'schedule-card'
  | 'sticky-note'
  | 'quick-timer'
  | 'voice-level'
  | 'checklist'
  | 'traffic-light'
  | 'random-picker'
  | 'stopwatch'
  | 'event-countdown'
  | 'tally-counter'
  | 'embed-website'
  | 'scoreboard'
  | 'group-maker'
  | 'quote-card'
  | 'scratchpad'
  | 'calculator'
  | 'assignments';

export type WidgetSurface = 'borderless' | 'frosted' | 'card';

export type VoiceLevelMode = 'silent' | 'whisper' | 'partner' | 'group';

export type TrafficSignalMode = 'stop' | 'wrap' | 'go';

export type EmbedSize = 'sm' | 'md' | 'lg';

export type WhiteboardBackground = 'dark' | 'light' | 'grid';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TallyOption {
  id: string;
  label: string;
  count: number;
}

export interface AssignmentItem {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  notes?: string;
  done: boolean;
}

export interface SmartboardWidget {
  id: string;
  type: WidgetType;
  /** Center X position in viewport percentage (5 to 95) */
  xPct: number;
  /** Center Y position in viewport percentage (5 to 95) */
  yPct: number;
  /** Visual scale multiplier (0.65 to 1.65) */
  scale: number;
  /** Surface treatment */
  surface: WidgetSurface;
  /** Layer stacking order */
  zIndex: number;
  /** Pinned widgets stay locked in place, on top, and preserved across preset changes */
  pinned?: boolean;
  /** Custom data per widget type */
  title?: string;
  noteText?: string;
  timerDurationSec?: number;
  voiceLevel?: VoiceLevelMode;
  voiceDbLimit?: number;
  voiceDbOffset?: number;
  voiceAlertChime?: boolean;
  checklistItems?: ChecklistItem[];
  trafficSignal?: TrafficSignalMode;
  pickerMax?: number;
  pickerNames?: string;
  eventName?: string;
  eventDate?: string;
  tallyOptions?: TallyOption[];
  embedUrl?: string;
  embedSize?: EmbedSize;
  teamAName?: string;
  teamBName?: string;
  teamAScore?: number;
  teamBScore?: number;
  groupCount?: number;
  quoteIndex?: number;
  customQuote?: string;
  customQuoteAuthor?: string;
  whiteboardSize?: EmbedSize;
  whiteboardBg?: WhiteboardBackground;
  calcScientific?: boolean;
  calcDisplay?: string;
  calcExpression?: string;
  calcHistory?: string[];
  assignments?: AssignmentItem[];
}

export interface LayoutPreset {
  id: string;
  name: string;
  description: string;
  widgets: SmartboardWidget[];
}

export type WidgetTag =
  | 'Clock & Time'
  | 'Planning'
  | 'Math & Tools'
  | 'Classroom'
  | 'Activities'
  | 'Media';

export const WIDGET_TAGS: WidgetTag[] = [
  'Clock & Time',
  'Planning',
  'Math & Tools',
  'Classroom',
  'Activities',
  'Media',
];

export const WIDGET_CATALOG: Array<{
  type: WidgetType;
  label: string;
  description: string;
  tags: WidgetTag[];
}> = [
  {
    type: 'clock',
    label: 'Center Clock',
    description: 'Large high-contrast classroom time display',
    tags: ['Clock & Time'],
  },
  {
    type: 'countdown',
    label: 'Period Ends In',
    description: 'Live countdown & progress bar from previous bell mark',
    tags: ['Clock & Time', 'Planning'],
  },
  {
    type: 'embed-website',
    label: 'Embed Website',
    description: 'Live interactive iframe for Desmos, PhET, slides, or web tools',
    tags: ['Media', 'Math & Tools'],
  },
  {
    type: 'schedule-card',
    label: 'Today’s Bell Schedule',
    description: 'Live list of periods highlighting what is happening now',
    tags: ['Clock & Time', 'Planning'],
  },
  {
    type: 'sticky-note',
    label: 'Class Focus Note',
    description: 'Editable note for learning goals, warm-ups, or reminders',
    tags: ['Planning', 'Classroom'],
  },
  {
    type: 'checklist',
    label: 'Task Checklist',
    description: 'Step-by-step student directions you can check off live',
    tags: ['Planning', 'Classroom'],
  },
  {
    type: 'quick-timer',
    label: 'Activity Timer',
    description: 'Independent 5/10/15m classroom timer with start & pause',
    tags: ['Clock & Time', 'Activities'],
  },
  {
    type: 'stopwatch',
    label: 'Lab Stopwatch',
    description: 'Count-up elapsed timer for labs, reading sprints, and stations',
    tags: ['Clock & Time', 'Activities'],
  },
  {
    type: 'voice-level',
    label: 'Voice Level',
    description: 'Clickable room expectation (Silent, Whisper, Partner, Group)',
    tags: ['Classroom'],
  },
  {
    type: 'traffic-light',
    label: 'Work Mode Signal',
    description: 'Clear status banner for Listen, Wrap Up, or Work Time',
    tags: ['Classroom'],
  },
  {
    type: 'scoreboard',
    label: 'Team Scoreboard',
    description: 'Two-team live score tracker for review games & trivia',
    tags: ['Activities', 'Classroom'],
  },
  {
    type: 'group-maker',
    label: 'Group Maker',
    description: 'Randomly splits student names or numbers into balanced groups',
    tags: ['Activities', 'Classroom'],
  },
  {
    type: 'random-picker',
    label: 'Quick Picker & Dice',
    description: 'Fair student/number picker or dice roll right on the board',
    tags: ['Activities', 'Classroom'],
  },
  {
    type: 'tally-counter',
    label: 'Class Vote & Tally',
    description: 'Live point tracker or quick classroom poll counter',
    tags: ['Activities', 'Classroom'],
  },
  {
    type: 'quote-card',
    label: 'Quote & Word of the Day',
    description: 'Daily reflection prompt or custom classroom quote',
    tags: ['Planning', 'Media'],
  },
  {
    type: 'scratchpad',
    label: 'Drawing Whiteboard',
    description: 'Interactive whiteboard with colors, eraser, grid & localStorage save',
    tags: ['Math & Tools', 'Classroom'],
  },
  {
    type: 'calculator',
    label: 'Calculator',
    description: 'Classroom calculator with scientific keys & saved calculation history',
    tags: ['Math & Tools'],
  },
  {
    type: 'assignments',
    label: 'Assignments & Due Dates',
    description: 'Today’s classwork, homework, and upcoming due dates with live status',
    tags: ['Planning'],
  },
  {
    type: 'event-countdown',
    label: 'Event Countdown',
    description: 'Days remaining until Winter Break, field trips, or projects',
    tags: ['Planning', 'Clock & Time'],
  },
  {
    type: 'date-banner',
    label: 'School & Date',
    description: 'Current weekday, date, and school/room header',
    tags: ['Clock & Time'],
  },
];

export const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    id: 'centered-classic',
    name: 'Centered Classic',
    description: 'School date, centered clock, and Period Ends In aligned on center axis',
    widgets: [
      {
        id: 'w-date',
        type: 'date-banner',
        xPct: 50,
        yPct: 11,
        scale: 1,
        surface: 'borderless',
        zIndex: 1,
      },
      {
        id: 'w-clock',
        type: 'clock',
        xPct: 50,
        yPct: 39,
        scale: 1,
        surface: 'borderless',
        zIndex: 2,
      },
      {
        id: 'w-countdown',
        type: 'countdown',
        xPct: 50,
        yPct: 68,
        scale: 1,
        surface: 'borderless',
        zIndex: 3,
      },
    ],
  },
  {
    id: 'split-studio',
    name: 'Classroom Studio',
    description: 'Clock & countdown aligned left; schedule, checklist & voice level aligned right',
    widgets: [
      {
        id: 'w-date',
        type: 'date-banner',
        xPct: 32,
        yPct: 12,
        scale: 0.96,
        surface: 'borderless',
        zIndex: 1,
      },
      {
        id: 'w-clock',
        type: 'clock',
        xPct: 32,
        yPct: 38,
        scale: 0.9,
        surface: 'borderless',
        zIndex: 2,
      },
      {
        id: 'w-countdown',
        type: 'countdown',
        xPct: 32,
        yPct: 67,
        scale: 0.92,
        surface: 'frosted',
        zIndex: 3,
      },
      {
        id: 'w-schedule',
        type: 'schedule-card',
        xPct: 75,
        yPct: 30,
        scale: 0.95,
        surface: 'frosted',
        zIndex: 4,
      },
      {
        id: 'w-checklist',
        type: 'checklist',
        xPct: 75,
        yPct: 63,
        scale: 0.95,
        surface: 'frosted',
        zIndex: 5,
        title: 'Entry Routine',
        checklistItems: [
          { id: 'c1', text: 'Grab your binder & pencil', done: true },
          { id: 'c2', text: 'Open warm-up on page 14', done: false },
          { id: 'c3', text: 'Check partner table prompt', done: false },
        ],
      },
      {
        id: 'w-voice',
        type: 'voice-level',
        xPct: 75,
        yPct: 84,
        scale: 0.94,
        surface: 'frosted',
        zIndex: 6,
        voiceLevel: 'partner',
      },
    ],
  },
  {
    id: 'station-timer',
    name: 'Activity & Timer Board',
    description: 'Symmetric 2-column activity layout with countdown, timer, signal & voice level',
    widgets: [
      {
        id: 'w-clock',
        type: 'clock',
        xPct: 50,
        yPct: 22,
        scale: 0.82,
        surface: 'borderless',
        zIndex: 1,
      },
      {
        id: 'w-countdown',
        type: 'countdown',
        xPct: 30,
        yPct: 55,
        scale: 0.92,
        surface: 'frosted',
        zIndex: 2,
      },
      {
        id: 'w-timer',
        type: 'quick-timer',
        xPct: 70,
        yPct: 55,
        scale: 0.98,
        surface: 'frosted',
        zIndex: 3,
        timerDurationSec: 600,
      },
      {
        id: 'w-voice',
        type: 'voice-level',
        xPct: 30,
        yPct: 80,
        scale: 0.94,
        surface: 'frosted',
        zIndex: 4,
        voiceLevel: 'whisper',
      },
      {
        id: 'w-signal',
        type: 'traffic-light',
        xPct: 70,
        yPct: 80,
        scale: 0.94,
        surface: 'frosted',
        zIndex: 5,
        trafficSignal: 'go',
      },
    ],
  },
];

export function createWidget(
  type: WidgetType,
  existing: SmartboardWidget[]
): SmartboardWidget {
  const maxZ = existing.reduce((acc, w) => Math.max(acc, w.zIndex), 1);
  const offset = (existing.length % 5) * 3;

  const base: SmartboardWidget = {
    id: `w-${type}-${Date.now()}`,
    type,
    xPct: Math.min(82, 46 + offset),
    yPct: Math.min(82, 44 + offset),
    scale: type === 'clock' ? 0.9 : 1,
    surface: type === 'clock' || type === 'date-banner' ? 'borderless' : 'frosted',
    zIndex: maxZ + 1,
  };

  if (type === 'sticky-note') {
    base.title = 'Class Note';
    base.noteText = 'Double-click or tap edit to write instructions for the class.';
  } else if (type === 'quick-timer') {
    base.timerDurationSec = 300;
  } else if (type === 'voice-level') {
    base.voiceLevel = 'partner';
    base.voiceDbLimit = 65;
    base.voiceDbOffset = 0;
    base.voiceAlertChime = false;
  } else if (type === 'checklist') {
    base.title = 'Steps for Today';
    base.checklistItems = [
      { id: `ci-${Date.now()}-1`, text: 'Open notebook to today’s date', done: false },
      { id: `ci-${Date.now()}-2`, text: 'Complete warm-up question', done: false },
      { id: `ci-${Date.now()}-3`, text: 'Read silently when finished', done: false },
    ];
  } else if (type === 'traffic-light') {
    base.trafficSignal = 'go';
  } else if (type === 'random-picker') {
    base.pickerMax = 28;
    base.pickerNames = '';
  } else if (type === 'event-countdown') {
    const now = new Date();
    const year = now.getMonth() === 11 && now.getDate() > 20 ? now.getFullYear() + 1 : now.getFullYear();
    base.eventName = 'Winter Break';
    base.eventDate = `${year}-12-19`;
  } else if (type === 'tally-counter') {
    base.title = 'Class Tally';
    base.tallyOptions = [
      { id: 't1', label: 'Option A', count: 0 },
      { id: 't2', label: 'Option B', count: 0 },
      { id: 't3', label: 'Option C', count: 0 },
    ];
  } else if (type === 'embed-website') {
    base.title = 'Embedded Web Page';
    base.embedUrl = 'https://www.desmos.com/calculator';
    base.embedSize = 'md';
  } else if (type === 'scoreboard') {
    base.title = 'Scoreboard';
    base.teamAName = 'Team A';
    base.teamBName = 'Team B';
    base.teamAScore = 0;
    base.teamBScore = 0;
  } else if (type === 'group-maker') {
    base.groupCount = 4;
    base.pickerMax = 24;
    base.pickerNames = '';
  } else if (type === 'quote-card') {
    base.quoteIndex = 0;
    base.customQuote = '';
    base.customQuoteAuthor = '';
  } else if (type === 'scratchpad') {
    base.title = 'Drawing Whiteboard';
    base.whiteboardSize = 'md';
    base.whiteboardBg = 'dark';
  } else if (type === 'calculator') {
    base.calcScientific = false;
    base.calcDisplay = '0';
    base.calcExpression = '';
    base.calcHistory = [];
  } else if (type === 'assignments') {
    const toIsoDate = (offsetDays: number) => {
      const d = new Date();
      d.setDate(d.getDate() + offsetDays);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };
    base.title = "Today’s Assignments";
    base.assignments = [
      {
        id: `asg-${Date.now()}-1`,
        subject: 'Math',
        title: 'Fractions & Ratios Exit Ticket',
        dueDate: toIsoDate(0),
        notes: 'Turn in at front tray before bell',
        done: false,
      },
      {
        id: `asg-${Date.now()}-2`,
        subject: 'Science',
        title: 'Ecosystem Food Web Lab',
        dueDate: toIsoDate(2),
        notes: 'Submit slides on Google Classroom',
        done: false,
      },
      {
        id: `asg-${Date.now()}-3`,
        subject: 'ELA',
        title: 'Novel Study Chapter 4 Response',
        dueDate: toIsoDate(4),
        notes: '2 paragraphs + 1 quote',
        done: false,
      },
    ];
  }

  return base;
}
