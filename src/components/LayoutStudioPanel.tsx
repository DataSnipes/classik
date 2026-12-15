import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BookmarkPlus,
  Check,
  Grid,
  LayoutGrid,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { SmartboardTheme } from '../themes';
import {
  LAYOUT_PRESETS,
  LayoutPreset,
  SmartboardWidget,
  WIDGET_CATALOG,
  WIDGET_TAGS,
  WidgetTag,
  WidgetType,
} from '../widgets';

type WidgetSortMode = 'featured' | 'az' | 'za' | 'tag' | 'on-board';
const SORT_STORAGE_KEY = 'smartboard.widgetSort.v1';

interface LayoutStudioPanelProps {
  theme: SmartboardTheme;
  widgets: SmartboardWidget[];
  snapEnabled: boolean;
  onToggleSnap: () => void;
  onAddWidget: (type: WidgetType) => void;
  onSelectWidget: (id: string) => void;
  onTogglePinWidget: (id: string) => void;
  pinnedWidgetTypes: WidgetType[];
  onTogglePinWidgetType: (type: WidgetType) => void;
  onApplyPreset: (preset: LayoutPreset) => void;
  customPresets: LayoutPreset[];
  onSaveCustomPreset: (name: string) => void;
  onDeleteCustomPreset: (id: string) => void;
  onDoneEditing: () => void;
}

