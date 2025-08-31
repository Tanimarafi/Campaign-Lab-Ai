import React, { useState, useCallback, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { AspectRatioSelector } from './components/AspectRatioSelector';
import { ResultDisplay } from './components/ResultDisplay';
import { EditPanel } from './components/EditPanel';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { SparklesIcon } from './components/icons/SparklesIcon';
import * as geminiService from './services/geminiService';
import type { ImageFile, AspectRatio, UploadStatus } from './types';

type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [productImage, setProductImage] = useState<ImageFile | null>(null);
  const [styleImage, setStyleImage] = useState<ImageFile | null>(null);
  const [productImageStatus, setProductImageStatus] = useState<UploadStatus>('idle');
  const [styleImageStatus, setStyleImageStatus] = useState<UploadStatus>('idle');

  const [prompt, setPrompt] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [keepStyleStrong, setKeepStyleStrong] = useState<boolean>(false);
  const [cleanImage, setCleanImage] = useState<boolean>(false);


  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const [editHistory, setEditHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [editPrompt, setEditPrompt] = useState<string>('');
  
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    setTheme(initialTheme);
    if (initialTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    setTheme(prevTheme => {
        const newTheme = prevTheme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', newTheme);
        if (newTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        return newTheme;
    });
  };

  const currentImage = editHistory[historyIndex] || null;
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < editHistory.length - 1;


  const handleProductImageUpload = useCallback(async (file: File | null) => {
    setEditHistory([]);
    setHistoryIndex(-1);
    setError(null);
    if (!file) {
      setProductImage(null);
      setProductImageStatus('idle');
      return;
    }
    setProductImageStatus('loading');
    try {
      const imageFile = await geminiService.fileToBase64(file);
      setProductImage(imageFile);
      setProductImageStatus('valid');
    } catch (err) {
      console.error(err);
      setProductImage(null);
      setProductImageStatus('invalid');
      setError('Failed to process image. Please try again.');
    }
  }, []);

  const handleStyleImageUpload = useCallback(async (file: File | null) => {
    if (!file) {
      setStyleImage(null);
      setStyleImageStatus('idle');
      return;
    }
    setStyleImageStatus('loading');
    try {
      const imageFile = await geminiService.fileToBase64(file);
      setStyleImage(imageFile);
      setStyleImageStatus('valid');
    } catch (err) {
      console.error(err);
      setStyleImage(null);
      setStyleImageStatus('invalid');
      setError('Failed to process style image.');
    }
  }, []);

  const handleGenerate = async () => {
    if (!productImage) {
      setError('Please upload a product image first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setEditHistory([]);
    setHistoryIndex(-1);
    setLoadingMessage('Warming up the AI...');

    try {
      const result = await geminiService.generateDisplayImage(productImage, styleImage, prompt, aspectRatio, keepStyleStrong, cleanImage, setLoadingMessage);
      setEditHistory([result]);
      setHistoryIndex(0);
    } catch (err) {
      console.error(err);
      setError('Failed to generate image. The model may be unavailable or the request was rejected. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleEdit = async (promptToUse: string) => {
    if (!currentImage || !promptToUse) return;

    setIsLoading(true);
    setError(null);
    setLoadingMessage('Refining your image...');
    
    try {
        const imageFile = geminiService.dataUrlToImageFile(currentImage);
        const result = await geminiService.editImage(imageFile, promptToUse);
        
        const newHistory = editHistory.slice(0, historyIndex + 1);
        newHistory.push(result);
        setEditHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
        setEditPrompt('');
    } catch (err) {
        console.error(err);
        setError('Failed to edit image. Please try again.');
    } finally {
        setIsLoading(false);
    }
  };

  const handleUndo = () => {
    if (canUndo) {
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleRedo = () => {
    if (canRedo) {
      setHistoryIndex(historyIndex + 1);
    }
  };


  return (
    <div className="min-h-screen">
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto bg-panel-light dark:bg-glass-bg-dark backdrop-blur-2xl border border-border-light dark:border-glass-border-dark rounded-3xl p-6 sm:p-8 lg:p-10 shadow-2xl relative">

          <ThemeSwitcher theme={theme} onToggle={toggleTheme} />

          <header className="text-center mb-10">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-text-light-primary dark:text-text-dark-primary tracking-tight">
              Campaign Lab <span className="text-accent">AI</span>
            </h1>
            <p className="text-text-light-muted dark:text-text-dark-muted mt-2 max-w-2xl mx-auto">
              Create Professional Campaign Imagery with the Power of Gemini
            </p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            
            <div className="flex flex-col gap-8">
              <section>
                  <h2 className="text-2xl font-bold mb-4">1. Upload Your Images</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <ImageUploader id="product-image" label="Product Image (Required)" onImageUpload={handleProductImageUpload} status={productImageStatus} />
                      <ImageUploader id="style-image" label="Style Reference (Optional)" onImageUpload={handleStyleImageUpload} status={styleImageStatus} />
                  </div>
              </section>
              <section>
                <h2 className="text-2xl font-bold mb-4">2. Customize Your Scene</h2>
                <div className="space-y-6">
                  <AspectRatioSelector selected={aspectRatio} onSelect={setAspectRatio} />
                  <div>
                    <label htmlFor="prompt" className="block text-sm font-medium text-text-light-muted dark:text-text-dark-muted mb-2">
                      Creative Prompt
                    </label>
                    <textarea
                      id="prompt"
                      rows={4}
                      className="w-full bg-slate-100 dark:bg-glass-bg-dark border border-border-light dark:border-glass-border-dark rounded-lg p-3 focus:ring-accent focus:border-accent transition text-text-light-primary dark:text-text-dark-primary placeholder-text-light-muted dark:placeholder-text-dark-muted"
                      placeholder="e.g., on a marble surface with soft lighting, worn by a mannequin in a vibrant city street..."
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                    />
                  </div>
                  <div className="space-y-3">
                      <label className={`flex items-center gap-3 transition-opacity ${!styleImage ? 'opacity-50 cursor-not-allowed' : ''}`}>
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-border-light dark:border-glass-border-dark bg-slate-100 dark:bg-glass-bg-dark text-accent focus:ring-accent disabled:opacity-50"
                          checked={keepStyleStrong}
                          onChange={(e) => setKeepStyleStrong(e.target.checked)}
                          disabled={!styleImage}
                        />
                        <span className="text-sm font-medium text-text-light-primary dark:text-text-dark-primary">Strongly match style reference</span>
                      </label>
                      <label className={`flex items-center gap-3 transition-opacity ${!styleImage ? 'opacity-50 cursor-not-allowed' : ''}`}>
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-border-light dark:border-glass-border-dark bg-slate-100 dark:bg-glass-bg-dark text-accent focus:ring-accent disabled:opacity-50"
                          checked={cleanImage}
                          onChange={(e) => setCleanImage(e.target.checked)}
                          disabled={!styleImage}
                        />
                        <span className="text-sm font-medium text-text-light-primary dark:text-text-dark-primary">Remove watermarks/text from style</span>
                      </label>
                  </div>
                </div>
              </section>
              <button
                onClick={handleGenerate}
                disabled={isLoading || !productImage}
                className="w-full bg-accent hover:bg-accent-hover text-white font-bold py-4 px-4 rounded-xl transition duration-300 flex items-center justify-center gap-2 disabled:bg-accent/50 disabled:cursor-not-allowed text-lg shadow-lg hover:shadow-accent-glow"
              >
                <SparklesIcon />
                {isLoading ? loadingMessage : 'Generate Image'}
              </button>
            </div>
            
            <div className="flex flex-col">
              <ResultDisplay image={currentImage} isLoading={isLoading && historyIndex < 0} loadingMessage={loadingMessage} error={error} />
            </div>
          </div>
        </div>
        {currentImage && (
            <div className="max-w-7xl mx-auto mt-8">
                 <EditPanel
                    editingImage={currentImage}
                    prompt={editPrompt}
                    setPrompt={setEditPrompt}
                    onEdit={handleEdit}
                    isLoading={isLoading && historyIndex >= 0}
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                    canUndo={canUndo}
                    canRedo={canRedo}
                />
            </div>
        )}
      </main>
    </div>
  );
};

export default App;