export type ThemeCategory = 'basic' | 'holiday';

export type AmbientEffect =
  | 'none'
  | 'chalk-dust'
  | 'snow'
  | 'starlight'
  | 'hearts'
  | 'clovers'
  | 'petals'
  | 'fireflies'
  | 'leaves'
  | 'embers';

export interface SmartboardTheme {
  id: string;
  name: string;
  category: ThemeCategory;
  pinned?: boolean;
  holidayLabel?: string;
  dateWindowLabel?: string;
  isDark: boolean;
  colors: {
    canvasBg: string;
    canvasGradient: string;
    surfaceBg: string;
    surfaceBorder: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    accent: string;
    accentText: string;
    progressTrack: string;
    progressFill: string;
    particleColor: string;
    particleSecondary: string;
  };
  ambientEffect: AmbientEffect;
}

export const BASIC_THEMES: SmartboardTheme[] = [
  {
    id: 'chalkboard',
    name: 'Chalkboard Classic',
    category: 'basic',
    isDark: true,
    colors: {
      canvasBg: '#12221B',
      canvasGradient:
        'radial-gradient(ellipse at 50% 35%, #1A3027 0%, #12221B 60%, #0C1813 100%)',
      surfaceBg: 'rgba(18, 34, 27, 0.88)',
      surfaceBorder: 'rgba(244, 241, 234, 0.14)',
      textPrimary: '#F5F2EB',
      textSecondary: '#C8D3CD',
      textMuted: '#8FA399',
      accent: '#E0B458',
      accentText: '#12221B',
      progressTrack: 'rgba(245, 242, 235, 0.12)',
      progressFill: '#E0B458',
      particleColor: 'rgba(245, 242, 235, 0.18)',
      particleSecondary: 'rgba(224, 180, 88, 0.16)',
    },
    ambientEffect: 'chalk-dust',
  },
  {
    id: 'daylight-paper',
    name: 'Daylight Paper',
    category: 'basic',
    isDark: false,
    colors: {
      canvasBg: '#F8FAFC',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #FFFFFF 0%, #F8FAFC 65%, #EEF2F6 100%)',
      surfaceBg: 'rgba(255, 255, 255, 0.92)',
      surfaceBorder: 'rgba(15, 23, 42, 0.12)',
      textPrimary: '#0F172A',
      textSecondary: '#334155',
      textMuted: '#64748B',
      accent: '#0284C7',
      accentText: '#FFFFFF',
      progressTrack: 'rgba(15, 23, 42, 0.08)',
      progressFill: '#0284C7',
      particleColor: 'rgba(2, 132, 199, 0.1)',
      particleSecondary: 'rgba(15, 23, 42, 0.06)',
    },
    ambientEffect: 'none',
  },
  {
    id: 'midnight-slate',
    name: 'Midnight Slate',
    category: 'basic',
    isDark: true,
    colors: {
      canvasBg: '#0B111C',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #141F33 0%, #0B111C 65%, #070B12 100%)',
      surfaceBg: 'rgba(15, 23, 42, 0.9)',
      surfaceBorder: 'rgba(148, 163, 184, 0.18)',
      textPrimary: '#F8FAFC',
      textSecondary: '#CBD5E1',
      textMuted: '#94A3B8',
      accent: '#38BDF8',
      accentText: '#0B111C',
      progressTrack: 'rgba(248, 250, 252, 0.1)',
      progressFill: '#38BDF8',
      particleColor: 'rgba(56, 189, 248, 0.16)',
      particleSecondary: 'rgba(248, 250, 252, 0.12)',
    },
    ambientEffect: 'none',
  },
  {
    id: 'warm-sandstone',
    name: 'Warm Sandstone',
    category: 'basic',
    isDark: false,
    colors: {
      canvasBg: '#F1EDE6',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #F7F4EE 0%, #F1EDE6 65%, #E5DFD3 100%)',
      surfaceBg: 'rgba(249, 247, 242, 0.92)',
      surfaceBorder: 'rgba(41, 35, 30, 0.12)',
      textPrimary: '#231F1B',
      textSecondary: '#4A423A',
      textMuted: '#786E64',
      accent: '#3E6B52',
      accentText: '#FFFFFF',
      progressTrack: 'rgba(35, 31, 27, 0.09)',
      progressFill: '#3E6B52',
      particleColor: 'rgba(62, 107, 82, 0.12)',
      particleSecondary: 'rgba(35, 31, 27, 0.06)',
    },
    ambientEffect: 'none',
  },
];

