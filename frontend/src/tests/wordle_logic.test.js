import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

describe('Wordle Frontend Logic & State Transitions', () => {

  test('Keyboard state hierarchy: correct overrides present and absent', () => {
    const keyboardState = {};
    
    const updateKeyboardState = (prev, feedbackList) => {
      const next = { ...prev };
      feedbackList.forEach(({ letter, state }) => {
        const current = next[letter];
        if (state === 'correct') {
          next[letter] = 'correct';
        } else if (state === 'present' && current !== 'correct') {
          next[letter] = 'present';
        } else if (state === 'absent' && !current) {
          next[letter] = 'absent';
        }
      });
      return next;
    };

    // First guess: E is present
    let state = updateKeyboardState(keyboardState, [{ letter: 'E', state: 'present' }]);
    assert.equal(state['E'], 'present');

    // Second guess: E is marked absent elsewhere in the word, should remain present
    state = updateKeyboardState(state, [{ letter: 'E', state: 'absent' }]);
    assert.equal(state['E'], 'present');

    // Third guess: E is confirmed in correct position -> should become correct
    state = updateKeyboardState(state, [{ letter: 'E', state: 'correct' }]);
    assert.equal(state['E'], 'correct');

    // Subsequent guess: should not downgrade correct to present or absent
    state = updateKeyboardState(state, [{ letter: 'E', state: 'present' }]);
    assert.equal(state['E'], 'correct');
  });

  test('Input formatting and length constraint', () => {
    const formatInput = (raw) => {
      const sanitized = raw.replace(/[^a-zA-Z]/g, '').toUpperCase();
      return sanitized.slice(0, 5);
    };

    assert.equal(formatInput('crane'), 'CRANE');
    assert.equal(formatInput('c1r2a3n4e5'), 'CRANE');
    assert.equal(formatInput('toolongword'), 'TOOLO');
    assert.equal(formatInput('ok'), 'OK');
  });

  test('Reduction percentage calculation', () => {
    const calcReduction = (total, remaining) => {
      if (total <= 0) return 0;
      return Math.max(0, ((total - remaining) / total) * 100).toFixed(1);
    };

    assert.equal(calcReduction(2309, 2309), '0.0');
    assert.equal(calcReduction(2309, 100), '95.7');
    assert.equal(calcReduction(2309, 1), '100.0');
    assert.equal(calcReduction(2309, 0), '100.0');
  });

});
