import React from 'react';
import { Trophy, Frown, RotateCcw, X, Sparkles } from 'lucide-react';

export default function GameResultModal({
  gameStatus,
  secretWord,
  attemptsUsed,
  maxAttempts = 6,
  onRestart,
  onClose
}) {
  if (gameStatus === 'in_progress') return null;

  const isWin = gameStatus === 'won';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-pop">
      <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl text-center relative">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-lg"
          aria-label="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon */}
        <div className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
          {isWin ? (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-emerald-500/30">
              <Trophy className="w-8 h-8 animate-bounce" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-rose-500/30">
              <Frown className="w-8 h-8" />
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-1">
          {isWin ? 'Splendid! Puzzle Solved!' : 'Better Luck Next Time!'}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          {isWin
            ? `You solved the Wordle in ${attemptsUsed} out of ${maxAttempts} attempts!`
            : 'You used all 6 attempts. Here was the hidden target word:'}
        </p>

        {/* Revealed Secret Word */}
        {secretWord && (
          <div className="mb-6 p-4 bg-gray-50 dark:bg-neutral-800/60 border border-gray-200 dark:border-neutral-700 rounded-2xl">
            <span className="text-xs uppercase tracking-wider font-semibold text-gray-400 block mb-1">
              Target Word
            </span>
            <div className="flex justify-center gap-1.5 font-mono font-black text-2xl tracking-widest text-emerald-600 dark:text-emerald-400">
              {secretWord.split('').map((ch, i) => (
                <span
                  key={i}
                  className="w-10 h-11 flex items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2">
          <button
            onClick={onRestart}
            className="w-full py-3 px-4 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center space-x-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
          >
            Inspect Board & Insights
          </button>
        </div>
      </div>
    </div>
  );
}
