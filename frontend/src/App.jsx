import React, { useState } from 'react';
import Header from './components/Header';
import WordleGrid from './components/WordleGrid';
import Keyboard from './components/Keyboard';
import SuggestionPanel from './components/SuggestionPanel';
import NLPInsights from './components/NLPInsights';
import GameResultModal from './components/GameResultModal';
import InfoModal from './components/InfoModal';
import { useWordle } from './hooks/useWordle';
import { AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';

export default function App() {
  const {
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
  } = useWordle();

  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [showResultModal, setShowResultModal] = useState(true);
  const [isSuggestionsHidden, setIsSuggestionsHidden] = useState(() => {
    return localStorage.getItem('wordmind_hide_suggestions') === 'true';
  });

  const handleToggleHideSuggestions = (hidden) => {
    setIsSuggestionsHidden(hidden);
    localStorage.setItem('wordmind_hide_suggestions', hidden.toString());
  };

  // When game completes, reopen modal if closed
  React.useEffect(() => {
    if (gameStatus !== 'in_progress') {
      setShowResultModal(true);
    }
  }, [gameStatus]);

  const topEntropy = suggestions && suggestions.length > 0 ? suggestions[0].entropy : 5.88;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-neutral-950 text-gray-900 dark:text-gray-100 flex flex-col font-sans transition-colors duration-200">
      
      {/* Navigation Header */}
      <Header
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        onNewGame={startNewGame}
        onOpenInfo={() => setIsInfoOpen(true)}
        loading={loading}
        isSuggestionsHidden={isSuggestionsHidden}
        onToggleHideSuggestions={handleToggleHideSuggestions}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Alerts / Contextual Message Banner */}
        <div className="max-w-2xl mx-auto h-8 flex items-center justify-center">
          {errorMessage ? (
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold animate-shake shadow-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          ) : message ? (
            <div className="inline-flex items-center space-x-2 px-4 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{message}</span>
            </div>
          ) : null}
        </div>

        {/* Core Game & Suggestion Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Wordle Game Board & Keyboard */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-3xl p-4 sm:p-6 shadow-sm">
            
            {/* Active Turn Indicator */}
            <div className="w-full flex justify-between items-center text-xs font-semibold text-gray-400 mb-2 px-2">
              <span>Attempt {Math.min(currentAttempt + 1, MAX_ATTEMPTS)} of {MAX_ATTEMPTS}</span>
              <span className="capitalize font-mono">Status: {gameStatus.replace('_', ' ')}</span>
            </div>

            {/* Wordle 5x6 Board */}
            <WordleGrid
              guesses={guesses}
              currentInput={currentInput}
              currentAttempt={currentAttempt}
              maxAttempts={MAX_ATTEMPTS}
              wordLength={WORD_LENGTH}
              shakeRow={shakeRow}
              gameStatus={gameStatus}
            />

            {/* On-Screen Keyboard */}
            <div className="w-full mt-4">
              <Keyboard
                keyboardState={keyboardState}
                onKeyPress={handleKeyPress}
                disabled={gameStatus !== 'in_progress' || submitting}
              />
            </div>
          </div>

          {/* Right Column: AI Suggestion Panel */}
          <div className="lg:col-span-5 h-full">
            <SuggestionPanel
              suggestions={suggestions}
              remainingCandidates={remainingCandidates}
              knownPositions={knownPositions}
              presentLetters={presentLetters}
              absentLetters={absentLetters}
              nlpExplanation={nlpExplanation}
              loading={suggestionsLoading}
              onFillSuggestion={fillSuggestion}
              gameStatus={gameStatus}
              isSuggestionsHidden={isSuggestionsHidden}
              onToggleHideSuggestions={handleToggleHideSuggestions}
            />
          </div>

        </div>

        {/* NLP Analytics & Performance Dashboard Section */}
        <section className="pt-2">
          <NLPInsights
            totalWords={totalWords}
            remainingCandidates={remainingCandidates !== null ? remainingCandidates : totalWords}
            candidateReduction={candidateReduction}
            topLetters={topLetters}
            currentEntropy={topEntropy}
          />
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-neutral-800 py-4 text-center text-xs text-gray-400">
        <p>
          WordMind AI &bull; College Natural Language Processing (NLP) Project &bull; Built with React, Tailwind CSS, FastAPI, and Shannon Information Theory.
        </p>
      </footer>

      {/* Win/Loss Result Modal */}
      {showResultModal && (
        <GameResultModal
          gameStatus={gameStatus}
          secretWord={secretWord}
          attemptsUsed={guesses.length}
          maxAttempts={MAX_ATTEMPTS}
          onRestart={() => startNewGame()}
          onClose={() => setShowResultModal(false)}
        />
      )}

      {/* NLP Algorithm Info Modal */}
      <InfoModal
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
      />

    </div>
  );
}
