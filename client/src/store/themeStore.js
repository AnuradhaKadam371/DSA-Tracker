import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const applyTheme = (theme, accent) => {
  const root = document.documentElement;
  const resolved = theme === 'system'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme;
  root.setAttribute('data-theme', resolved);
  root.setAttribute('data-accent', accent || 'violet');
};

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'dark',
      accent: 'violet',
      layout: 'comfortable',

      setTheme: (theme) => {
        set({ theme });
        applyTheme(theme, useThemeStore.getState().accent);
      },

      setAccent: (accent) => {
        set({ accent });
        applyTheme(useThemeStore.getState().theme, accent);
      },

      setLayout: (layout) => set({ layout }),

      initTheme: () => {
        const { theme, accent } = useThemeStore.getState();
        applyTheme(theme, accent);
      },
    }),
    { name: 'dsa-theme' }
  )
);
