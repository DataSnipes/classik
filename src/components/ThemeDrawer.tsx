import { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  Film,
  Globe,
  Image as ImageIcon,
  Palette,
  Pin,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BackgroundMode, SCENIC_BACKGROUNDS, ScenicBackground } from '../backgrounds';
import {
  BASIC_THEMES,
  HOLIDAY_THEMES,
  PINNED_THEMES,
  SmartboardTheme,
  detectHolidayThemeForDate,
} from '../themes';
import { CustomMediaItem } from '../utils/mediaStorage';

interface ThemeDrawerProps {
  isOpen: boolean;
  initialTab?: 'themes' | 'backgrounds';
  onClose: () => void;
  themeSelection: string;
  onSelectTheme: (id: string) => void;
  fallbackBasicId: string;
  onSelectFallbackBasic: (id: string) => void;
  backgroundMode: BackgroundMode;
  onSelectBackgroundMode: (mode: BackgroundMode) => void;
  customMedia: CustomMediaItem[];
  onUploadCustomMedia: (files: FileList | File[]) => Promise<void>;
  onDeleteCustomMedia: (id: string) => Promise<void>;
  activeTheme: SmartboardTheme;
  now: Date;
}

export function ThemeDrawer({
  isOpen,
  initialTab = 'themes',
  onClose,
  themeSelection,
  onSelectTheme,
  fallbackBasicId,
  onSelectFallbackBasic,
  backgroundMode,
  onSelectBackgroundMode,
  customMedia,
  onUploadCustomMedia,
  onDeleteCustomMedia,
  activeTheme,
  now,
}: ThemeDrawerProps) {
  const [tab, setTab] = useState<'themes' | 'backgrounds'>(initialTab);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setUploadError(null);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    try {
      await onUploadCustomMedia(files);
    } catch {
      setUploadError('Could not save that file. Try a standard MP4, WebM, GIF, or image.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const detectedHoliday = detectHolidayThemeForDate(now);
  const surfaceBg = activeTheme.isDark ? '#111827' : '#FFFFFF';
  const cardBg = activeTheme.isDark ? '#1F2937' : '#F8FAFC';
  const borderCol = activeTheme.isDark
    ? 'rgba(255,255,255,0.12)'
    : 'rgba(15,23,42,0.12)';
  const textMain = activeTheme.isDark ? '#F8FAFC' : '#0F172A';
  const textSub = activeTheme.isDark ? '#94A3B8' : '#475569';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Theme and background settings"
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
            {tab === 'themes' ? (
              <Palette
                className="h-5 w-5"
                style={{ color: activeTheme.colors.accent }}
              />
            ) : (
              <ImageIcon
                className="h-5 w-5"
                style={{ color: activeTheme.colors.accent }}
              />
            )}
            <h2 className="font-display text-lg font-semibold">
              Themes & Backgrounds
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close themes and backgrounds"
            className="flex h-10 w-10 items-center justify-center rounded-lg transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ color: textSub }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segmented Tab Switcher */}
        <div className="border-b px-6 py-3" style={{ borderColor: borderCol }}>
          <div
            className="grid grid-cols-2 gap-1 rounded-lg border p-1"
            style={{ backgroundColor: cardBg, borderColor: borderCol }}
          >
            <button
              type="button"
              onClick={() => setTab('themes')}
              className="rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              style={{
                backgroundColor:
                  tab === 'themes' ? activeTheme.colors.accent : 'transparent',
                color:
                  tab === 'themes' ? activeTheme.colors.accentText : textSub,
              }}
            >
              Color & Holiday Themes
            </button>
            <button
              type="button"
              onClick={() => setTab('backgrounds')}
              className="rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              style={{
                backgroundColor:
                  tab === 'backgrounds'
                    ? activeTheme.colors.accent
                    : 'transparent',
                color:
                  tab === 'backgrounds'
                    ? activeTheme.colors.accentText
                    : textSub,
              }}
            >
              Scenic Backgrounds
            </button>
          </div>
        </div>

        {tab === 'themes' ? (
          <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
            {/* Pinned Favorite Theme at the very top */}
            <section className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: textSub }}>
                <Pin className="h-3.5 w-3.5" style={{ color: activeTheme.colors.accent }} />
                <span>Pinned Theme</span>
              </div>
              {PINNED_THEMES.map((theme) => {
                const isSelected = themeSelection === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onSelectTheme(theme.id)}
                    className="flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-all"
                    style={{
                      background: theme.colors.canvasGradient,
                      borderColor: isSelected
                        ? theme.colors.accent
                        : 'rgba(232, 180, 200, 0.3)',
                      boxShadow: isSelected
                        ? `0 0 0 1px ${theme.colors.accent}`
                        : 'none',
                      color: theme.colors.textPrimary,
                    }}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-semibold">
                          {theme.name}
                        </span>
                      </div>
                      <p
                        className="text-xs"
                        style={{ color: theme.colors.textSecondary }}
                      >
                        Midnight indigo, rose-gold & Eras Tour slideshow
                      </p>
                    </div>
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: isSelected
                          ? theme.colors.accent
                          : 'rgba(255,255,255,0.12)',
                        color: theme.colors.accentText,
                      }}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </section>

            {/* Auto Holiday Mode */}
            <section>
              <button
                type="button"
                onClick={() => onSelectTheme('auto')}
                className="flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-all"
                style={{
                  backgroundColor: cardBg,
                  borderColor:
                    themeSelection === 'auto'
                      ? activeTheme.colors.accent
                      : borderCol,
                  boxShadow:
                    themeSelection === 'auto'
                      ? `0 0 0 1px ${activeTheme.colors.accent}`
                      : 'none',
                }}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Calendar
                      className="h-4 w-4"
                      style={{ color: activeTheme.colors.accent }}
                    />
                    <span className="font-semibold">
                      Automatic Holiday Calendar
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: textSub }}>
                    {detectedHoliday
                      ? `Active for today: ${detectedHoliday.name} (${detectedHoliday.dateWindowLabel})`
                      : 'No holiday window today — using your default basic theme.'}
                  </p>
                </div>
                <span
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor:
                      themeSelection === 'auto'
                        ? activeTheme.colors.accent
                        : 'transparent',
                    border:
                      themeSelection === 'auto'
                        ? 'none'
                        : `1px solid ${borderCol}`,
                    color: activeTheme.colors.accentText,
                  }}
                >
                  {themeSelection === 'auto' && (
                    <Check className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>

              {themeSelection === 'auto' && (
                <div className="mt-3 flex items-center justify-between gap-3 px-1 text-sm">
                  <label htmlFor="fallback-basic" style={{ color: textSub }}>
                    Off-holiday default:
                  </label>
                  <select
                    id="fallback-basic"
                    value={fallbackBasicId}
                    onChange={(e) => onSelectFallbackBasic(e.target.value)}
                    className="rounded-lg border px-3 py-1.5 text-sm font-medium focus-visible:outline-2"
                    style={{
                      backgroundColor: cardBg,
                      borderColor: borderCol,
                      color: textMain,
                    }}
                  >
                    {BASIC_THEMES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </section>

            {/* Basic Themes */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold" style={{ color: textSub }}>
                Basic Themes
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {BASIC_THEMES.map((theme) => {
                  const isSelected = themeSelection === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onSelectTheme(theme.id)}
                      className="group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all"
                      style={{
                        backgroundColor: cardBg,
                        borderColor: isSelected
                          ? activeTheme.colors.accent
                          : borderCol,
                        boxShadow: isSelected
                          ? `0 0 0 1px ${activeTheme.colors.accent}`
                          : 'none',
                      }}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-5 w-5 rounded-md border"
                            style={{
                              backgroundColor: theme.colors.canvasBg,
                              borderColor: 'rgba(128,128,128,0.28)',
                            }}
                          />
                          <span
                            className="h-5 w-2.5 rounded-sm"
                            style={{ backgroundColor: theme.colors.accent }}
                          />
                        </div>
                        {isSelected && (
                          <Check
                            className="h-4 w-4"
                            style={{ color: activeTheme.colors.accent }}
                          />
                        )}
                      </div>
                      <div className="text-sm font-semibold">{theme.name}</div>
                      <div className="mt-0.5 text-xs" style={{ color: textSub }}>
                        {theme.isDark ? 'Dark canvas' : 'Light canvas'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Holiday Themes */}
            <section className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h3 className="text-sm font-semibold" style={{ color: textSub }}>
                  Festive & Seasonal Themes
                </h3>
                <span className="text-xs" style={{ color: textSub }}>
                  Preview or pin anytime
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {HOLIDAY_THEMES.map((theme) => {
                  const isSelected = themeSelection === theme.id;
                  const isAutoActive =
                    themeSelection === 'auto' && detectedHoliday?.id === theme.id;

                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onSelectTheme(theme.id)}
                      className="group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all"
                      style={{
                        backgroundColor: cardBg,
                        borderColor:
                          isSelected || isAutoActive
                            ? activeTheme.colors.accent
                            : borderCol,
                        boxShadow: isSelected
                          ? `0 0 0 1px ${activeTheme.colors.accent}`
                          : 'none',
                      }}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-5 w-5 rounded-md border"
                            style={{
                              backgroundColor: theme.colors.canvasBg,
                              borderColor: 'rgba(128,128,128,0.28)',
                            }}
                          />
                          <span
                            className="h-5 w-2.5 rounded-sm"
                            style={{ backgroundColor: theme.colors.accent }}
                          />
                        </div>
                        {(isSelected || isAutoActive) && (
                          <Check
                            className="h-4 w-4"
                            style={{ color: activeTheme.colors.accent }}
                          />
                        )}
                      </div>
                      <div className="text-sm font-semibold">{theme.name}</div>
                      <div className="mt-0.5 text-xs" style={{ color: textSub }}>
                        {theme.dateWindowLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
            {/* Background Mode Options */}
            <section className="space-y-2.5">
              <h3 className="text-sm font-semibold" style={{ color: textSub }}>
                Dynamic Mode
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectBackgroundMode('auto')}
                  className="flex items-center justify-between rounded-xl border p-3.5 text-left transition-all"
                  style={{
                    backgroundColor: cardBg,
                    borderColor:
                      backgroundMode === 'auto'
                        ? activeTheme.colors.accent
                        : borderCol,
                    boxShadow:
                      backgroundMode === 'auto'
                        ? `0 0 0 1px ${activeTheme.colors.accent}`
                        : 'none',
                  }}
                >
                  <div>
                    <div className="text-sm font-semibold">
                      Match Active Theme
                    </div>
                    <div className="text-xs" style={{ color: textSub }}>
                      Pairs Christmas Market with Winter Holidays, Starry Sky
                      with Taylor Swift, etc.
                    </div>
                  </div>
                  {backgroundMode === 'auto' && (
                    <Check
                      className="h-4 w-4 shrink-0"
                      style={{ color: activeTheme.colors.accent }}
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectBackgroundMode('cycle')}
                  className="flex items-center justify-between rounded-xl border p-3.5 text-left transition-all"
                  style={{
                    backgroundColor: cardBg,
                    borderColor:
                      backgroundMode === 'cycle'
                        ? activeTheme.colors.accent
                        : borderCol,
                    boxShadow:
                      backgroundMode === 'cycle'
                        ? `0 0 0 1px ${activeTheme.colors.accent}`
                        : 'none',
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <RefreshCw
                      className="h-4 w-4 shrink-0"
                      style={{ color: activeTheme.colors.accent }}
                    />
                    <div>
                      <div className="text-sm font-semibold">
                        Rotating Scenic Slideshow
                      </div>
                      <div className="text-xs" style={{ color: textSub }}>
                        Gently cycles through all {SCENIC_BACKGROUNDS.length}{' '}
                        scenes every 45 seconds
                      </div>
                    </div>
                  </div>
                  {backgroundMode === 'cycle' && (
                    <Check
                      className="h-4 w-4 shrink-0"
                      style={{ color: activeTheme.colors.accent }}
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectBackgroundMode('none')}
                  className="flex items-center justify-between rounded-xl border p-3.5 text-left transition-all"
                  style={{
                    backgroundColor: cardBg,
                    borderColor:
                      backgroundMode === 'none'
                        ? activeTheme.colors.accent
                        : borderCol,
                    boxShadow:
                      backgroundMode === 'none'
                        ? `0 0 0 1px ${activeTheme.colors.accent}`
                        : 'none',
                  }}
                >
                  <div>
                    <div className="text-sm font-semibold">
                      Clean Solid / Gradient Only
                    </div>
                    <div className="text-xs" style={{ color: textSub }}>
                      No photo backdrop — pure minimal chalkboard or color field
                    </div>
                  </div>
                  {backgroundMode === 'none' && (
                    <Check
                      className="h-4 w-4 shrink-0"
                      style={{ color: activeTheme.colors.accent }}
                    />
                  )}
                </button>
              </div>
            </section>

            {/* Custom Uploaded Backgrounds */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold" style={{ color: textSub }}>
                  My Uploaded Backgrounds
                </h3>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: activeTheme.colors.accent,
                    color: activeTheme.colors.accentText,
                  }}
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? 'Uploading...' : 'Upload Media'}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*,.gif"
                  multiple
                  className="hidden"
                  onChange={(e) => void handleFilesSelected(e.target.files)}
                />
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleFilesSelected(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    fileInputRef.current?.click();
                  }
                }}
                className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 py-4 text-center transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: cardBg,
                  borderColor: borderCol,
                }}
              >
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Film className="h-4 w-4" style={{ color: activeTheme.colors.accent }} />
                  <span>Drop or select an image, animated GIF, or looping video</span>
                </div>
                <p className="text-[11px]" style={{ color: textSub }}>
                  Saved locally in your browser (MP4, WebM, GIF, JPG, PNG, WebP)
                </p>
              </div>

              {uploadError && (
                <p className="text-xs font-medium text-rose-400">{uploadError}</p>
              )}

              {customMedia.filter((m) => m.mediaType !== 'video').length >= 2 && (
                <button
                  type="button"
                  onClick={() => onSelectBackgroundMode('custom-cycle')}
                  className="flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all"
                  style={{
                    backgroundColor: cardBg,
                    borderColor:
                      backgroundMode === 'custom-cycle'
                        ? activeTheme.colors.accent
                        : borderCol,
                    boxShadow:
                      backgroundMode === 'custom-cycle'
                        ? `0 0 0 1px ${activeTheme.colors.accent}`
                        : 'none',
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <RefreshCw
                      className="h-4 w-4 shrink-0"
                      style={{ color: activeTheme.colors.accent }}
                    />
                    <div>
                      <div className="text-xs font-semibold">
                        Custom Uploaded Slideshow
                      </div>
                      <div className="text-[11px]" style={{ color: textSub }}>
                        Cycles through your uploaded images & GIFs automatically
                      </div>
                    </div>
                  </div>
                  {backgroundMode === 'custom-cycle' && (
                    <Check
                      className="h-4 w-4 shrink-0"
                      style={{ color: activeTheme.colors.accent }}
                    />
                  )}
                </button>
              )}

              {customMedia.length > 0 && (
                <div className="grid grid-cols-1 gap-2.5">
                  {customMedia.map((item) => {
                    const modeKey = `custom:${item.id}`;
                    const isSelected = backgroundMode === modeKey;

                    return (
                      <div
                        key={item.id}
                        className="group relative flex h-20 w-full items-end overflow-hidden rounded-xl border text-left transition-all"
                        style={{
                          borderColor: isSelected
                            ? activeTheme.colors.accent
                            : borderCol,
                          boxShadow: isSelected
                            ? `0 0 0 1px ${activeTheme.colors.accent}`
                            : 'none',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectBackgroundMode(modeKey)}
                          className="absolute inset-0 h-full w-full text-left"
                        >
                          {item.mediaType === 'video' ? (
                            <video
                              src={item.objectUrl}
                              muted
                              loop
                              playsInline
                              autoPlay
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <img
                              src={item.objectUrl}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                        </button>

                        <div className="pointer-events-none relative z-10 flex w-full items-center justify-between px-3.5 py-2.5 text-white">
                          <div className="min-w-0 pr-2">
                            <div className="truncate text-xs font-semibold">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-slate-200/85">
                              {item.mediaType === 'video'
                                ? 'Looping Video'
                                : item.mediaType === 'gif'
                                ? 'Animated GIF'
                                : 'Custom Image'}
                            </div>
                          </div>

                          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
                            {isSelected && (
                              <span
                                className="flex h-6 w-6 items-center justify-center rounded-full"
                                style={{
                                  backgroundColor: activeTheme.colors.accent,
                                  color: activeTheme.colors.accentText,
                                }}
                              >
                                <Check className="h-3.5 w-3.5" />
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                void onDeleteCustomMedia(item.id);
                              }}
                              aria-label={`Delete ${item.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/50 text-white/85 hover:bg-black/75 hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Animated Canvas Backgrounds */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: textSub }}>
                  <Sparkles className="h-3.5 w-3.5" style={{ color: activeTheme.colors.accent }} />
                  Animated Backgrounds
                </h3>
                <span className="text-xs" style={{ color: textSub }}>
                  Live 60fps scenes
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {SCENIC_BACKGROUNDS.filter((bg) => bg.mediaType === 'animated').map((bg) => {
                  const isSelected = backgroundMode === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => onSelectBackgroundMode(bg.id)}
                      className="group relative flex h-24 w-full items-end overflow-hidden rounded-xl border text-left transition-all"
                      style={{
                        background: bg.fallbackGradient,
                        borderColor: isSelected
                          ? activeTheme.colors.accent
                          : borderCol,
                        boxShadow: isSelected
                          ? `0 0 0 1px ${activeTheme.colors.accent}`
                          : 'none',
                      }}
                    >
                      <AnimatedPreviewArt bg={bg} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                      <div className="relative z-10 flex w-full items-center justify-between px-4 py-3 text-white">
                        <div>
                          <div className="text-sm font-semibold">{bg.name}</div>
                          <div className="text-xs text-slate-200/90">
                            {bg.subtitle}
                          </div>
                        </div>
                        {isSelected && (
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                            style={{
                              backgroundColor: activeTheme.colors.accent,
                              color: activeTheme.colors.accentText,
                            }}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Animated Slideshows */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3
                  className="flex items-center gap-1.5 text-sm font-semibold"
                  style={{ color: textSub }}
                >
                  <Globe
                    className="h-3.5 w-3.5"
                    style={{ color: activeTheme.colors.accent }}
                  />
                  Animated Slideshows
                </h3>
                <span className="text-xs" style={{ color: textSub }}>
                  Pan, zoom & crossfade
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {SCENIC_BACKGROUNDS.filter(
                  (bg) =>
                    bg.mediaType !== 'animated' &&
                    ((bg.slideshowSlides && bg.slideshowSlides.length > 0) ||
                      (bg.slideshowUrls && bg.slideshowUrls.length > 0))
                ).map((bg) => {
                  const isSelected = backgroundMode === bg.id;
                  const previewThumbs = bg.slideshowSlides
                    ? bg.slideshowSlides.slice(0, 3).map((s) => ({
                        url: s.url,
                        alt: s.title,
                      }))
                    : (bg.slideshowUrls ?? []).slice(0, 3).map((url, i) => ({
                        url,
                        alt: `${bg.name} ${i + 1}`,
                      }));

                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => onSelectBackgroundMode(bg.id)}
                      className="group relative flex h-28 w-full items-end overflow-hidden rounded-xl border text-left transition-all"
                      style={{
                        background: bg.fallbackGradient,
                        borderColor: isSelected
                          ? activeTheme.colors.accent
                          : borderCol,
                        boxShadow: isSelected
                          ? `0 0 0 1px ${activeTheme.colors.accent}`
                          : 'none',
                      }}
                    >
                      <div className="absolute inset-0 grid grid-cols-3 gap-px">
                        {previewThumbs.map((thumb) => (
                          <img
                            key={thumb.url}
                            src={thumb.url}
                            alt={thumb.alt}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ))}
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
                      <div className="relative z-10 flex w-full items-center justify-between px-4 py-3 text-white">
                        <div>
                          <div className="text-sm font-semibold">{bg.name}</div>
                          <div className="text-xs text-slate-200/90">
                            {bg.subtitle}
                          </div>
                        </div>
                        {isSelected && (
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                            style={{
                              backgroundColor: activeTheme.colors.accent,
                              color: activeTheme.colors.accentText,
                            }}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Individual Scenic Backdrops */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold" style={{ color: textSub }}>
                Built-in Photo Scenes
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {SCENIC_BACKGROUNDS.filter(
                  (bg) =>
                    bg.mediaType !== 'animated' &&
                    !(bg.slideshowSlides && bg.slideshowSlides.length > 0) &&
                    !(bg.slideshowUrls && bg.slideshowUrls.length > 0)
                ).map((bg) => {
                  const isSelected = backgroundMode === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => onSelectBackgroundMode(bg.id)}
                      className="group relative flex h-24 w-full items-end overflow-hidden rounded-xl border text-left transition-all"
                      style={{
                        background: bg.fallbackGradient,
                        borderColor: isSelected
                          ? activeTheme.colors.accent
                          : borderCol,
                        boxShadow: isSelected
                          ? `0 0 0 1px ${activeTheme.colors.accent}`
                          : 'none',
                      }}
                    >
                      <img
                        src={bg.imageUrl}
                        alt={bg.name}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                      <div className="relative z-10 flex w-full items-center justify-between px-4 py-3 text-white">
                        <div>
                          <div className="text-sm font-semibold">{bg.name}</div>
                          <div className="text-xs text-slate-200/90">
                            {bg.subtitle}
                          </div>
                        </div>
                        {isSelected && (
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                            style={{
                              backgroundColor: activeTheme.colors.accent,
                              color: activeTheme.colors.accentText,
                            }}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </aside>
    </div>
  );
}

function AnimatedPreviewArt({ bg }: { bg: ScenicBackground }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-80 transition-transform duration-500 group-hover:scale-105"
    >
      {bg.animatedPreset === 'aurora' && (
        <>
          <path
            d="M0,45 Q100,15 200,40 T400,30 L400,80 L0,80 Z"
            fill="rgba(52, 211, 153, 0.35)"
          />
          <path
            d="M0,58 Q130,30 260,55 T400,45 L400,90 L0,90 Z"
            fill="rgba(139, 92, 246, 0.3)"
          />
        </>
      )}
      {bg.animatedPreset === 'ocean' && (
        <>
          <circle cx="320" cy="24" r="14" fill="rgba(186, 230, 253, 0.35)" />
          <path
            d="M0,55 Q80,42 160,55 T320,55 T400,52 L400,100 L0,100 Z"
            fill="rgba(56, 189, 248, 0.25)"
          />
          <path
            d="M0,72 Q90,60 180,72 T360,70 L400,72 L400,100 L0,100 Z"
            fill="rgba(14, 116, 144, 0.45)"
          />
        </>
      )}
      {bg.animatedPreset === 'fireplace' && (
        <>
          <ellipse cx="200" cy="95" rx="140" ry="50" fill="rgba(251, 146, 60, 0.45)" />
          <circle cx="140" cy="40" r="2.5" fill="#FDE68A" />
          <circle cx="215" cy="28" r="2" fill="#FDBA74" />
          <circle cx="265" cy="48" r="3" fill="#FBBF24" />
        </>
      )}
      {bg.animatedPreset === 'rain' && (
        <>
          <circle cx="95" cy="42" r="18" fill="rgba(251, 191, 36, 0.22)" />
          <circle cx="280" cy="36" r="22" fill="rgba(56, 189, 248, 0.22)" />
          <line x1="70" y1="10" x2="64" y2="38" stroke="rgba(186,230,253,0.4)" strokeWidth="1.5" />
          <line x1="170" y1="22" x2="164" y2="50" stroke="rgba(186,230,253,0.35)" strokeWidth="1.5" />
          <line x1="250" y1="8" x2="244" y2="36" stroke="rgba(186,230,253,0.4)" strokeWidth="1.5" />
          <line x1="340" y1="20" x2="334" y2="48" stroke="rgba(186,230,253,0.35)" strokeWidth="1.5" />
        </>
      )}
      {bg.animatedPreset === 'nebula' && (
        <>
          <circle cx="130" cy="40" r="55" fill="rgba(99, 102, 241, 0.28)" />
          <circle cx="275" cy="55" r="50" fill="rgba(236, 72, 153, 0.22)" />
          <circle cx="80" cy="24" r="1.8" fill="#FFFFFF" />
          <circle cx="210" cy="18" r="2" fill="#E0E7FF" />
          <circle cx="330" cy="28" r="1.5" fill="#FFFFFF" />
        </>
      )}
      {bg.animatedPreset === 'bokeh' && (
        <>
          <circle cx="110" cy="46" r="24" fill="rgba(253, 224, 71, 0.26)" />
          <circle cx="220" cy="34" r="18" fill="rgba(251, 191, 36, 0.28)" />
          <circle cx="315" cy="50" r="28" fill="rgba(253, 224, 71, 0.2)" />
        </>
      )}
    </svg>
  );
}