export const HOLIDAY_THEMES: SmartboardTheme[] = [
  {
    id: 'winter-holidays',
    name: 'Winter Holidays',
    category: 'holiday',
    holidayLabel: 'Winter Holiday Season',
    dateWindowLabel: 'Dec 1 – Dec 26',
    isDark: true,
    colors: {
      canvasBg: '#0E1F1A',
      canvasGradient:
        'radial-gradient(ellipse at 50% 25%, #18362D 0%, #0E1F1A 60%, #081310 100%)',
      surfaceBg: 'rgba(14, 31, 26, 0.9)',
      surfaceBorder: 'rgba(243, 229, 195, 0.18)',
      textPrimary: '#F8F5EE',
      textSecondary: '#D2DFD9',
      textMuted: '#94AEA4',
      accent: '#D9A74A',
      accentText: '#0E1F1A',
      progressTrack: 'rgba(248, 245, 238, 0.12)',
      progressFill: '#D9A74A',
      particleColor: 'rgba(255, 255, 255, 0.55)',
      particleSecondary: 'rgba(217, 167, 74, 0.35)',
    },
    ambientEffect: 'snow',
  },
  {
    id: 'new-year',
    name: "New Year's Celebration",
    category: 'holiday',
    holidayLabel: 'Happy New Year',
    dateWindowLabel: 'Dec 27 – Jan 5',
    isDark: true,
    colors: {
      canvasBg: '#0C1021',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #192140 0%, #0C1021 62%, #060914 100%)',
      surfaceBg: 'rgba(14, 19, 38, 0.9)',
      surfaceBorder: 'rgba(234, 197, 110, 0.22)',
      textPrimary: '#FAF7F0',
      textSecondary: '#D5D9E8',
      textMuted: '#929AB8',
      accent: '#EAC56E',
      accentText: '#0C1021',
      progressTrack: 'rgba(250, 247, 240, 0.12)',
      progressFill: '#EAC56E',
      particleColor: 'rgba(234, 197, 110, 0.5)',
      particleSecondary: 'rgba(255, 255, 255, 0.35)',
    },
    ambientEffect: 'starlight',
  },
  {
    id: 'winter-frost',
    name: 'Chinook Winter Frost',
    category: 'holiday',
    holidayLabel: 'Winter Frost',
    dateWindowLabel: 'Jan 6 – Jan 25',
    isDark: true,
    colors: {
      canvasBg: '#101C29',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #1B3045 0%, #101C29 65%, #0A131C 100%)',
      surfaceBg: 'rgba(16, 28, 41, 0.9)',
      surfaceBorder: 'rgba(186, 230, 253, 0.18)',
      textPrimary: '#F0F9FF',
      textSecondary: '#CBE4F5',
      textMuted: '#89ABC4',
      accent: '#7DD3FC',
      accentText: '#0A131C',
      progressTrack: 'rgba(240, 249, 255, 0.12)',
      progressFill: '#7DD3FC',
      particleColor: 'rgba(224, 242, 254, 0.45)',
      particleSecondary: 'rgba(125, 211, 252, 0.25)',
    },
    ambientEffect: 'snow',
  },
  {
    id: 'valentines',
    name: "Valentine's & Family Day",
    category: 'holiday',
    holidayLabel: "Valentine's & Alberta Family Day",
    dateWindowLabel: 'Feb 7 – Feb 21',
    isDark: true,
    colors: {
      canvasBg: '#24111A',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #3A1B2A 0%, #24111A 65%, #170A10 100%)',
      surfaceBg: 'rgba(36, 17, 26, 0.9)',
      surfaceBorder: 'rgba(251, 207, 232, 0.18)',
      textPrimary: '#FFF5F8',
      textSecondary: '#EBD0DB',
      textMuted: '#B88FA1',
      accent: '#F472B6',
      accentText: '#170A10',
      progressTrack: 'rgba(255, 245, 248, 0.12)',
      progressFill: '#F472B6',
      particleColor: 'rgba(249, 168, 212, 0.4)',
      particleSecondary: 'rgba(244, 114, 182, 0.25)',
    },
    ambientEffect: 'hearts',
  },
  {
    id: 'st-patricks',
    name: 'Emerald Clover',
    category: 'holiday',
    holidayLabel: "St. Patrick's Week",
    dateWindowLabel: 'Mar 12 – Mar 19',
    isDark: true,
    colors: {
      canvasBg: '#0B2418',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #133C29 0%, #0B2418 65%, #06160E 100%)',
      surfaceBg: 'rgba(11, 36, 24, 0.9)',
      surfaceBorder: 'rgba(167, 243, 208, 0.18)',
      textPrimary: '#F2FDF7',
      textSecondary: '#C6EBD8',
      textMuted: '#83B89D',
      accent: '#34D399',
      accentText: '#06160E',
      progressTrack: 'rgba(242, 253, 247, 0.12)',
      progressFill: '#34D399',
      particleColor: 'rgba(110, 231, 183, 0.36)',
      particleSecondary: 'rgba(251, 191, 36, 0.28)',
    },
    ambientEffect: 'clovers',
  },
  {
    id: 'spring-earth',
    name: 'Spring & Earth',
    category: 'holiday',
    holidayLabel: 'Spring & Earth Month',
    dateWindowLabel: 'Mar 20 – Apr 25',
    isDark: false,
    colors: {
      canvasBg: '#F2F6F1',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #FAFDF9 0%, #F2F6F1 65%, #E3ECE2 100%)',
      surfaceBg: 'rgba(252, 254, 251, 0.92)',
      surfaceBorder: 'rgba(22, 61, 40, 0.13)',
      textPrimary: '#16291E',
      textSecondary: '#355040',
      textMuted: '#617D6C',
      accent: '#2E7D54',
      accentText: '#FFFFFF',
      progressTrack: 'rgba(22, 41, 30, 0.09)',
      progressFill: '#2E7D54',
      particleColor: 'rgba(236, 154, 178, 0.45)',
      particleSecondary: 'rgba(74, 148, 105, 0.35)',
    },
    ambientEffect: 'petals',
  },
  {
    id: 'summer-sun',
    name: 'Summer & Canada Day',
    category: 'holiday',
    holidayLabel: 'Summer & Canada Day',
    dateWindowLabel: 'Jun 20 – Aug 14',
    isDark: true,
    colors: {
      canvasBg: '#121E2A',
      canvasGradient:
        'radial-gradient(ellipse at 50% 25%, #21374B 0%, #121E2A 62%, #0B131B 100%)',
      surfaceBg: 'rgba(18, 30, 42, 0.9)',
      surfaceBorder: 'rgba(253, 230, 138, 0.18)',
      textPrimary: '#FFFDF7',
      textSecondary: '#D8E3ED',
      textMuted: '#92A8BC',
      accent: '#FBBF24',
      accentText: '#121E2A',
      progressTrack: 'rgba(255, 253, 247, 0.12)',
      progressFill: '#FBBF24',
      particleColor: 'rgba(253, 224, 71, 0.45)',
      particleSecondary: 'rgba(251, 146, 60, 0.3)',
    },
    ambientEffect: 'fireflies',
  },
  {
    id: 'back-to-school',
    name: 'Autumn Campus',
    category: 'holiday',
    holidayLabel: 'Back to School Season',
    dateWindowLabel: 'Aug 25 – Sep 28',
    isDark: false,
    colors: {
      canvasBg: '#F6F1EA',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #FCF9F4 0%, #F6F1EA 65%, #EAE0D2 100%)',
      surfaceBg: 'rgba(253, 250, 246, 0.92)',
      surfaceBorder: 'rgba(67, 40, 24, 0.13)',
      textPrimary: '#2B1D14',
      textSecondary: '#543C2D',
      textMuted: '#856956',
      accent: '#B45309',
      accentText: '#FFFFFF',
      progressTrack: 'rgba(43, 29, 20, 0.09)',
      progressFill: '#B45309',
      particleColor: 'rgba(217, 119, 6, 0.38)',
      particleSecondary: 'rgba(180, 83, 9, 0.3)',
    },
    ambientEffect: 'leaves',
  },
  {
    id: 'truth-reconciliation',
    name: 'Orange Shirt Day',
    category: 'holiday',
    holidayLabel: 'Truth & Reconciliation',
    dateWindowLabel: 'Sep 29 – Sep 30',
    isDark: true,
    colors: {
      canvasBg: '#1F140D',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #362114 0%, #1F140D 62%, #140C07 100%)',
      surfaceBg: 'rgba(31, 20, 13, 0.9)',
      surfaceBorder: 'rgba(251, 146, 60, 0.22)',
      textPrimary: '#FFF8F2',
      textSecondary: '#E7D2C3',
      textMuted: '#B3937D',
      accent: '#FB923C',
      accentText: '#1F140D',
      progressTrack: 'rgba(255, 248, 242, 0.12)',
      progressFill: '#FB923C',
      particleColor: 'rgba(251, 146, 60, 0.38)',
      particleSecondary: 'rgba(253, 186, 116, 0.25)',
    },
    ambientEffect: 'leaves',
  },
  {
    id: 'thanksgiving',
    name: 'Canadian Thanksgiving',
    category: 'holiday',
    holidayLabel: 'Thanksgiving Harvest',
    dateWindowLabel: 'Early October',
    isDark: true,
    colors: {
      canvasBg: '#1F1510',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #332219 0%, #1F1510 62%, #130C09 100%)',
      surfaceBg: 'rgba(31, 21, 16, 0.9)',
      surfaceBorder: 'rgba(245, 194, 130, 0.18)',
      textPrimary: '#FBF6F0',
      textSecondary: '#E3D1C1',
      textMuted: '#AD927D',
      accent: '#E08A3C',
      accentText: '#1F1510',
      progressTrack: 'rgba(251, 246, 240, 0.12)',
      progressFill: '#E08A3C',
      particleColor: 'rgba(224, 138, 60, 0.42)',
      particleSecondary: 'rgba(194, 65, 12, 0.32)',
    },
    ambientEffect: 'leaves',
  },
  {
    id: 'halloween',
    name: 'Autumn Twilight',
    category: 'holiday',
    holidayLabel: 'Halloween Season',
    dateWindowLabel: 'Oct 18 – Nov 1',
    isDark: true,
    colors: {
      canvasBg: '#16111E',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #271C36 0%, #16111E 62%, #0D0A12 100%)',
      surfaceBg: 'rgba(22, 17, 30, 0.9)',
      surfaceBorder: 'rgba(251, 146, 60, 0.2)',
      textPrimary: '#FAF5F0',
      textSecondary: '#DCD2E5',
      textMuted: '#9E8FB0',
      accent: '#F97316',
      accentText: '#16111E',
      progressTrack: 'rgba(250, 245, 240, 0.12)',
      progressFill: '#F97316',
      particleColor: 'rgba(251, 146, 60, 0.42)',
      particleSecondary: 'rgba(192, 132, 252, 0.26)',
    },
    ambientEffect: 'embers',
  },
  {
    id: 'remembrance',
    name: 'Remembrance Slate',
    category: 'holiday',
    holidayLabel: 'Remembrance Day',
    dateWindowLabel: 'Nov 8 – Nov 11',
    isDark: true,
    colors: {
      canvasBg: '#16181D',
      canvasGradient:
        'radial-gradient(ellipse at 50% 30%, #22262E 0%, #16181D 65%, #0D0F12 100%)',
      surfaceBg: 'rgba(22, 24, 29, 0.92)',
      surfaceBorder: 'rgba(226, 232, 240, 0.14)',
      textPrimary: '#F8FAFC',
      textSecondary: '#CBD5E1',
      textMuted: '#94A3B8',
      accent: '#EF4444',
      accentText: '#FFFFFF',
      progressTrack: 'rgba(248, 250, 252, 0.1)',
      progressFill: '#EF4444',
      particleColor: 'rgba(239, 68, 68, 0.35)',
      particleSecondary: 'rgba(248, 250, 252, 0.16)',
    },
    ambientEffect: 'petals',
  },
];

