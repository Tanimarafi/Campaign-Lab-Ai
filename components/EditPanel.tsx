import React from 'react';
import { EditIcon } from './icons/EditIcon';
import { UndoIcon } from './icons/UndoIcon';
import { RedoIcon } from './icons/RedoIcon';

interface EditPanelProps {
  editingImage: string;
  prompt: string;
  setPrompt: (prompt: string) => void;
  onEdit: (prompt: string) => void;
  isLoading: boolean;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const EditPanel: React.FC<EditPanelProps> = ({ editingImage, prompt, setPrompt, onEdit, isLoading, onUndo, onRedo, canUndo, canRedo }) => {
    
  const handleQuickEdit = (editType: 'portrait' | 'landscape') => {
    const newPrompt = editType === 'portrait'
      ? 'Expand this image to a portrait aspect ratio by adding more detail to the top and bottom.'
      : 'Expand this image to a landscape aspect ratio by adding more detail to the left and right sides.';
    onEdit(newPrompt);
  };
    
  return (
    <div className="bg-panel-light dark:bg-glass-bg-dark backdrop-blur-2xl border border-border-light dark:border-glass-border-dark rounded-3xl p-6 sm:p-8 shadow-2xl">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-text-light-primary dark:text-text-dark-primary">
        <EditIcon />
        Refine Your Image
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <img src={editingImage} alt="Image to edit" className="rounded-2xl w-full object-contain border border-border-light dark:border-glass-border-dark"/>
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="edit-prompt" className="block text-sm font-medium text-text-light-muted dark:text-text-dark-muted mb-2">
              Editing Prompt
            </label>
            <textarea
              id="edit-prompt"
              rows={4}
              className="w-full bg-slate-100 dark:bg-glass-bg-dark border border-border-light dark:border-glass-border-dark rounded-lg p-3 focus:ring-accent focus:border-accent transition text-text-light-primary dark:text-text-dark-primary placeholder-text-light-muted dark:placeholder-text-dark-muted"
              placeholder="e.g., change the background to a beach, add a plant in the corner..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
              <button onClick={() => handleQuickEdit('portrait')} disabled={isLoading} className="text-sm bg-slate-200/60 dark:bg-glass-bg-dark hover:bg-black/5 dark:hover:bg-white/10 border border-border-light dark:border-glass-border-dark text-text-light-primary dark:text-text-dark-primary font-bold py-2 px-4 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
                Make Portrait
              </button>
              <button onClick={() => handleQuickEdit('landscape')} disabled={isLoading} className="text-sm bg-slate-200/60 dark:bg-glass-bg-dark hover:bg-black/5 dark:hover:bg-white/10 border border-border-light dark:border-glass-border-dark text-text-light-primary dark:text-text-dark-primary font-bold py-2 px-4 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
                Make Landscape
              </button>
          </div>
           <div className="flex items-center gap-2 mt-2">
            <button
                onClick={onUndo}
                disabled={!canUndo || isLoading}
                className="py-3 px-4 bg-slate-200/60 dark:bg-glass-bg-dark hover:bg-black/5 dark:hover:bg-white/10 border border-border-light dark:border-glass-border-dark text-text-light-primary dark:text-text-dark-primary font-bold rounded-lg transition duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Undo last edit"
            >
                <UndoIcon className="w-5 h-5" />
            </button>
            <button
                onClick={onRedo}
                disabled={!canRedo || isLoading}
                className="py-3 px-4 bg-slate-200/60 dark:bg-glass-bg-dark hover:bg-black/5 dark:hover:bg-white/10 border border-border-light dark:border-glass-border-dark text-text-light-primary dark:text-text-dark-primary font-bold rounded-lg transition duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Redo last edit"
            >
                <RedoIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => onEdit(prompt)}
              disabled={isLoading || !prompt}
              className="flex-grow bg-accent hover:bg-accent-hover text-white font-bold py-3 px-4 rounded-xl transition duration-300 flex items-center justify-center gap-2 disabled:bg-accent/50 disabled:cursor-not-allowed shadow-lg hover:shadow-accent-glow"
            >
              {isLoading ? 'Refining...' : 'Refine Image'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};