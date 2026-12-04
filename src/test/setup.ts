import '@testing-library/jest-dom/vitest';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Components render translated labels; a synchronous test instance keeps
// useTranslation from suspending the whole tree.
if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: 'en',
    ns: ['common'],
    defaultNS: 'common',
    resources: { en: { common: { admin: 'Administrator' } } },
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
}

// jsdom implements neither matchMedia nor ResizeObserver, which the responsive
// sidebar and Radix primitives rely on.
if (!window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}

if (!window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// Node >= 22 ships an experimental localStorage global that shadows jsdom's,
// leaving window.localStorage undefined under Vitest.
if (!window.localStorage) {
  const store = new Map<string, string>();
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      get length() { return store.size; },
      clear: () => store.clear(),
      getItem: (key: string) => store.get(key) ?? null,
      key: (index: number) => [...store.keys()][index] ?? null,
      removeItem: (key: string) => store.delete(key),
      setItem: (key: string, value: string) => store.set(key, String(value)),
    } satisfies Storage,
  });
}

// Unmount React trees after every test to keep the jsdom DOM clean.
afterEach(() => {
  cleanup();
});