export const PINNED_THEMES: SmartboardTheme[] = [
  {
    id: 'taylor-swift',
    name: 'Taylor Swift · Midnights & Eras',
    category: 'basic',
    pinned: true,
    holidayLabel: 'Midnights & Eras',
    isDark: true,
    colors: {
      canvasBg: '#120F24',
      canvasGradient:
        'radial-gradient(ellipse at 50% 25%, #271E4A 0%, #14102B 58%, #0A0817 100%)',
      surfaceBg: 'rgba(18, 15, 36, 0.88)',
      surfaceBorder: 'rgba(232, 180, 200, 0.22)',
      textPrimary: '#FCF8FB',
      textSecondary: '#E3D7EA',
      textMuted: '#AC9BC2',
      accent: '#E8B4C8',
      accentText: '#120F24',
      progressTrack: 'rgba(252, 248, 251, 0.14)',
      progressFill: '#E8B4C8',
      particleColor: 'rgba(243, 213, 222, 0.52)',
      particleSecondary: 'rgba(196, 181, 253, 0.36)',
    },
    ambientEffect: 'starlight',
  },
];

export const ALL_THEMES: SmartboardTheme[] = [
  ...PINNED_THEMES,
  ...HOLIDAY_THEMES,
  ...BASIC_THEMES,
];

