import React from 'react';
import type { AspectRatio } from '../types';
import { ASPECT_RATIOS } from '../constants';

interface AspectRatioSelectorProps {
  selected: AspectRatio;
  onSelect: (value: AspectRatio) => void;
}

export const AspectRatioSelector: React.FC<AspectRatioSelectorProps> = ({ selected, onSelect }) => {
  return (
    <div>
      <label className="block text-sm font-medium text-text-light-muted dark:text-text-dark-muted mb-2">Aspect Ratio</label>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {ASPECT_RATIOS.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            onClick={() => onSelect(value)}
            className={`px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-light dark:focus:ring-offset-bg-dark-end focus:ring-accent ${
              selected === value
                ? 'bg-accent text-white shadow-lg'
                : 'bg-panel-light/60 dark:bg-glass-bg-dark text-text-light-primary dark:text-text-dark-primary hover:bg-black/5 dark:hover:bg-white/10 border border-border-light dark:border-glass-border-dark'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};