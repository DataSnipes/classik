const WHITEBOARD_PREFIX = 'smartboard.whiteboard.v1.';

export function loadWhiteboardImage(widgetId: string): string | null {
  try {
    return window.localStorage.getItem(`${WHITEBOARD_PREFIX}${widgetId}`);
  } catch {
    return null;
  }
}

export function saveWhiteboardImage(widgetId: string, dataUrl: string): boolean {
  try {
    window.localStorage.setItem(`${WHITEBOARD_PREFIX}${widgetId}`, dataUrl);
    return true;
  } catch {
    return false;
  }
}

export function deleteWhiteboardImage(widgetId: string): void {
  try {
    window.localStorage.removeItem(`${WHITEBOARD_PREFIX}${widgetId}`);
  } catch {
    // Ignore storage errors
  }
}

export function cloneWhiteboardImage(fromId: string, toId: string): void {
  const existing = loadWhiteboardImage(fromId);
  if (existing) {
    saveWhiteboardImage(toId, existing);
  }
}
