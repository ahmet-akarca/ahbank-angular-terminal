import { TestBed } from '@angular/core/testing';
import { I18nService } from './i18n.service';

describe('I18nService', () => {
  let service: I18nService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(I18nService);
  });

  it('should default to English and resolve offline translations', () => {
    expect(service.currentLang).toBe('en');
    expect(service.translate('NAV.MARKETS')).toBe('Markets');
  });

  it('should switch to Turkish offline and persist preference', () => {
    service.setLanguage('tr');
    expect(service.currentLang).toBe('tr');
    expect(service.translate('NAV.MARKETS')).toBe('Piyasalar');
    expect(localStorage.getItem('ahbank_lang')).toBe('tr');
  });

  it('should fall back to key when translation is missing', () => {
    expect(service.translate('NON.EXISTENT.KEY')).toBe('NON.EXISTENT.KEY');
  });
});
