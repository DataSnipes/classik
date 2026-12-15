import { ReactNode, useRef } from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  Copy,
  Layers,
  Minus,
  Move,
  Pin,
  PinOff,
  Plus,
  Trash2,
} from 'lucide-react';
import { SmartboardTheme } from '../themes';
import { SmartboardWidget, WidgetSurface } from '../widgets';

export interface SnapGuides {
  x: number | null;
  y: number | null;
}

interface CanvasWidgetProps {
  widget: SmartboardWidget;
  allWidgets: SmartboardWidget[];
  isEditMode: boolean;
  isSelected: boolean;
  snapEnabled: boolean;
  theme: SmartboardTheme;
  onSelect: () => void;
  onUpdate: (patch: Partial<SmartboardWidget>) => void;
  onDuplicate: () => void;
  onBringToFront: () => void;
  onDelete: () => void;
  onSnapGuidesChange: (guides: SnapGuides) => void;
  children: ReactNode;
}

const SURFACE_CYCLE: WidgetSurface[] = ['borderless', 'frosted', 'card'];

export function CanvasWidget({
  widget,
  allWidgets,
  isEditMode,
  isSelected,
  snapEnabled,
  theme,
  onSelect,
  onUpdate,
  onDuplicate,
  onBringToFront,
  onDelete,
  onSnapGuidesChange,
  children,
}: CanvasWidgetProps) {
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    origXPct: number;
    origYPct: number;
  } | null>(null);

  const resizeStateRef = useRef<{
    startX: number;
    startY: number;
    origScale: number;
  } | null>(null);

  const handlePointerDownMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isEditMode) return;
    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('textarea') ||
      target.closest('select') ||
      target.dataset.resizeHandle === 'true'
    ) {
      return;
    }

    e.stopPropagation();
    onSelect();
    if (widget.pinned) return;

    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origXPct: widget.xPct,
      origYPct: widget.yPct,
    };

    const handleMove = (moveEvent: PointerEvent) => {
      if (!dragStateRef.current) return;
      const vw = Math.max(320, window.innerWidth);
      const vh = Math.max(320, window.innerHeight);

      const dxPct = ((moveEvent.clientX - dragStateRef.current.startX) / vw) * 100;
      const dyPct = ((moveEvent.clientY - dragStateRef.current.startY) / vh) * 100;

      let nextX = Math.max(6, Math.min(94, dragStateRef.current.origXPct + dxPct));
      let nextY = Math.max(6, Math.min(94, dragStateRef.current.origYPct + dyPct));

      let guideX: number | null = null;
      let guideY: number | null = null;

      if (snapEnabled) {
        const xTargets = [
          50,
          25,
          75,
          ...allWidgets
            .filter((w) => w.id !== widget.id)
            .map((w) => w.xPct),
        ];
        const yTargets = [
          50,
          25,
          75,
          ...allWidgets
            .filter((w) => w.id !== widget.id)
            .map((w) => w.yPct),
        ];

        for (const tx of xTargets) {
          if (Math.abs(nextX - tx) <= 1.6) {
            nextX = tx;
            guideX = tx;
            break;
          }
        }
        for (const ty of yTargets) {
          if (Math.abs(nextY - ty) <= 1.6) {
            nextY = ty;
            guideY = ty;
            break;
          }
        }
      }

      onSnapGuidesChange({ x: guideX, y: guideY });
      onUpdate({
        xPct: Math.round(nextX * 10) / 10,
        yPct: Math.round(nextY * 10) / 10,
      });
    };

    const handleUp = () => {
      dragStateRef.current = null;
      onSnapGuidesChange({ x: null, y: null });
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handlePointerDownResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isEditMode || widget.pinned) return;
    e.stopPropagation();
    e.preventDefault();
    onSelect();

    resizeStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origScale: widget.scale,
    };

    const handleMove = (moveEvent: PointerEvent) => {
      if (!resizeStateRef.current) return;
      const delta =
        (moveEvent.clientX - resizeStateRef.current.startX +
          (moveEvent.clientY - resizeStateRef.current.startY)) /
        260;
      const nextScale = Math.max(
        0.65,
        Math.min(1.65, resizeStateRef.current.origScale + delta)
      );
      onUpdate({ scale: Math.round(nextScale * 100) / 100 });
    };

    const handleUp = () => {
      resizeStateRef.current = null;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const surfaceStyles =
    widget.surface === 'borderless'
      ? {}
      : widget.surface === 'frosted'
      ? {
          backgroundColor: theme.colors.surfaceBg,
          border: `1px solid ${theme.colors.surfaceBorder}`,
          backdropFilter: 'blur(18px)',
          boxShadow: '0 16px 40px -18px rgba(0, 0, 0, 0.45)',
        }
      : {
          backgroundColor: theme.isDark ? '#141B29' : '#FFFFFF',
          border: `1px solid ${theme.colors.surfaceBorder}`,
          boxShadow: '0 18px 44px -18px rgba(0, 0, 0, 0.48)',
        };

  const cycleSurface = () => {
    const idx = SURFACE_CYCLE.indexOf(widget.surface);
    const next = SURFACE_CYCLE[(idx + 1) % SURFACE_CYCLE.length];
    onUpdate({ surface: next });
  };

  const surfaceLabel =
    widget.surface === 'borderless'
      ? 'Clean'
      : widget.surface === 'frosted'
      ? 'Glass'
      : 'Solid';

  return (
    <div
      onPointerDown={handlePointerDownMove}
      onClick={(e) => {
        if (!isEditMode) return;
        e.stopPropagation();
        onSelect();
      }}
      style={{
        left: `${widget.xPct}%`,
        top: `${widget.yPct}%`,
        zIndex:
          (widget.pinned ? 100 : 0) +
          widget.zIndex +
          (isSelected && isEditMode ? 50 : 0),
        transform: `translate(-50%, -50%) scale(${widget.scale})`,
      }}
      className={`absolute transition-[box-shadow] duration-150 ${
        isEditMode
          ? widget.pinned
            ? 'cursor-default select-none'
            : 'cursor-grab active:cursor-grabbing select-none'
          : ''
      }`}
    >
      {/* Canva-Style Contextual Mini Toolbar */}
      {isEditMode && isSelected && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute -top-12 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl border px-2 py-1 shadow-xl backdrop-blur-md whitespace-nowrap"
          style={{
            backgroundColor: theme.isDark
              ? 'rgba(15, 23, 42, 0.94)'
              : 'rgba(255, 255, 255, 0.96)',
            borderColor: theme.colors.surfaceBorder,
            color: theme.colors.textPrimary,
          }}
        >
          <span
            className="flex items-center gap-1 px-1 text-[11px] font-medium opacity-70"
            title="Drag widget to move"
          >
            <Move className="h-3 w-3" />
          </span>

          <button
            type="button"
            onClick={() => onUpdate({ pinned: !widget.pinned })}
            aria-label={widget.pinned ? 'Unpin widget' : 'Pin widget'}
            title={
              widget.pinned
                ? 'Unpin widget (unlock position & presets)'
                : 'Pin widget (lock in place & keep across presets)'
            }
            className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors hover:opacity-85"
            style={{
              backgroundColor: widget.pinned
                ? theme.colors.accent
                : 'rgba(148,163,184,0.16)',
              color: widget.pinned
                ? theme.colors.accentText
                : theme.colors.textPrimary,
            }}
          >
            {widget.pinned ? (
              <>
                <PinOff className="h-3.5 w-3.5" />
                Pinned
              </>
            ) : (
              <>
                <Pin className="h-3.5 w-3.5" />
                Pin
              </>
            )}
          </button>

          <button
            type="button"
            onClick={cycleSurface}
            className="rounded-md px-2 py-1 text-xs font-semibold transition-colors hover:opacity-80"
            style={{
              backgroundColor: 'rgba(148,163,184,0.16)',
            }}
            title="Switch widget surface style"
          >
            {surfaceLabel}
          </button>

          <button
            type="button"
            disabled={Boolean(widget.pinned)}
            onClick={() => onUpdate({ xPct: 50 })}
            aria-label="Center horizontally"
            title={
              widget.pinned
                ? 'Unpin to reposition'
                : 'Center horizontally (50%)'
            }
            className="flex h-7 w-7 items-center justify-center rounded-md hover:opacity-75 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <AlignCenterHorizontal className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            disabled={Boolean(widget.pinned)}
            onClick={() => onUpdate({ yPct: 50 })}
            aria-label="Center vertically"
            title={
              widget.pinned ? 'Unpin to reposition' : 'Center vertically (50%)'
            }
            className="flex h-7 w-7 items-center justify-center rounded-md hover:opacity-75 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <AlignCenterVertical className="h-3.5 w-3.5" />
          </button>

          <div
            className="mx-0.5 h-4 w-px"
            style={{ backgroundColor: theme.colors.surfaceBorder }}
          />

          <button
            type="button"
            disabled={Boolean(widget.pinned)}
            onClick={() =>
              onUpdate({
                scale: Math.max(
                  0.65,
                  Math.round((widget.scale - 0.08) * 100) / 100
                ),
              })
            }
            aria-label="Decrease widget size"
            title={widget.pinned ? 'Unpin to resize' : 'Decrease size'}
            className="flex h-7 w-7 items-center justify-center rounded-md hover:opacity-75 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>

          <span className="min-w-[38px] text-center font-mono-tabular text-[11px] font-medium">
            {Math.round(widget.scale * 100)}%
          </span>

          <button
            type="button"
            disabled={Boolean(widget.pinned)}
            onClick={() =>
              onUpdate({
                scale: Math.min(
                  1.65,
                  Math.round((widget.scale + 0.08) * 100) / 100
                ),
              })
            }
            aria-label="Increase widget size"
            title={widget.pinned ? 'Unpin to resize' : 'Increase size'}
            className="flex h-7 w-7 items-center justify-center rounded-md hover:opacity-75 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>

          <div
            className="mx-0.5 h-4 w-px"
            style={{ backgroundColor: theme.colors.surfaceBorder }}
          />

          <button
            type="button"
            onClick={onBringToFront}
            aria-label="Bring widget forward"
            title="Bring forward"
            className="flex h-7 w-7 items-center justify-center rounded-md hover:opacity-75"
          >
            <Layers className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onDuplicate}
            aria-label="Duplicate widget"
            title="Duplicate widget"
            className="flex h-7 w-7 items-center justify-center rounded-md hover:opacity-75"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            disabled={Boolean(widget.pinned)}
            onClick={onDelete}
            aria-label="Remove widget"
            title={
              widget.pinned ? 'Unpin widget before removing' : 'Remove widget'
            }
            className="flex h-7 w-7 items-center justify-center rounded-md text-rose-400 hover:opacity-80 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Widget Surface & Selection Frame */}
      <div
        className={`relative rounded-2xl transition-all duration-200 ${
          widget.surface === 'borderless' ? 'px-4 py-3' : 'px-5 py-4'
        }`}
        style={{
          ...surfaceStyles,
          outline: isEditMode
            ? isSelected
              ? `2px solid ${theme.colors.accent}`
              : `1px dashed ${theme.colors.surfaceBorder}`
            : 'none',
          outlineOffset: '4px',
        }}
      >
        {children}

        {/* Edit-mode Pinned Badge */}
        {isEditMode && widget.pinned && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUpdate({ pinned: false });
            }}
            aria-label="Unpin widget"
            title="Pinned in place (click to unpin)"
            className="absolute -right-2.5 -top-2.5 z-20 flex h-6 w-6 items-center justify-center rounded-full border shadow-md transition-transform hover:scale-110"
            style={{
              backgroundColor: theme.colors.accent,
              borderColor: theme.colors.surfaceBorder,
              color: theme.colors.accentText,
            }}
          >
            <Pin className="h-3 w-3" />
          </button>
        )}

        {/* Canva-style 4 Corner Selection Anchors + Resize Handle (hidden while pinned) */}
        {isEditMode && isSelected && !widget.pinned && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-2 -top-2 h-3 w-3 rounded-sm border bg-white shadow"
              style={{ borderColor: theme.colors.accent }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-2 -top-2 h-3 w-3 rounded-sm border bg-white shadow"
              style={{ borderColor: theme.colors.accent }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-2 -bottom-2 h-3 w-3 rounded-sm border bg-white shadow"
              style={{ borderColor: theme.colors.accent }}
            />
            <div
              data-resize-handle="true"
              onPointerDown={handlePointerDownResize}
              title="Drag to resize widget"
              className="absolute -right-2.5 -bottom-2.5 flex h-4 w-4 cursor-nwse-resize items-center justify-center rounded-sm border bg-white shadow-md"
              style={{ borderColor: theme.colors.accent }}
            />
          </>
        )}
      </div>
    </div>
  );
}
