import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Brain,
  AlertTriangle,
  ArrowRight,
  Zap,
  Target,
  Filter,
  Eye,
  EyeOff,
  Lock
} from 'lucide-react';

export default function SuggestionPanel({
  suggestions = [],
  remainingCandidates = 0,
  knownPositions = [null, null, null, null, null],
  presentLetters = [],
  absentLetters = [],
  nlpExplanation = '',
  loading = false,
  onFillSuggestion,
  gameStatus = 'in_progress',
  isSuggestionsHidden,
  onToggleHideSuggestions
}) {
  // Local state fallback if not controlled by parent
  const [internalHidden, setInternalHidden] = useState(() => {
    return localStorage.getItem('wordmind_hide_suggestions') === 'true';
  });

  const hidden = isSuggestionsHidden !== undefined ? isSuggestionsHidden : internalHidden;

  const toggleHide = () => {
    const next = !hidden;
    setInternalHidden(next);
    localStorage.setItem('wordmind_hide_suggestions', next.toString());
    if (onToggleHideSuggestions) {
      onToggleHideSuggestions(next);
    }
  };

  return (
    <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl shadow-sm p-4 sm:p-5 flex flex-col h-full transition-colors duration-200">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-neutral-800">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              NLP Suggestion Engine
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Entropy & Information-Theoretic Ranking
            </p>
          </div>
        </div>

        {/* Action Controls & Candidate Counter */}
        <div className="flex items-center space-x-2.5">
          {/* Hide/Show Toggle Button */}
          <button
            onClick={toggleHide}
            title={hidden ? "Reveal Suggestions" : "Hide Suggestions"}
            className={`flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all ${
              hidden
                ? "bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-100"
                : "bg-gray-100 dark:bg-neutral-800 border-gray-200 dark:border-neutral-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
            }`}
          >
            {hidden ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Show</span>
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Hide</span>
              </>
            )}
          </button>

          {/* Candidate Counter Badge */}
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">
              Left
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
              {remainingCandidates !== null ? remainingCandidates.toLocaleString() : '...'}
            </span>
          </div>
        </div>
      </div>

      {/* Clues Summary Strip */}
      <div className="my-3 p-3 bg-gray-50 dark:bg-neutral-800/60 rounded-xl space-y-2 border border-gray-100 dark:border-neutral-800">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-gray-600 dark:text-gray-400 flex items-center gap-1">
            <Target className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            Known Positions:
          </span>
          <div className="flex gap-1 font-mono font-bold text-xs">
            {knownPositions.map((pos, i) => (
              <span
                key={i}
                className={`w-5 h-5 flex items-center justify-center rounded ${
                  pos
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-200 dark:bg-neutral-700 text-gray-400 dark:text-neutral-500'
                }`}
              >
                {pos || '_'}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-200/60 dark:border-neutral-700/60">
          <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
            <span>Present:</span>
            <span className="font-mono font-semibold text-gray-800 dark:text-gray-200">
              {presentLetters.length > 0 ? presentLetters.join(', ') : 'None'}
            </span>
          </div>
          <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
            <span className="w-2 h-2 rounded-full bg-neutral-400 inline-block"></span>
            <span>Excluded:</span>
            <span className="font-mono text-gray-600 dark:text-gray-400 max-w-[120px] truncate" title={absentLetters.join(', ')}>
              {absentLetters.length > 0 ? absentLetters.join(', ') : 'None'}
            </span>
          </div>
        </div>
      </div>

      {/* When Hidden: Friendly Masked Card */}
      {hidden ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-gray-50/50 dark:bg-neutral-800/30 rounded-2xl border border-dashed border-gray-300 dark:border-neutral-700 my-2 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-xs">
            <EyeOff className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">
              AI Suggestions Are Hidden
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-xs leading-relaxed">
              Suggestions are currently paused so you can test your own vocabulary and intuition without spoilers.
            </p>
          </div>
          <button
            onClick={toggleHide}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all"
          >
            <Eye className="w-4 h-4" />
            <span>Reveal Next Word Suggestions</span>
          </button>
        </div>
      ) : (
        <>
          {/* Overall Synthesis explanation */}
          {nlpExplanation && (
            <div className="mb-3 px-3 py-2 bg-emerald-500/10 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
              {nlpExplanation}
            </div>
          )}

          {/* Zero Candidates Alert */}
          {remainingCandidates === 0 && (
            <div className="p-4 my-auto bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-amber-800 dark:text-amber-300 text-xs flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm mb-1">Zero Candidates Match Feedback</h4>
                <p className="leading-relaxed">
                  No English word in the dictionary satisfies all feedback constraints. This usually happens if letters were marked inconsistently. You can restart with a new game.
                </p>
              </div>
            </div>
          )}

          {/* Suggestions List */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center text-gray-400 dark:text-neutral-500 space-y-2">
                <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-medium">Computing Shannon entropy partitions...</p>
              </div>
            ) : (
              suggestions.map((item, index) => {
                const isTop = index === 0;
                return (
                  <div
                    key={item.word}
                    className={`p-3 rounded-xl border transition-all duration-200 relative group ${
                      isTop
                        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 shadow-xs'
                        : 'border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/80 hover:border-gray-300 dark:hover:border-neutral-700'
                    }`}
                  >
                    {/* Word + Badges */}
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-extrabold text-lg text-gray-900 dark:text-white tracking-widest">
                          {item.word}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isTop
                              ? 'bg-emerald-600 text-white'
                              : item.is_candidate
                              ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                              : 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                          }`}
                        >
                          {item.badge}
                        </span>
                      </div>

                      {/* Fill button */}
                      {gameStatus === 'in_progress' && (
                        <button
                          onClick={() => onFillSuggestion(item.word)}
                          title={`Insert ${item.word} into grid`}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-bold rounded-lg bg-gray-100 dark:bg-neutral-800 hover:bg-emerald-600 hover:text-white text-gray-700 dark:text-gray-300 transition-colors shadow-xs"
                        >
                          <span>Fill</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {/* Metrics: Entropy & Score */}
                    <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400 mb-2 font-mono">
                      <div className="flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-amber-500" />
                        <span>Entropy: <strong className="text-gray-900 dark:text-white">{item.entropy} bits</strong></span>
                      </div>
                      <div>
                        <span>Score: <strong className="text-gray-900 dark:text-white">{item.score}</strong></span>
                      </div>
                      <div>
                        <span>Freq: <strong className="text-gray-900 dark:text-white">{Math.round(item.frequency_score * 100)}%</strong></span>
                      </div>
                    </div>

                    {/* Educational Rationale */}
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed font-normal">
                      {item.rationale}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer hint */}
          <div className="pt-3 mt-2 border-t border-gray-100 dark:border-neutral-800 text-[11px] text-gray-400 flex items-center justify-between">
            <span>Click <strong>Fill</strong> to load word directly into grid</span>
            <span className="font-mono">Top 5 of {remainingCandidates || 0}</span>
          </div>
        </>
      )}

    </div>
  );
}
