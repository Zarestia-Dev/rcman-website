import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';

const storageKey = 'rcman-theme';
type Theme = 'light' | 'dark' | 'system';

function normalizeTheme(value: string | null | undefined): Theme {
  return value === 'light' || value === 'dark' ? value : 'system';
}

@Injectable({ providedIn: 'root' })
export class ThemePreference {
  private readonly document = inject(DOCUMENT);
  private readonly preference = signal(normalizeTheme(this.document.documentElement.dataset['theme']));

  readonly current = this.preference.asReadonly();

  constructor() {
    const view = this.document.defaultView;
    if (!view) return;

    const syncPreference = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) {
        this.apply(normalizeTheme(event.newValue));
      }
    };

    view.addEventListener('storage', syncPreference);
    inject(DestroyRef).onDestroy(() => view.removeEventListener('storage', syncPreference));
  }

  set(theme: Theme): void {
    this.apply(theme);

    try {
      this.document.defaultView?.localStorage.setItem(storageKey, theme);
    } catch {
      // The choice still applies for this visit when browser storage is unavailable.
    }
  }

  private apply(theme: Theme): void {
    const root = this.document.documentElement;
    if (theme === 'system') {
      delete root.dataset['theme'];
    } else {
      root.dataset['theme'] = theme;
    }
    this.preference.set(theme);
  }
}
