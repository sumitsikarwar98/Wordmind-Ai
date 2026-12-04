import React from 'react';

export default function WordleGrid({
  guesses = [],
  currentInput = '',
  currentAttempt = 0,
  maxAttempts = 6,
  wordLength = 5,
  shakeRow = false,
  gameStatus = 'in_progress'
}) {
  const rows = [];

  for (let r = 0; r < maxAttempts; r++) {
    if (r < guesses.length) {
      // Completed guess row
      const guessObj = guesses[r];
      const tiles = [];
      for (let c = 0; c < wordLength; c++) {
        const item = guessObj.feedback ? guessObj.feedback[c] : { letter: guessObj.word[c], state: 'absent' };
        const letter = item.letter;
        const state = item.state;

        let stateClasses = 'bg-neutral-500 text-white border-neutral-500 dark:bg-neutral-700 dark:border-neutral-700';
        if (state === 'correct') {
          stateClasses = 'bg-emerald-600 text-white border-emerald-600';
        } else if (state === 'present') {
          stateClasses = 'bg-amber-500 text-white border-amber-500';
        }

        tiles.push(
          <div
            key={c}
            className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center font-black text-xl sm:text-2xl uppercase rounded-lg border-2 shadow-sm transition-transform duration-300 ${stateClasses} ${
              r === guesses.length - 1 ? `animate-flip flip-delay-${c}` : ''
            }`}
          >
            {letter}
          </div>
        );
      }
      rows.push(
        <div key={r} className="flex justify-center gap-1.5 sm:gap-2">
          {tiles}
        </div>
      );
    } else if (r === currentAttempt && gameStatus === 'in_progress') {
      // Currently active typing row
      const tiles = [];
      for (let c = 0; c < wordLength; c++) {
        const letter = currentInput[c] || '';
        const hasLetter = !!letter;

        tiles.push(
          <div
            key={c}
            className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center font-black text-xl sm:text-2xl uppercase rounded-lg border-2 transition-all duration-150 ${
              hasLetter
                ? 'border-gray-800 dark:border-neutral-200 text-gray-900 dark:text-white animate-pop scale-100 bg-white dark:bg-neutral-900 shadow-sm'
                : 'border-gray-300 dark:border-neutral-700 bg-white/50 dark:bg-neutral-900/40 text-gray-900 dark:text-white'
            }`}
          >
            {letter}
          </div>
        );
      }
      rows.push(
        <div
          key={r}
          className={`flex justify-center gap-1.5 sm:gap-2 ${shakeRow ? 'animate-shake' : ''}`}
        >
          {tiles}
        </div>
      );
    } else {
      // Future empty rows
      const tiles = [];
      for (let c = 0; c < wordLength; c++) {
        tiles.push(
          <div
            key={c}
            className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center font-black text-xl sm:text-2xl uppercase rounded-lg border-2 border-gray-200 dark:border-neutral-800/80 bg-gray-50/50 dark:bg-neutral-900/20"
          />
        );
      }
      rows.push(
        <div key={r} className="flex justify-center gap-1.5 sm:gap-2">
          {tiles}
        </div>
      );
    }
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-1.5 sm:space-y-2 py-4 select-none">
      {rows}
    </div>
  );
}
