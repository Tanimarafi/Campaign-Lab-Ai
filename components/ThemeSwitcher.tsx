import React from 'react';
import { SunIcon } from './icons/SunIcon';
import { MoonIcon } from './icons/MoonIcon';

type Theme = 'light' | 'dark';

interface ThemeSwitcherProps {
  theme: Theme;
  onToggle: () => void;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ theme, onToggle }) => {
  return (
    <button
      onClick={onToggle}
      className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 rounded-full transition-colors duration-300 bg-slate-200/60 dark:bg-glass-bg-dark hover:bg-black/10 dark:hover:bg-white/10 text-text-light-primary dark:text-text-dark-primary"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
    </button>
  );
};