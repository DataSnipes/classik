import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  Check,
  EyeOff,
  Image as ImageIcon,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Palette,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {
  BackgroundMode,
  SCENIC_BACKGROUNDS,
  ScenicBackground,
  findBackgroundById,
  matchBackgroundForTheme,
} from './backgrounds';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { CanvasWidget, SnapGuides } from './components/CanvasWidget';
import { DisplayDrawer, DisplaySettings } from './components/DisplayDrawer';
import { DynamicBackgroundLayer } from './components/DynamicBackgroundLayer';
import { LayoutStudioPanel } from './components/LayoutStudioPanel';
import { ScheduleDrawer } from './components/ScheduleDrawer';
import { ThemeDrawer } from './components/ThemeDrawer';
import { ThemeMotif } from './components/ThemeMotif';
import { WidgetContent } from './components/WidgetContent';
import {
  SCHEDULE_PRESETS,
  SchedulePeriod,
  computeScheduleStatus,
  formatTimeMark,
} from './schedule';
import { SmartboardTheme, resolveActiveTheme } from './themes';
import { playPeriodChime } from './utils/chime';
import {
  CustomMediaItem,
  deleteCustomMedia,
  loadAllCustomMedia,
  saveCustomMediaFiles,
} from './utils/mediaStorage';
import {
  cloneWhiteboardImage,
  deleteWhiteboardImage,
} from './utils/whiteboardStorage';
import {
  LAYOUT_PRESETS,
  LayoutPreset,
  SmartboardWidget,
  WidgetType,
  createWidget,
} from './widgets';

const STORAGE_KEYS = {
  periods: 'smartboard.periods.v2',
  fridayPeriods: 'smartboard.fridayPeriods.v2',
  themeSelection: 'smartboard.themeSelection.v1',
  fallbackBasicId: 'smartboard.fallbackBasicId.v1',
  backgroundMode: 'smartboard.backgroundMode.v1',
  displaySettings: 'smartboard.displaySettings.v2',
  widgets: 'smartboard.widgets.v2',
  customPresets: 'smartboard.customPresets.v1',
  pinnedWidgetTypes: 'smartboard.pinnedWidgetTypes.v1',
  snapEnabled: 'smartboard.snapEnabled.v1',
};