/**
 * Returns the day-of-month for the Nth weekday (0=Sun..6=Sat) in a given month (1–12).
 */
function nthWeekdayOfMonth(
  year: number,
  month1Based: number,
  weekday: number,
  nth: number
): number {
  const firstDay = new Date(year, month1Based - 1, 1).getDay();
  const offset = (weekday - firstDay + 7) % 7;
  return 1 + offset + (nth - 1) * 7;
}

/**
 * Resolves the active holiday theme for a given date (aligned with Calgary / Alberta school year).
 */
export function detectHolidayThemeForDate(date: Date): SmartboardTheme | null {
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // 1–12
  const day = date.getDate(); // 1–31
  const mmdd = month * 100 + day;

  if (mmdd >= 1201 && mmdd <= 1226) {
    return findTheme('winter-holidays');
  }
  if (mmdd >= 1227 || mmdd <= 105) {
    return findTheme('new-year');
  }
  if (mmdd >= 106 && mmdd <= 125) {
    return findTheme('winter-frost');
  }
  if (mmdd >= 207 && mmdd <= 221) {
    return findTheme('valentines');
  }
  if (mmdd >= 312 && mmdd <= 319) {
    return findTheme('st-patricks');
  }
  if (mmdd >= 320 && mmdd <= 425) {
    return findTheme('spring-earth');
  }
  if (mmdd >= 620 && mmdd <= 814) {
    return findTheme('summer-sun');
  }
  if (mmdd >= 825 && mmdd <= 928) {
    return findTheme('back-to-school');
  }
  if (mmdd >= 929 && mmdd <= 930) {
    return findTheme('truth-reconciliation');
  }

  // Canadian Thanksgiving: 2nd Monday of October (active Fri before through Tue after)
  if (month === 10) {
    const thanksgivingDay = nthWeekdayOfMonth(year, 10, 1, 2);
    if (day >= thanksgivingDay - 3 && day <= thanksgivingDay + 1) {
      return findTheme('thanksgiving');
    }
  }

  if (mmdd >= 1018 && mmdd <= 1101) {
    return findTheme('halloween');
  }
  if (mmdd >= 1108 && mmdd <= 1111) {
    return findTheme('remembrance');
  }

  return null;
}

export function findTheme(id: string): SmartboardTheme | null {
  return ALL_THEMES.find((t) => t.id === id) ?? null;
}

export function resolveActiveTheme(
  themeSelection: string,
  fallbackBasicId: string,
  now: Date
): { theme: SmartboardTheme; isAutoHoliday: boolean } {
  if (themeSelection === 'auto') {
    const holiday = detectHolidayThemeForDate(now);
    if (holiday) {
      return { theme: holiday, isAutoHoliday: true };
    }
    const fallback = findTheme(fallbackBasicId) ?? BASIC_THEMES[0];
    return { theme: fallback, isAutoHoliday: false };
  }

  const chosen = findTheme(themeSelection) ?? BASIC_THEMES[0];
  return { theme: chosen, isAutoHoliday: false };
}
