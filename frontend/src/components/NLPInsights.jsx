import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { BarChart3, TrendingDown, BookOpen, Layers, Zap } from 'lucide-react';

export default function NLPInsights({
  totalWords = 2309,
  remainingCandidates = 2309,
  candidateReduction = [],
  topLetters = [],
  currentEntropy = 0
}) {
  // Reduction percentage
  const reductionPercent = totalWords > 0
    ? Math.max(0, ((totalWords - remainingCandidates) / totalWords) * 100).toFixed(1)
    : 0;

  // Chart data formatting
  const chartData = candidateReduction.length > 0
    ? candidateReduction.map((item) => ({
        name: item.attempt === 0 ? 'Start' : `T${item.attempt}: ${item.guess}`,
        candidates: item.candidates_after,
        guess: item.guess
      }))
    : [{ name: 'Start', candidates: totalWords, guess: 'INITIAL' }];

  return (
    <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl shadow-sm p-4 sm:p-6 transition-colors duration-200">
      
      {/* Title */}
      <div className="flex items-center space-x-2 mb-6">
        <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            NLP Insights & Performance Analytics
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Real-time candidate elimination and probabilistic distribution
          </p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        
        {/* Total Dictionary */}
        <div className="p-3.5 bg-gray-50 dark:bg-neutral-800/60 border border-gray-100 dark:border-neutral-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>Dictionary Size</span>
            <Layers className="w-4 h-4 text-gray-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white font-mono">
            {totalWords.toLocaleString()}
          </div>
          <span className="text-[11px] text-gray-400">Official solution pool</span>
        </div>

        {/* Remaining Candidates */}
        <div className="p-3.5 bg-gray-50 dark:bg-neutral-800/60 border border-gray-100 dark:border-neutral-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>Viable Candidates</span>
            <TrendingDown className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {remainingCandidates.toLocaleString()}
          </div>
          <span className="text-[11px] text-gray-400">Consistent with feedback</span>
        </div>

        {/* Reduction % */}
        <div className="p-3.5 bg-gray-50 dark:bg-neutral-800/60 border border-gray-100 dark:border-neutral-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>Candidate Reduction</span>
            <span className="text-xs font-bold text-emerald-500">{reductionPercent}%</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white font-mono">
            {reductionPercent}%
          </div>
          <div className="w-full bg-gray-200 dark:bg-neutral-700 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${reductionPercent}%` }}
            />
          </div>
        </div>

        {/* Current Entropy */}
        <div className="p-3.5 bg-gray-50 dark:bg-neutral-800/60 border border-gray-100 dark:border-neutral-800 rounded-xl">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>Top Guess Entropy</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">
            {currentEntropy > 0 ? `${currentEntropy} bits` : '5.88 bits'}
          </div>
          <span className="text-[11px] text-gray-400">Max theoretical: 7.92 bits</span>
        </div>
      </div>

      {/* Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        
        {/* Candidate Reduction Chart */}
        <div className="bg-gray-50/50 dark:bg-neutral-800/40 border border-gray-100 dark:border-neutral-800 rounded-xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-3 flex items-center justify-between">
            <span>Candidate Elimination Curve</span>
            <span className="text-[10px] text-gray-400">Turn-by-turn</span>
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="candidateGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-gray-900 text-white text-xs rounded-lg px-2.5 py-1.5 shadow-lg border border-neutral-700">
                          <p className="font-bold">{data.name}</p>
                          <p className="text-emerald-400">{data.candidates.toLocaleString()} candidates left</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="candidates"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#candidateGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Most Frequent Candidate Letters */}
        <div className="bg-gray-50/50 dark:bg-neutral-800/40 border border-gray-100 dark:border-neutral-800 rounded-xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-3 flex items-center justify-between">
            <span>Remaining Candidate Letter Frequency</span>
            <span className="text-[10px] text-gray-400">% of surviving words</span>
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {topLetters.length > 0 ? (
              topLetters.slice(0, 7).map((item) => (
                <div key={item.letter} className="flex items-center space-x-2 text-xs">
                  <span className="w-5 font-mono font-bold text-gray-800 dark:text-gray-200">
                    {item.letter}
                  </span>
                  <div className="flex-1 bg-gray-200 dark:bg-neutral-700 h-3 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 dark:bg-emerald-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(item.percentage, 100)}%` }}
                    />
                  </div>
                  <span className="w-12 text-right font-mono text-gray-500 dark:text-gray-400 text-[11px]">
                    {item.percentage}%
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 py-6 text-center">
                Submit a guess to view dynamic letter frequency shifts.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* NLP Concepts Explainer */}
      <div className="border-t border-gray-100 dark:border-neutral-800 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          How NLP & Information Theory Solve Wordle
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
          <div className="p-3 bg-gray-50 dark:bg-neutral-800/40 rounded-xl border border-gray-100 dark:border-neutral-800">
            <h4 className="font-bold text-gray-900 dark:text-white mb-1">1. Shannon Entropy (H)</h4>
            <p>
              Measures expected information gain: \(H(g) = -\sum P(p) \log_2 P(p)\). Evaluates how uniformly a guess splits candidate words across all 243 possible color patterns.
            </p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-neutral-800/40 rounded-xl border border-gray-100 dark:border-neutral-800">
            <h4 className="font-bold text-gray-900 dark:text-white mb-1">2. Letter Frequencies</h4>
            <p>
              Analyzes character n-grams across remaining viable words to target high-frequency vowels and consonants, maximizing green and yellow hit probability.
            </p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-neutral-800/40 rounded-xl border border-gray-100 dark:border-neutral-800">
            <h4 className="font-bold text-gray-900 dark:text-white mb-1">3. Candidate Filtering</h4>
            <p>
              Exact duplicate-aware constraint propagation guarantees that only candidates matching green positions, yellow occurrences, and gray limits survive.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
