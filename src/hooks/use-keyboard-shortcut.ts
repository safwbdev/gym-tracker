import { useEffect } from 'react';

type ModifierKeys = {
  ctrl?: boolean;
  meta?: boolean;
  shift?: boolean;
  alt?: boolean;
};

export function useKeyboardShortcut(
  key: string,
  callback: (e: KeyboardEvent) => void,
  modifiers: ModifierKeys = {}
) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (modifiers.ctrl && !e.ctrlKey) return;
      if (modifiers.meta && !e.metaKey) return;
      if (modifiers.shift && !e.shiftKey) return;
      if (modifiers.alt && !e.altKey) return;
      if (e.key.toLowerCase() !== key.toLowerCase()) return;

      // Don't trigger inside text inputs
      const target = e.target as HTMLElement;
      const tag = target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || target.contentEditable === 'true') return;

      e.preventDefault();
      callback(e);
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [key, callback, modifiers]);
}
