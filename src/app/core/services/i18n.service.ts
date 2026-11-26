import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AppLanguage, TRANSLATIONS } from '../i18n/translations';

const LANG_STORAGE_KEY = 'ahbank_lang';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly langSubject = new BehaviorSubject<AppLanguage>(this.readInitialLang());
  readonly lang$ = this.langSubject.asObservable();

  constructor() {
    this.applyLang(this.langSubject.value);
  }

  get currentLang(): AppLanguage {
    return this.langSubject.value;
  }

  setLanguage(lang: AppLanguage): void {
    this.langSubject.next(lang);
    this.applyLang(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  toggleLanguage(): void {
    this.setLanguage(this.langSubject.value === 'en' ? 'tr' : 'en');
  }

  /**
   * Resolves a translation key strictly from bundled offline dictionaries.
   */
  translate(key: string): string {
    const dict = TRANSLATIONS[this.langSubject.value];
    return dict[key] ?? TRANSLATIONS.en[key] ?? key;
  }

  private readInitialLang(): AppLanguage {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'tr' ? 'tr' : 'en';
    } catch {
      return 'en';
    }
  }

  private applyLang(lang: AppLanguage): void {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }
}