const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
  roomLabel: 'Dr. Martha Cohen School',
  use24Hour: false,
  showSeconds: false,
  ambientEnabled: true,
  chimeEnabled: false,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [liveNow, setLiveNow] = useState<Date>(() => new Date());
  const [previewTime, setPreviewTime] = useState<string | null>(null);
  const [previewSecondsOffset, setPreviewSecondsOffset] = useState(0);

  const [periods, setPeriods] = useState<SchedulePeriod[]>(() =>
    readStorage(STORAGE_KEYS.periods, SCHEDULE_PRESETS[0].periods)
  );
  const [fridayPeriods, setFridayPeriods] = useState<SchedulePeriod[]>(() =>
    readStorage(STORAGE_KEYS.fridayPeriods, SCHEDULE_PRESETS[0].fridayPeriods)
  );
  const [themeSelection, setThemeSelection] = useState<string>(() =>
    readStorage(STORAGE_KEYS.themeSelection, 'auto')
  );
  const [fallbackBasicId, setFallbackBasicId] = useState<string>(() =>
    readStorage(STORAGE_KEYS.fallbackBasicId, 'chalkboard')
  );
  const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>(() =>
    readStorage(STORAGE_KEYS.backgroundMode, 'auto')
  );
  const [cycleIndex, setCycleIndex] = useState(0);
  const [displaySettings, setDisplaySettings] = useState<DisplaySettings>(() =>
    readStorage(STORAGE_KEYS.displaySettings, DEFAULT_DISPLAY_SETTINGS)
  );

  // Freeform Canva-style widget canvas state (persisted in localStorage)
  const [widgets, setWidgets] = useState<SmartboardWidget[]>(() =>
    readStorage(STORAGE_KEYS.widgets, LAYOUT_PRESETS[0].widgets)
  );
  const [customPresets, setCustomPresets] = useState<LayoutPreset[]>(() =>
    readStorage(STORAGE_KEYS.customPresets, [])
  );
  const [pinnedWidgetTypes, setPinnedWidgetTypes] = useState<WidgetType[]>(() =>
    readStorage(STORAGE_KEYS.pinnedWidgetTypes, [])
  );
  const [customMedia, setCustomMedia] = useState<CustomMediaItem[]>([]);
  const [snapEnabled, setSnapEnabled] = useState<boolean>(() =>
    readStorage(STORAGE_KEYS.snapEnabled, true)
  );
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [snapGuides, setSnapGuides] = useState<SnapGuides>({ x: null, y: null });

  const [activeDrawer, setActiveDrawer] = useState<
    'none' | 'themes' | 'backgrounds' | 'schedule' | 'display'
  >('none');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsAwake, setControlsAwake] = useState(true);
  const [isDockHidden, setIsDockHidden] = useState(false);

  const idleTimerRef = useRef<number | null>(null);
  const lastRemainingRef = useRef<number | null>(null);

  // Persist user preferences & freeform widget layout to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.periods, JSON.stringify(periods));
    } catch {
      // Ignore storage quota issues
    }
  }, [periods]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.fridayPeriods,
        JSON.stringify(fridayPeriods)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [fridayPeriods]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.themeSelection,
        JSON.stringify(themeSelection)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [themeSelection]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.fallbackBasicId,
        JSON.stringify(fallbackBasicId)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [fallbackBasicId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.backgroundMode,
        JSON.stringify(backgroundMode)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [backgroundMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.displaySettings,
        JSON.stringify(displaySettings)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [displaySettings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.widgets, JSON.stringify(widgets));
    } catch {
      // Ignore storage quota issues
    }
  }, [widgets]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.customPresets,
        JSON.stringify(customPresets)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [customPresets]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.snapEnabled,
        JSON.stringify(snapEnabled)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [snapEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.pinnedWidgetTypes,
        JSON.stringify(pinnedWidgetTypes)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [pinnedWidgetTypes]);

  // Load user-uploaded custom video/GIF/image backgrounds from IndexedDB
  useEffect(() => {
    let active = true;
    let loadedItems: CustomMediaItem[] = [];
    void loadAllCustomMedia().then((items) => {
      if (!active) {
        items.forEach((item) => URL.revokeObjectURL(item.objectUrl));
        return;
      }
      loadedItems = items;
      setCustomMedia(items);
    });
    return () => {
      active = false;
      loadedItems.forEach((item) => URL.revokeObjectURL(item.objectUrl));
    };
  }, []);

  // Rotate scenic slideshow every 45s when cycle mode is active
  useEffect(() => {
    if (backgroundMode !== 'cycle') return;
    const interval = window.setInterval(() => {
      setCycleIndex((idx) => (idx + 1) % SCENIC_BACKGROUNDS.length);
    }, 45000);
    return () => window.clearInterval(interval);
  }, [backgroundMode]);

  // 1-second precision tick synced closely to wall-clock second boundary
  useEffect(() => {
    let timeoutId = 0;
    const scheduleTick = () => {
      const now = new Date();
      setLiveNow(now);
      if (previewTime !== null) {
        setPreviewSecondsOffset((s) => s + 1);
      }
      const msUntilNextSecond = 1000 - now.getMilliseconds() + 10;
      timeoutId = window.setTimeout(scheduleTick, msUntilNextSecond);
    };
    scheduleTick();
    return () => window.clearTimeout(timeoutId);
  }, [previewTime]);

  const handleChangePreviewTime = (hhmm: string | null) => {
    setPreviewTime(hhmm);
    setPreviewSecondsOffset(0);
  };

  const effectiveNow = useMemo(() => {
    if (!previewTime) return liveNow;
    const [h, m] = previewTime.split(':').map(Number);
    const simulated = new Date(liveNow);
    simulated.setHours(h || 0, m || 0, 0, 0);
    simulated.setSeconds(simulated.getSeconds() + previewSecondsOffset);
    return simulated;
  }, [liveNow, previewTime, previewSecondsOffset]);

  // Idle auto-dimming for distraction-free smartboard projection
  useEffect(() => {
    const wakeControls = () => {
      setControlsAwake(true);
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        if (activeDrawer === 'none' && !isEditMode) {
          setControlsAwake(false);
        }
      }, 6000);
    };

    wakeControls();
    window.addEventListener('mousemove', wakeControls, { passive: true });
    window.addEventListener('touchstart', wakeControls, { passive: true });
    window.addEventListener('keydown', wakeControls);

    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      window.removeEventListener('mousemove', wakeControls);
      window.removeEventListener('touchstart', wakeControls);
      window.removeEventListener('keydown', wakeControls);
    };
  }, [activeDrawer, isEditMode]);

  // Escape key exits Edit Mode or closes selection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedWidgetId) {
          setSelectedWidgetId(null);
        } else if (isEditMode) {
          setIsEditMode(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isEditMode, selectedWidgetId]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if iframe restricts fullscreen
    }
  };

  const { theme: rawTheme, isAutoHoliday } = useMemo(
    () => resolveActiveTheme(themeSelection, fallbackBasicId, effectiveNow),
    [themeSelection, fallbackBasicId, effectiveNow]
  );

  const activeBackground: ScenicBackground | null = useMemo(() => {
    if (backgroundMode === 'none') return null;
    if (backgroundMode === 'auto') {
      return matchBackgroundForTheme(rawTheme.id);
    }
    if (backgroundMode === 'cycle') {
      return SCENIC_BACKGROUNDS[cycleIndex % SCENIC_BACKGROUNDS.length];
    }
    if (backgroundMode === 'custom-cycle') {
      const cycleUrls = customMedia
        .filter((m) => m.mediaType !== 'video')
        .map((m) => m.objectUrl);
      if (cycleUrls.length > 0) {
        return {
          id: 'custom-cycle',
          name: 'Custom Uploaded Slideshow',
          subtitle: 'Uploaded media slideshow',
          imageUrl: cycleUrls[0],
          slideshowUrls: cycleUrls,
          mediaType: 'image',
          fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          recommendedAccent: rawTheme.colors.accent,
        };
      }
      return matchBackgroundForTheme(rawTheme.id);
    }
    if (backgroundMode.startsWith('custom:')) {
      const id = backgroundMode.slice('custom:'.length);
      const found = customMedia.find((m) => m.id === id);
      if (found) {
        return {
          id: backgroundMode,
          name: found.name,
          subtitle: 'Custom background',
          imageUrl: found.objectUrl,
          mediaType: found.mediaType,
          fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          recommendedAccent: rawTheme.colors.accent,
        };
      }
      return matchBackgroundForTheme(rawTheme.id);
    }
    return findBackgroundById(backgroundMode);
  }, [backgroundMode, rawTheme.id, rawTheme.colors.accent, cycleIndex, customMedia]);

  // High-contrast light foreground colors over dark-scrimmed photo backgrounds
  const activeTheme: SmartboardTheme = useMemo(() => {
    if (!activeBackground) return rawTheme;
    return {
      ...rawTheme,
      colors: {
        ...rawTheme.colors,
        surfaceBg: 'rgba(10, 14, 24, 0.72)',
        surfaceBorder: 'rgba(255, 255, 255, 0.18)',
        textPrimary: '#FFFFFF',
        textSecondary: '#E2E8F0',
        textMuted: '#CBD5E1',
        accent: rawTheme.isDark
          ? rawTheme.colors.accent
          : activeBackground.recommendedAccent,
        accentText: '#0F172A',
        progressTrack: 'rgba(255, 255, 255, 0.2)',
        progressFill: rawTheme.isDark
          ? rawTheme.colors.accent
          : activeBackground.recommendedAccent,
      },
    };
  }, [rawTheme, activeBackground]);

  const isFridayToday = effectiveNow.getDay() === 5;
  const activeDayPeriods = isFridayToday ? fridayPeriods : periods;

  const scheduleStatus = useMemo(
    () =>
      computeScheduleStatus(
        activeDayPeriods,
        effectiveNow,
        displaySettings.use24Hour
      ),
    [activeDayPeriods, effectiveNow, displaySettings.use24Hour]
  );

  // Trigger optional chime when a period transitions to 0
  useEffect(() => {
    if (scheduleStatus.kind === 'in-period') {
      const rem = scheduleStatus.remainingSeconds;
      if (
        displaySettings.chimeEnabled &&
        lastRemainingRef.current !== null &&
        lastRemainingRef.current > 0 &&
        rem <= 1
      ) {
        playPeriodChime();
      }
      lastRemainingRef.current = rem;
    } else {
      lastRemainingRef.current = null;
    }
  }, [scheduleStatus, displaySettings.chimeEnabled]);

  // Widget CRUD handlers
  const handleUpdateWidget = (id: string, patch: Partial<SmartboardWidget>) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, ...patch } : w))
    );
  };

  const handleAddWidget = (type: WidgetType) => {
    const next = createWidget(type, widgets);
    setWidgets((prev) => [...prev, next]);
    setSelectedWidgetId(next.id);
  };

  const handleDuplicateWidget = (widget: SmartboardWidget) => {
    const maxZ = widgets.reduce((acc, w) => Math.max(acc, w.zIndex), 1);
    const nextId = `w-${widget.type}-${Date.now()}`;
    const clone: SmartboardWidget = {
      ...widget,
      id: nextId,
      xPct: Math.min(90, widget.xPct + 4),
      yPct: Math.min(90, widget.yPct + 4),
      zIndex: maxZ + 1,
      pinned: false,
      checklistItems: widget.checklistItems?.map((it) => ({ ...it })),
      tallyOptions: widget.tallyOptions?.map((op) => ({ ...op })),
      calcHistory: widget.calcHistory ? [...widget.calcHistory] : undefined,
      assignments: widget.assignments?.map((a) => ({ ...a })),
    };
    if (widget.type === 'scratchpad') {
      cloneWhiteboardImage(widget.id, nextId);
    }
    setWidgets((prev) => [...prev, clone]);
    setSelectedWidgetId(clone.id);
  };

  const handleBringToFront = (id: string) => {
    const maxZ = widgets.reduce((acc, w) => Math.max(acc, w.zIndex), 1);
    handleUpdateWidget(id, { zIndex: maxZ + 1 });
  };

  const handleDeleteWidget = (id: string) => {
    const target = widgets.find((w) => w.id === id);
    if (target?.pinned) return;
    if (target?.type === 'scratchpad') {
      deleteWhiteboardImage(id);
    }
    setWidgets((prev) => prev.filter((w) => w.id !== id));
    if (selectedWidgetId === id) {
      setSelectedWidgetId(null);
    }
  };

  const handleTogglePinWidget = (id: string) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, pinned: !w.pinned } : w))
    );
  };

  const handleTogglePinWidgetType = (type: WidgetType) => {
    setPinnedWidgetTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [type, ...prev]
    );
  };

  const handleApplyPreset = (preset: LayoutPreset) => {
    setWidgets((prev) => {
      const pinned = prev.filter((w) => w.pinned);
      const pinnedIds = new Set(pinned.map((w) => w.id));
      const pinnedTypes = new Set(pinned.map((w) => w.type));
      const incoming = preset.widgets
        .filter((w) => {
          if (pinnedIds.has(w.id)) return false;
          if (
            (w.type === 'clock' ||
              w.type === 'countdown' ||
              w.type === 'date-banner') &&
            pinnedTypes.has(w.type)
          ) {
            return false;
          }
          return true;
        })
        .map((w) => ({
          ...w,
          checklistItems: w.checklistItems?.map((it) => ({ ...it })),
          tallyOptions: w.tallyOptions?.map((op) => ({ ...op })),
          calcHistory: w.calcHistory ? [...w.calcHistory] : undefined,
          assignments: w.assignments?.map((a) => ({ ...a })),
        }));
      return [...incoming, ...pinned];
    });
    setSelectedWidgetId(null);
  };

  const handleSaveCustomPreset = (name: string) => {
    const newPreset: LayoutPreset = {
      id: `custom-preset-${Date.now()}`,
      name,
      description: `${widgets.length} widgets`,
      widgets: widgets.map((w) => ({
        ...w,
        checklistItems: w.checklistItems?.map((it) => ({ ...it })),
        tallyOptions: w.tallyOptions?.map((op) => ({ ...op })),
        calcHistory: w.calcHistory ? [...w.calcHistory] : undefined,
        assignments: w.assignments?.map((a) => ({ ...a })),
      })),
    };
    setCustomPresets((prev) => [newPreset, ...prev]);
  };

  const handleDeleteCustomPreset = (id: string) => {
    setCustomPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const handleUploadCustomMedia = async (files: FileList | File[]) => {
    const added = await saveCustomMediaFiles(files);
    if (added.length > 0) {
      setCustomMedia((prev) => [...added, ...prev]);
      setBackgroundMode(`custom:${added[0].id}`);
    }
  };

  const handleDeleteCustomMedia = async (id: string) => {
    const target = customMedia.find((m) => m.id === id);
    if (target) {
      URL.revokeObjectURL(target.objectUrl);
    }
    await deleteCustomMedia(id);
    setCustomMedia((prev) => prev.filter((m) => m.id !== id));
    if (backgroundMode === `custom:${id}`) {
      setBackgroundMode('auto');
    }
  };

  return (
    <div
      onClickCapture={() => {
        if (isDockHidden) {
          setIsDockHidden(false);
          setControlsAwake(true);
        }
      }}
      onClick={() => {
        if (isEditMode) setSelectedWidgetId(null);
      }}
      className="relative h-screen w-screen overflow-hidden transition-colors duration-700 select-none"
      style={{
        background: activeTheme.colors.canvasGradient,
        color: activeTheme.colors.textPrimary,
      }}
    >
      <DynamicBackgroundLayer background={activeBackground} />
      <AmbientBackdrop
        theme={activeTheme}
        enabled={displaySettings.ambientEnabled}
      />
      <ThemeMotif theme={activeTheme} />

      {/* Canva-Style Subtle Alignment Grid when in Edit Mode */}
      {isEditMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-10 opacity-30"
          style={{
            backgroundImage: `radial-gradient(${activeTheme.colors.textMuted} 1px, transparent 1px)`,
            backgroundSize: '36px 36px',
          }}
        />
      )}

      {/* Smart Alignment Snap Lines */}
      {isEditMode && snapGuides.x !== null && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-y-0 z-20 w-px"
          style={{
            left: `${snapGuides.x}%`,
            backgroundColor: activeTheme.colors.accent,
            boxShadow: `0 0 8px ${activeTheme.colors.accent}`,
          }}
        />
      )}
      {isEditMode && snapGuides.y !== null && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 z-20 h-px"
          style={{
            top: `${snapGuides.y}%`,
            backgroundColor: activeTheme.colors.accent,
            boxShadow: `0 0 8px ${activeTheme.colors.accent}`,
          }}
        />
      )}

      {/* Top-Right Quiet Theme Status & Optional Time Preview Pill */}
      <div className="pointer-events-none fixed right-7 top-7 z-20 flex flex-col items-end gap-2 sm:right-11 sm:top-9">
        <div
          className="flex items-center gap-2 text-xs sm:text-sm font-medium"
          style={{ color: activeTheme.colors.textMuted }}
        >
          <span>
            {activeTheme.category === 'holiday'
              ? activeTheme.holidayLabel ?? activeTheme.name
              : activeTheme.name}
          </span>
          {isAutoHoliday && (
            <>
              <span aria-hidden="true">·</span>
              <span>Seasonal Theme</span>
            </>
          )}
        </div>

        {previewTime && (
          <div
            className="pointer-events-auto flex items-center gap-2.5 rounded-lg border px-3 py-1.5 text-xs font-medium backdrop-blur-md"
            style={{
              backgroundColor: activeTheme.colors.surfaceBg,
              borderColor: activeTheme.colors.surfaceBorder,
              color: activeTheme.colors.textSecondary,
            }}
          >
            <span>
              Previewing {formatTimeMark(previewTime, displaySettings.use24Hour)}
            </span>
            <button
              type="button"
              onClick={() => handleChangePreviewTime(null)}
              className="inline-flex items-center gap-1 font-semibold hover:underline"
              style={{ color: activeTheme.colors.accent }}
            >
              <RotateCcw className="h-3 w-3" />
              Live Time
            </button>
          </div>
        )}
      </div>

      {/* Freeform Canva-Style Widget Canvas */}
      <main className="relative z-10 h-full w-full">
        {widgets.map((widget) => (
          <CanvasWidget
            key={widget.id}
            widget={widget}
            allWidgets={widgets}
            isEditMode={isEditMode}
            isSelected={selectedWidgetId === widget.id}
            snapEnabled={snapEnabled}
            theme={activeTheme}
            onSelect={() => setSelectedWidgetId(widget.id)}
            onUpdate={(patch) => handleUpdateWidget(widget.id, patch)}
            onDuplicate={() => handleDuplicateWidget(widget)}
            onBringToFront={() => handleBringToFront(widget.id)}
            onDelete={() => handleDeleteWidget(widget.id)}
            onSnapGuidesChange={setSnapGuides}
          >
            <WidgetContent
              widget={widget}
              theme={activeTheme}
              effectiveNow={effectiveNow}
              scheduleStatus={scheduleStatus}
              activeDayPeriods={activeDayPeriods}
              isFridayToday={isFridayToday}
              roomLabel={displaySettings.roomLabel}
              use24Hour={displaySettings.use24Hour}
              showSeconds={displaySettings.showSeconds}
              chimeEnabled={displaySettings.chimeEnabled}
              isEditMode={isEditMode}
              onUpdateWidget={(patch) => handleUpdateWidget(widget.id, patch)}
              onOpenSchedule={() => setActiveDrawer('schedule')}
            />
          </CanvasWidget>
        ))}
      </main>

      {/* Canva-Style Left Studio Panel in Edit Mode */}
      {isEditMode && (
        <LayoutStudioPanel
          theme={activeTheme}
          widgets={widgets}
          snapEnabled={snapEnabled}
          onToggleSnap={() => setSnapEnabled((s) => !s)}
          onAddWidget={handleAddWidget}
          onSelectWidget={(id) => setSelectedWidgetId(id)}
          onTogglePinWidget={handleTogglePinWidget}
          pinnedWidgetTypes={pinnedWidgetTypes}
          onTogglePinWidgetType={handleTogglePinWidgetType}
          onApplyPreset={handleApplyPreset}
          customPresets={customPresets}
          onSaveCustomPreset={handleSaveCustomPreset}
          onDeleteCustomPreset={handleDeleteCustomPreset}
          onDoneEditing={() => {
            setIsEditMode(false);
            setSelectedWidgetId(null);
          }}
        />
      )}

      {/* Auto-dimming & Hideable Restyled Floating Control Dock */}
      <footer
        onClick={(e) => e.stopPropagation()}
        className={`fixed inset-x-0 bottom-6 z-30 flex justify-center px-4 transition-all duration-300 ${
          isDockHidden
            ? 'pointer-events-none translate-y-6 opacity-0'
            : controlsAwake || activeDrawer !== 'none' || isEditMode
            ? 'translate-y-0 opacity-100'
            : 'translate-y-0 opacity-20 hover:opacity-100'
        }`}
      >
        <nav
          aria-label="Smartboard controls"
          className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border p-1.5 shadow-2xl backdrop-blur-xl"
          style={{
            backgroundColor: activeTheme.colors.surfaceBg,
            borderColor: activeTheme.colors.surfaceBorder,
          }}
        >
          <button
            type="button"
            onClick={() => {
              setIsEditMode((v) => !v);
              setSelectedWidgetId(null);
            }}
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0"
            style={{
              backgroundColor: isEditMode
                ? activeTheme.colors.accent
                : 'transparent',
              color: isEditMode
                ? activeTheme.colors.accentText
                : activeTheme.colors.textPrimary,
            }}
          >
            {isEditMode ? (
              <>
                <Check className="h-4 w-4" />
                Done Editing
              </>
            ) : (
              <>
                <LayoutGrid
                  className="h-4 w-4"
                  style={{ color: activeTheme.colors.accent }}
                />
                Edit Layout
              </>
            )}
          </button>

          <div
            className="mx-0.5 h-5 w-px"
            style={{ backgroundColor: activeTheme.colors.surfaceBorder }}
          />

          <button
            type="button"
            onClick={() => setActiveDrawer('themes')}
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
            style={{ color: activeTheme.colors.textPrimary }}
          >
            <Palette
              className="h-4 w-4"
              style={{ color: activeTheme.colors.accent }}
            />
            Themes
          </button>

          <button
            type="button"
            onClick={() => setActiveDrawer('backgrounds')}
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
            style={{ color: activeTheme.colors.textPrimary }}
          >
            <ImageIcon
              className="h-4 w-4"
              style={{ color: activeTheme.colors.accent }}
            />
            Backgrounds
          </button>

          <button
            type="button"
            onClick={() => setActiveDrawer('schedule')}
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
            style={{ color: activeTheme.colors.textPrimary }}
          >
            <CalendarClock
              className="h-4 w-4"
              style={{ color: activeTheme.colors.accent }}
            />
            Schedule
          </button>

          <button
            type="button"
            onClick={() => setActiveDrawer('display')}
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
            style={{ color: activeTheme.colors.textPrimary }}
          >
            <Sliders
              className="h-4 w-4"
              style={{ color: activeTheme.colors.accent }}
            />
            Display
          </button>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
            style={{ color: activeTheme.colors.textPrimary }}
          >
            {isFullscreen ? (
              <>
                <Minimize2
                  className="h-4 w-4"
                  style={{ color: activeTheme.colors.accent }}
                />
                Exit Fullscreen
              </>
            ) : (
              <>
                <Maximize2
                  className="h-4 w-4"
                  style={{ color: activeTheme.colors.accent }}
                />
                Fullscreen
              </>
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsDockHidden(true);
            }}
            aria-label="Hide lower bar"
            title="Hide lower bar (click anywhere to bring it back)"
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
            style={{ color: activeTheme.colors.textMuted }}
          >
            <EyeOff className="h-4 w-4" />
            Hide
          </button>
        </nav>
      </footer>

      {/* Drawers */}
      <ThemeDrawer
        isOpen={activeDrawer === 'themes' || activeDrawer === 'backgrounds'}
        initialTab={activeDrawer === 'backgrounds' ? 'backgrounds' : 'themes'}
        onClose={() => setActiveDrawer('none')}
        themeSelection={themeSelection}
        onSelectTheme={setThemeSelection}
        fallbackBasicId={fallbackBasicId}
        onSelectFallbackBasic={setFallbackBasicId}
        backgroundMode={backgroundMode}
        onSelectBackgroundMode={setBackgroundMode}
        customMedia={customMedia}
        onUploadCustomMedia={handleUploadCustomMedia}
        onDeleteCustomMedia={handleDeleteCustomMedia}
        activeTheme={rawTheme}
        now={effectiveNow}
      />

      <ScheduleDrawer
        isOpen={activeDrawer === 'schedule'}
        onClose={() => setActiveDrawer('none')}
        periods={periods}
        onChangePeriods={setPeriods}
        fridayPeriods={fridayPeriods}
        onChangeFridayPeriods={setFridayPeriods}
        isFridayToday={isFridayToday}
        activeTheme={rawTheme}
        previewTime={previewTime}
        onChangePreviewTime={handleChangePreviewTime}
      />

      <DisplayDrawer
        isOpen={activeDrawer === 'display'}
        onClose={() => setActiveDrawer('none')}
        settings={displaySettings}
        onChangeSettings={setDisplaySettings}
        activeTheme={rawTheme}
      />
    </div>
  );
}
