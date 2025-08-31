import React from 'react';
import { DownloadIcon } from './icons/DownloadIcon';

interface ResultDisplayProps {
  image: string | null;
  isLoading: boolean;
  loadingMessage: string;
  error: string | null;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ image, isLoading, loadingMessage, error }) => {
  return (
    <div className="w-full h-full bg-panel-light dark:bg-glass-bg-dark backdrop-blur-lg border border-border-light dark:border-glass-border-dark rounded-2xl flex items-center justify-center p-4 min-h-[400px] lg:min-h-0 relative">
      {isLoading ? (
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-t-accent border-slate-300 dark:border-glass-border-dark rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-lg font-semibold text-text-light-muted dark:text-text-dark-muted">{loadingMessage}</p>
        </div>
      ) : error ? (
        <div className="text-center text-red p-4">
          <p className="font-bold text-lg">An Error Occurred</p>
          <p className="text-text-light-muted dark:text-text-dark-muted">{error}</p>
        </div>
      ) : image ? (
        <>
            <img src={image} alt="Generated Campaign Image" className="max-w-full max-h-full object-contain rounded-lg" />
            <a
                href={image}
                download="campaign-lab-ai-result.png"
                className="absolute top-4 right-4 bg-panel-light/80 dark:bg-glass-bg-dark/80 backdrop-blur-lg border border-border-light dark:border-glass-border-dark hover:bg-black/5 dark:hover:bg-white/20 text-text-light-primary dark:text-text-dark-primary font-bold py-2 px-3 rounded-lg transition duration-300 flex items-center justify-center gap-2 shadow-lg"
                aria-label="Download Image"
            >
                <DownloadIcon className="w-5 h-5" />
                <span>Download</span>
            </a>
        </>
      ) : (
        <div className="text-center text-text-light-muted dark:text-text-dark-muted px-4">
            <h3 className="text-3xl font-extrabold text-text-light-primary dark:text-text-dark-primary">Your Masterpiece Awaits</h3>
            <p className="mt-2">Upload your product and let our AI create the perfect campaign shot.</p>
        </div>
      )}
    </div>
  );
};