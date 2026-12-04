import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const MAX_ATTEMPTS = 6;
const WORD_LENGTH = 5;

export function useWordle() {
  const [gameId, setGameId] = useState(null);
  const [guesses, setGuesses] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [currentAttempt, setCurrentAttempt] = useState(0);
  const [gameStatus, setGameStatus] = useState('in_progress'); // 'in_progress', 'won', 'lost'
  const [secretWord, setSecretWord] = useState(null);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);
  const [shakeRow, setShakeRow] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Suggestions state
  const [suggestions, setSuggestions] = useState([]);
  const [remainingCandidates, setRemainingCandidates] = useState(null);
  const [knownPositions, setKnownPositions] = useState([null, null, null, null, null]);
  const [presentLetters, setPresentLetters] = useState([]);
  const [absentLetters, setAbsentLetters] = useState([]);
  const [nlpExplanation, setNlpExplanation] = useState('');
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);

  // Stats / Dashboard state
  const [totalWords, setTotalWords] = useState(2309);
  const [candidateReduction, setCandidateReduction] = useState([]);
  const [topLetters, setTopLetters] = useState([]);

  // Keyboard letter states: { 'A': 'correct' | 'present' | 'absent' }
  const [keyboardState, setKeyboardState] = useState({});

  // Theme
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('wordmind_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    localStorage.setItem('wordmind_theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = useCallback(() => {
    setIsDarkMode(prev => !prev);
  }, []);

  const triggerShake = useCallback(() => {
    setShakeRow(true);
    setTimeout(() => setShakeRow(false), 500);
  }, []);

  const updateKeyboardState = (feedbackList) => {
    setKeyboardState(prev => {
      const next = { ...prev };
      // Priority: correct > present > absent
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
    });
  };

  const fetchSuggestions = async (gId) => {
    setSuggestionsLoading(true);
    try {
      const data = await api.getSuggestions(gId);
      setSuggestions(data.top_suggestions || []);
      setRemainingCandidates(data.remaining_candidates_count);
      setKnownPositions(data.known_positions || [null, null, null, null, null]);
      setPresentLetters(data.present_letters || []);
      setAbsentLetters(data.absent_letters || []);
      setNlpExplanation(data.explanation || '');
    } catch (err) {
      console.error('Failed to load suggestions:', err);
    } finally {
      setSuggestionsLoading(false);
    }
  };

  const fetchStats = async (gId) => {
    try {
      const stats = await api.getGameStats(gId);
      setCandidateReduction(stats.candidate_reduction || []);
      setTopLetters(stats.top_candidate_letters || []);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const startNewGame = useCallback(async (seed = null, customWord = null) => {
    setLoading(true);
    setErrorMessage(null);
    setMessage('');
    setCurrentInput('');
    setGuesses([]);
    setCurrentAttempt(0);
    setGameStatus('in_progress');
    setSecretWord(null);
    setKeyboardState({});
    setCandidateReduction([]);
    setTopLetters([]);

    try {
      const gameData = await api.startNewGame(seed, customWord);
      setGameId(gameData.game_id);
      setTotalWords(gameData.total_words || 2309);
      setRemainingCandidates(gameData.total_words);
      setMessage(gameData.message);

      // Fetch initial suggestions (turn 0 openers)
      await fetchSuggestions(gameData.game_id);
      await fetchStats(gameData.game_id);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to initialize game. Please ensure backend is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize on mount
  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const submitCurrentGuess = async () => {
    if (submitting || gameStatus !== 'in_progress') return;

    if (currentInput.length !== WORD_LENGTH) {
      setErrorMessage(`Word must be exactly ${WORD_LENGTH} letters.`);
      triggerShake();
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await api.submitGuess(gameId, currentInput);
      
      const newGuessObj = {
        word: result.guess,
        feedback: result.feedback
      };

      setGuesses(prev => [...prev, newGuessObj]);
      setCurrentAttempt(prev => prev + 1);
      setCurrentInput('');
      updateKeyboardState(result.feedback);
      setMessage(result.message);
      setRemainingCandidates(result.remaining_candidates);

      if (result.is_game_over) {
        setGameStatus(result.status);
        if (result.secret_word) {
          setSecretWord(result.secret_word);
        }
      }

      const activeGameId = result.game_id || gameId;
      if (activeGameId !== gameId) {
        setGameId(activeGameId);
      }

      // Refresh suggestions and stats after guess
      await fetchSuggestions(activeGameId);
      await fetchStats(activeGameId);
    } catch (err) {
      setErrorMessage(err.message || 'Guess submission failed.');
      triggerShake();
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyPress = useCallback((key) => {
    if (gameStatus !== 'in_progress' || submitting) return;

    setErrorMessage(null);
    const upperKey = key.toUpperCase();

    if (upperKey === 'ENTER') {
      submitCurrentGuess();
    } else if (upperKey === 'BACKSPACE' || upperKey === 'DELETE') {
      setCurrentInput(prev => prev.slice(0, -1));
    } else if (/^[A-Z]$/.test(upperKey)) {
      if (currentInput.length < WORD_LENGTH) {
        setCurrentInput(prev => prev + upperKey);
      }
    }
  }, [gameStatus, submitting, currentInput, gameId]);

  // Physical keyboard listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is in an input field (e.g. custom word or search)
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleKeyPress('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKeyPress('BACKSPACE');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleKeyPress(e.key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyPress]);

  // Quick fill from suggestion panel
  const fillSuggestion = (word) => {
    if (gameStatus !== 'in_progress' || submitting) return;
    if (word && word.length === WORD_LENGTH) {
      setCurrentInput(word.toUpperCase());
    }
  };

  return {
    gameId,
    guesses,
    currentInput,
    currentAttempt,
    gameStatus,
    secretWord,
    message,
    errorMessage,
    shakeRow,
    loading,
    submitting,
    keyboardState,
    suggestions,
    remainingCandidates,
    knownPositions,
    presentLetters,
    absentLetters,
    nlpExplanation,
    suggestionsLoading,
    totalWords,
    candidateReduction,
    topLetters,
    isDarkMode,
    toggleTheme,
    handleKeyPress,
    fillSuggestion,
    startNewGame,
    MAX_ATTEMPTS,
    WORD_LENGTH
  };
}
