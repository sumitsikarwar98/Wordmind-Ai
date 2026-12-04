import React, { useState } from 'react';
import { Sparkles, Sun, Moon, RotateCcw, HelpCircle, Wrench, Eye, EyeOff } from 'lucide-react';

export default function Header({
  isDarkMode,
  toggleTheme,
  onNewGame,
  onOpenInfo,
  loading,
  isSuggestionsHidden,
  onToggleHideSuggestions
}) {
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customWordInput, setCustomWordInput] = useState('');
  const [seedInput, setSeedInput] = useState('');

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const seed = seedInput ? parseInt(seedInput, 10) : null;
    const word = customWordInput ? customWordInput.trim().toUpperCase() : null;
    onNewGame(seed, word);
    setShowCustomModal(false);
    setCustomWordInput('');
    setSeedInput('');
  };

  return (
    <header className="border-b border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 flex items-center justify-between">
        
        {/* Brand / Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-md shadow-emerald-500/20 text-white font-extrabold text-xl tracking-wider">
            W
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-gray-900 dark:text-white">
                WordMind <span className="text-emerald-600 dark:text-emerald-400">AI</span>
              </h1>
              <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                NLP v1.0
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              An NLP-Powered Wordle Solver & Information-Theoretic Engine
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {/* Info Modal Button */}
          <button
            onClick={onOpenInfo}
            title="NLP Solver Theory & Algorithms"
            className="p-2 text-gray-600 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
            aria-label="Info & Algorithm Guide"
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          {/* Dev / Custom Word Mode */}
          <button
            onClick={() => setShowCustomModal(true)}
            title="Custom Word / Test Seed (Demo Mode)"
            className="p-2 text-gray-600 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
            aria-label="Custom Game Settings"
          >
            <Wrench className="w-5 h-5" />
          </button>

          {/* AI Suggestions Toggle Button */}
          <button
            onClick={() => onToggleHideSuggestions && onToggleHideSuggestions(!isSuggestionsHidden)}
            title={isSuggestionsHidden ? "Show AI Suggestions" : "Hide AI Suggestions"}
            className={`flex items-center space-x-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
              isSuggestionsHidden
                ? "bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-100"
                : "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100"
            }`}
            aria-label="Toggle AI Suggestions Visibility"
          >
            {isSuggestionsHidden ? (
              <>
                <EyeOff className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="hidden sm:inline">Suggestions Hidden</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden sm:inline">AI Hints Active</span>
              </>
            )}
          </button>

          {/* Light/Dark Theme Toggle */}
          <button
            onClick={toggleTheme}
            title={`Switch to ${isDarkMode ? 'Light' : 'Dark'} Mode`}
            className="p-2 text-gray-600 dark:text-gray-300 hover:text-amber-500 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
            aria-label="Toggle Theme"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Restart / New Game */}
          <button
            onClick={() => onNewGame()}
            disabled={loading}
            className="flex items-center space-x-1 px-3 py-1.5 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all disabled:opacity-50"
          >
            <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">New Game</span>
          </button>
        </div>
      </div>

      {/* Custom Word / Demo Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
              Presentation Demo Controls
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Inject a deterministic seed or a custom 5-letter target word to demonstrate the solver live during college project reviews.
            </p>
            <form onSubmit={handleCustomSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Custom Target Word (Optional)
                </label>
                <input
                  type="text"
                  maxLength={5}
                  value={customWordInput}
                  onChange={(e) => setCustomWordInput(e.target.value.toUpperCase())}
                  placeholder="e.g. ROBOT, CRANE"
                  className="w-full px-3 py-2 text-sm font-mono tracking-wider border rounded-lg uppercase bg-gray-50 dark:bg-neutral-800 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Random Seed (Optional)
                </label>
                <input
                  type="number"
                  value={seedInput}
                  onChange={(e) => setSeedInput(e.target.value)}
                  placeholder="e.g. 42"
                  className="w-full px-3 py-2 text-sm font-mono border rounded-lg bg-gray-50 dark:bg-neutral-800 border-gray-300 dark:border-neutral-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  Start Custom Game
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
