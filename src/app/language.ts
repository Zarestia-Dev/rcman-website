import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

import { en, type Messages } from './locales/en';
export const languages = [
  { code: 'en', label: 'English' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'zh-Hans', label: '简体中文' },
  { code: 'ja', label: '日本語' },
] as const;

type Language = typeof languages[number]['code'];

const loadTranslations = {
  tr: () => import('./locales/tr').then(module => module.tr),
  'zh-Hans': () => import('./locales/zh-hans').then(module => module.zhHans),
  ja: () => import('./locales/ja').then(module => module.ja),
};
const storageKey = 'rcman-language';

function matchLanguage(tag: string): Language | undefined {
  switch (tag.toLowerCase().split('-')[0]) {
    case 'en': return 'en';
    case 'tr': return 'tr';
    case 'zh': return 'zh-Hans';
    case 'ja': return 'ja';
    default: return undefined;
  }
}

@Injectable({ providedIn: 'root' })
export class LanguagePreference {
  private readonly document = inject(DOCUMENT);
  private readonly selection = signal<{ language: Language; text: Messages }>({ language: 'en', text: en });
  private revision = 0;

  readonly current = computed(() => this.selection().language);
  readonly text = computed(() => this.selection().text);
  readonly label = computed(() => languages.find(language => language.code === this.current())?.label ?? 'English');
  readonly ready: Promise<unknown>;

  constructor() {
    const view = this.document.defaultView;
    if (!view) {
      this.ready = Promise.resolve();
      return;
    }

    const preferred = view.navigator.languages.map(matchLanguage).find(value => value !== undefined)
      ?? matchLanguage(view.navigator.language)
      ?? 'en';

    let saved: Language | undefined;
    try {
      saved = matchLanguage(view.localStorage.getItem(storageKey) ?? '');
    } catch {
      // The browser preference still applies if storage is unavailable.
    }
    this.ready = this.apply(saved ?? preferred);

    const sync = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) {
        void this.apply(matchLanguage(event.newValue ?? '') ?? preferred);
      }
    };
    view.addEventListener('storage', sync);
    inject(DestroyRef).onDestroy(() => view.removeEventListener('storage', sync));
  }

  async set(language: Language): Promise<void> {
    if (!(await this.apply(language))) return;

    try {
      this.document.defaultView?.localStorage.setItem(storageKey, language);
    } catch {
      // The selection still applies for this visit.
    }
  }

  private async apply(language: Language): Promise<boolean> {
    const revision = ++this.revision;
    try {
      const text = language === 'en' ? en : await loadTranslations[language]();
      if (revision !== this.revision) return false;

      this.selection.set({ language, text });
      this.document.documentElement.lang = language;
      this.document.title = text.pageTitle;
      this.document.querySelector('meta[property="og:title"]')?.setAttribute('content', text.pageTitle);
      this.document.querySelectorAll('meta[name="description"], meta[property="og:description"]')
        .forEach(meta => meta.setAttribute('content', text.pageDescription));
      return true;
    } catch {
      return false;
    }
  }
}