export function LayoutStudioPanel({
  theme,
  widgets,
  snapEnabled,
  onToggleSnap,
  onAddWidget,
  onSelectWidget,
  onTogglePinWidget,
  pinnedWidgetTypes,
  onTogglePinWidgetType,
  onApplyPreset,
  customPresets,
  onSaveCustomPreset,
  onDeleteCustomPreset,
  onDoneEditing,
}: LayoutStudioPanelProps) {
  const [presetName, setPresetName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<'all' | WidgetTag>('all');
  const [sortMode, setSortMode] = useState<WidgetSortMode>(() => {
    try {
      const saved = window.localStorage.getItem(SORT_STORAGE_KEY);
      if (
        saved === 'featured' ||
        saved === 'az' ||
        saved === 'za' ||
        saved === 'tag' ||
        saved === 'on-board'
      ) {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'featured';
  });

  const handleChangeSort = (next: WidgetSortMode) => {
    setSortMode(next);
    try {
      window.localStorage.setItem(SORT_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const panelBg = theme.isDark
    ? 'rgba(15, 23, 42, 0.92)'
    : 'rgba(255, 255, 255, 0.94)';
  const cardBg = theme.isDark
    ? 'rgba(30, 41, 59, 0.72)'
    : 'rgba(241, 245, 249, 0.9)';
  const borderCol = theme.isDark
    ? 'rgba(255, 255, 255, 0.14)'
    : 'rgba(15, 23, 42, 0.12)';
  const textMain = theme.isDark ? '#F8FAFC' : '#0F172A';
  const textSub = theme.isDark ? '#94A3B8' : '#475569';

  const handleSave = () => {
    const trimmed = presetName.trim();
    if (!trimmed) return;
    onSaveCustomPreset(trimmed);
    setPresetName('');
  };

  const activeCountByType = useMemo(() => {
    const counts = new Map<WidgetType, number>();
    widgets.forEach((w) => {
      counts.set(w.type, (counts.get(w.type) ?? 0) + 1);
    });
    return counts;
  }, [widgets]);

  const filteredAndSortedCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = WIDGET_CATALOG.filter((item) => {
      if (selectedTag !== 'all' && !item.tags.includes(selectedTag)) {
        return false;
      }
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    const sorted = [...filtered];
    if (sortMode === 'az') {
      sorted.sort((a, b) => a.label.localeCompare(b.label));
    } else if (sortMode === 'za') {
      sorted.sort((a, b) => b.label.localeCompare(a.label));
    } else if (sortMode === 'tag') {
      sorted.sort((a, b) => {
        const tagCmp = a.tags[0].localeCompare(b.tags[0]);
        return tagCmp !== 0 ? tagCmp : a.label.localeCompare(b.label);
      });
    } else if (sortMode === 'on-board') {
      sorted.sort((a, b) => {
        const countDiff =
          (activeCountByType.get(b.type) ?? 0) -
          (activeCountByType.get(a.type) ?? 0);
        return countDiff !== 0 ? countDiff : a.label.localeCompare(b.label);
      });
    }
    return sorted;
  }, [searchQuery, selectedTag, sortMode, activeCountByType]);

  const pinnedBoardWidgets = widgets.filter((w) => w.pinned);
  const pinnedCatalogItems = filteredAndSortedCatalog.filter((item) =>
    pinnedWidgetTypes.includes(item.type)
  );
  const unpinnedCatalogItems = filteredAndSortedCatalog.filter(
    (item) => !pinnedWidgetTypes.includes(item.type)
  );

  const getWidgetDisplayName = (w: SmartboardWidget) => {
    if (w.title?.trim()) return w.title.trim();
    return WIDGET_CATALOG.find((c) => c.type === w.type)?.label ?? w.type;
  };

  const getWidgetTags = (type: WidgetType) =>
    WIDGET_CATALOG.find((c) => c.type === type)?.tags ?? [];

  return (
    <aside
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label="Layout studio panel"
      className="fixed left-4 top-4 bottom-24 z-40 flex w-80 flex-col overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl"
      style={{
        backgroundColor: panelBg,
        borderColor: borderCol,
        color: textMain,
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between border-b px-4 py-3.5"
        style={{ borderColor: borderCol }}
      >
        <div className="flex items-center gap-2">
          <LayoutGrid
            className="h-4 w-4"
            style={{ color: theme.colors.accent }}
          />
          <h2 className="font-display text-sm font-semibold">Layout Studio</h2>
        </div>
        <button
          type="button"
          onClick={onDoneEditing}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          style={{
            backgroundColor: theme.colors.accent,
            color: theme.colors.accentText,
          }}
        >
          <Check className="h-3.5 w-3.5" />
          Done
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
        {/* Snap & Grid Options */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleSnap}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap"
            style={{
              backgroundColor: snapEnabled ? cardBg : 'transparent',
              borderColor: snapEnabled ? theme.colors.accent : borderCol,
              color: snapEnabled ? textMain : textSub,
            }}
          >
            <Grid className="h-3.5 w-3.5" />
            {snapEnabled ? 'Snap Guides On' : 'Snap Guides Off'}
          </button>

          <button
            type="button"
            onClick={() => onApplyPreset(LAYOUT_PRESETS[0])}
            title="Reset to Centered Classic layout"
            className="flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-medium transition-opacity hover:opacity-80 whitespace-nowrap"
            style={{ borderColor: borderCol, color: textSub }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {/* Custom Widget Presets */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold" style={{ color: textSub }}>
            My Custom Widget Presets
          </h3>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
              }}
              placeholder="Save current layout as..."
              className="min-w-0 flex-1 rounded-lg border bg-transparent px-2.5 py-1.5 text-xs focus-visible:outline-2"
              style={{
                borderColor: borderCol,
                color: textMain,
              }}
            />
            <button
              type="button"
              onClick={handleSave}
              disabled={!presetName.trim()}
              aria-label="Save custom preset"
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-opacity disabled:opacity-45 whitespace-nowrap shrink-0"
              style={{
                backgroundColor: theme.colors.accent,
                color: theme.colors.accentText,
              }}
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save
            </button>
          </div>

          {customPresets.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {customPresets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between gap-2 rounded-xl border p-2.5"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className="min-w-0 flex-1 text-left transition-opacity hover:opacity-80"
                  >
                    <div className="truncate text-xs font-semibold">
                      {preset.name}
                    </div>
                    <div
                      className="text-[11px]"
                      style={{ color: textSub }}
                    >
                      {preset.widgets.length}{' '}
                      {preset.widgets.length === 1 ? 'widget' : 'widgets'}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCustomPreset(preset.id)}
                    aria-label={`Delete preset ${preset.name}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-opacity hover:opacity-75"
                    style={{ color: textSub }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Pinned Widgets Currently on Board */}
        {pinnedBoardWidgets.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-xs font-semibold" style={{ color: textSub }}>
              Pinned on Board ({pinnedBoardWidgets.length})
            </h3>
            <div className="space-y-1.5">
              {pinnedBoardWidgets.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between gap-2 rounded-xl border p-2"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectWidget(w.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left hover:opacity-80"
                  >
                    <Pin
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: theme.colors.accent }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold">
                        {getWidgetDisplayName(w)}
                      </span>
                      <span
                        className="block truncate text-[10px]"
                        style={{ color: textSub }}
                      >
                        {getWidgetTags(w.type).join(' · ')}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onTogglePinWidget(w.id)}
                    aria-label={`Unpin ${getWidgetDisplayName(w)}`}
                    title="Unpin widget"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:opacity-80"
                    style={{ color: textSub }}
                  >
                    <PinOff className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Add Widgets with Search, Sort & Tags */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold" style={{ color: textSub }}>
              Add Widgets ({filteredAndSortedCatalog.length})
            </h3>
            <label className="flex items-center gap-1 text-[11px]" style={{ color: textSub }}>
              <ArrowUpDown className="h-3 w-3 shrink-0" />
              <select
                aria-label="Sort widgets"
                value={sortMode}
                onChange={(e) => handleChangeSort(e.target.value as WidgetSortMode)}
                className="rounded-md border bg-transparent px-1.5 py-0.5 text-[11px] font-medium focus-visible:outline-2"
                style={{
                  borderColor: borderCol,
                  color: textMain,
                  backgroundColor: panelBg,
                }}
              >
                <option value="featured">Featured</option>
                <option value="az">Name A–Z</option>
                <option value="za">Name Z–A</option>
                <option value="tag">By Tag</option>
                <option value="on-board">On Board</option>
              </select>
            </label>
          </div>

          {/* Search box */}
          <div
            className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5"
            style={{ borderColor: borderCol }}
          >
            <Search className="h-3.5 w-3.5 shrink-0" style={{ color: textSub }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search widgets or tags..."
              className="min-w-0 flex-1 bg-transparent text-xs outline-none"
              style={{ color: textMain }}
            />
          </div>

          {/* Interactive Tag Filter Controls */}
          <div className="flex flex-wrap items-center gap-1">
            {(['all', ...WIDGET_TAGS] as const).map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className="rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: active ? theme.colors.accent : cardBg,
                    color: active ? theme.colors.accentText : textSub,
                  }}
                >
                  {tag === 'all' ? 'All' : tag}
                </button>
              );
            })}
          </div>

          {pinnedCatalogItems.length > 0 && (
            <div className="space-y-1.5 pt-0.5">
              <div
                className="text-[11px] font-semibold"
                style={{ color: theme.colors.accent }}
              >
                Pinned Favorites
              </div>
              {pinnedCatalogItems.map((item) => {
                const activeCount = activeCountByType.get(item.type) ?? 0;
                return (
                  <div
                    key={`pinned-${item.type}`}
                    className="flex items-center justify-between gap-2 rounded-xl border p-2.5"
                    style={{
                      backgroundColor: cardBg,
                      borderColor: theme.colors.accent,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onAddWidget(item.type)}
                      className="min-w-0 flex-1 text-left transition-opacity hover:opacity-85"
                    >
                      <div className="text-xs font-semibold truncate">
                        {item.label}
                      </div>
                      <div
                        className="mt-0.5 text-[10px] font-medium truncate"
                        style={{ color: theme.colors.accent }}
                      >
                        {item.tags.join(' · ')}
                        {activeCount > 0 ? ` · ${activeCount} on board` : ''}
                      </div>
                      <div
                        className="mt-0.5 text-[11px] leading-snug line-clamp-2"
                        style={{ color: textSub }}
                      >
                        {item.description}
                      </div>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onTogglePinWidgetType(item.type)}
                        aria-label={`Unpin ${item.label} from top`}
                        title="Unpin from top"
                        className="flex h-6 w-6 items-center justify-center rounded-md hover:opacity-80"
                        style={{ color: theme.colors.accent }}
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddWidget(item.type)}
                        aria-label={`Add ${item.label}`}
                        className="flex h-6 w-6 items-center justify-center rounded-md hover:opacity-90"
                        style={{
                          backgroundColor: theme.colors.accent,
                          color: theme.colors.accentText,
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {filteredAndSortedCatalog.length === 0 ? (
            <p className="py-3 text-center text-xs" style={{ color: textSub }}>
              No widgets match your filter.
            </p>
          ) : (
            <div className="space-y-1.5">
              {unpinnedCatalogItems.map((item) => {
                const activeCount = activeCountByType.get(item.type) ?? 0;
                return (
                  <div
                    key={item.type}
                    className="flex items-center justify-between gap-2 rounded-xl border p-2.5"
                    style={{
                      backgroundColor: cardBg,
                      borderColor: borderCol,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onAddWidget(item.type)}
                      className="min-w-0 flex-1 text-left transition-opacity hover:opacity-85"
                    >
                      <div className="text-xs font-semibold truncate">
                        {item.label}
                      </div>
                      <div
                        className="mt-0.5 text-[10px] font-medium truncate"
                        style={{ color: theme.colors.accent }}
                      >
                        {item.tags.join(' · ')}
                        {activeCount > 0 ? ` · ${activeCount} on board` : ''}
                      </div>
                      <div
                        className="mt-0.5 text-[11px] leading-snug line-clamp-2"
                        style={{ color: textSub }}
                      >
                        {item.description}
                      </div>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onTogglePinWidgetType(item.type)}
                        aria-label={`Pin ${item.label} to top`}
                        title="Pin widget to top"
                        className="flex h-6 w-6 items-center justify-center rounded-md opacity-60 hover:opacity-100"
                        style={{ color: textSub }}
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddWidget(item.type)}
                        aria-label={`Add ${item.label}`}
                        className="flex h-6 w-6 items-center justify-center rounded-md hover:opacity-90"
                        style={{
                          backgroundColor: theme.colors.accent,
                          color: theme.colors.accentText,
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Built-in Layout Presets */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold" style={{ color: textSub }}>
            Built-in Templates
          </h3>
          <div className="space-y-1.5">
            {LAYOUT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className="w-full rounded-xl border p-2.5 text-left transition-colors hover:opacity-90"
                style={{
                  backgroundColor: cardBg,
                  borderColor: borderCol,
                }}
              >
                <div className="text-xs font-semibold">{preset.name}</div>
                <div
                  className="mt-0.5 text-[11px] leading-snug"
                  style={{ color: textSub }}
                >
                  {preset.description}
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div
        className="border-t px-4 py-2.5 text-[11px]"
        style={{ borderColor: borderCol, color: textSub }}
      >
        Drag widgets to reposition · Drag corner square to resize · Saved
        automatically
      </div>
    </aside>
  );
}
