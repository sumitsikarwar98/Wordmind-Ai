import React from 'react';
import { Delete } from 'lucide-react';

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE']
];

export default function Keyboard({
  keyboardState = {},
  onKeyPress,
  disabled = false
}) {
  const getKeyStyle = (key) => {
    const state = keyboardState[key];
    if (state === 'correct') {
      return 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600';
    }
    if (state === 'present') {
      return 'bg-amber-500 hover:bg-amber-600 text-white border-amber-500';
    }
    if (state === 'absent') {
      return 'bg-neutral-400 dark:bg-neutral-800 text-neutral-100 dark:text-neutral-500 border-transparent opacity-60';
    }
    return 'bg-gray-200 dark:bg-neutral-700 text-gray-800 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-neutral-600 border-transparent';
  };

  return (
    <div className="w-full max-w-lg mx-auto p-1 sm:p-2 select-none">
      <div className="flex flex-col space-y-1.5 sm:space-y-2">
        {KEYBOARD_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="flex justify-center items-center gap-1 sm:gap-1.5">
            {row.map((key) => {
              const isActionKey = key === 'ENTER' || key === 'BACKSPACE';
              const keyStyle = getKeyStyle(key);

              return (
                <button
                  key={key}
                  disabled={disabled}
                  onClick={() => onKeyPress(key)}
                  className={`h-11 sm:h-13 font-bold text-xs sm:text-sm rounded-md transition-all active:scale-95 flex items-center justify-center border shadow-xs ${
                    isActionKey ? 'px-2.5 sm:px-3.5 text-xs sm:text-xs tracking-wider' : 'flex-1 max-w-[42px]'
                  } ${keyStyle} disabled:opacity-50 disabled:pointer-events-none`}
                  aria-label={key === 'BACKSPACE' ? 'Backspace' : key}
                >
                  {key === 'BACKSPACE' ? (
                    <Delete className="w-4 h-4 sm:w-5 sm:h-5" />
                  ) : (
                    key
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
