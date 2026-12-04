import React from 'react';
import { X, Brain, CheckCircle2, AlertCircle, BarChart2, Lightbulb } from 'lucide-react';

export default function InfoModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-pop">
      <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-3xl max-w-2xl w-full shadow-2xl p-6 sm:p-8 my-8 relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              WordMind AI: NLP Architecture
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Information Theory, Entropy Maximization, and Duplicate-Aware Filtering
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="space-y-6 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          
          {/* Section 1 */}
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2">
              <BarChart2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              1. Shannon Entropy & Information Gain
            </h3>
            <p className="mb-2">
              In Claude Shannon's Information Theory, <strong>entropy</strong> measures the expected uncertainty reduction. When you submit a guess word \(g\), Wordle returns one of \(3^5 = 243\) feedback color patterns \(p\).
            </p>
            <div className="p-3 bg-gray-50 dark:bg-neutral-800 rounded-xl font-mono text-xs text-center text-emerald-700 dark:text-emerald-400 my-2">
              H(g) = - &sum; [ P(p) &times; log<sub>2</sub>(P(p)) ]
            </div>
            <p>
              A word with high entropy (e.g. <strong>ROATE</strong> with 5.88 bits) partitions the candidate pool into many small, balanced sub-clusters, guaranteeing massive candidate elimination regardless of what color pattern is returned!
            </p>
          </div>

          {/* Section 2 */}
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              2. Sound Duplicate Letter Constraint Propagation
            </h3>
            <p className="mb-2">
              Wordle duplicate letter feedback can be tricky: if the hidden word is <strong>ROBOT</strong> (two O's) and you guess <strong>FLOOD</strong>, the second O is green and the first O is yellow. If you guess <strong>SPEED</strong> against <strong>STARE</strong> (one E), only the first E is yellow; the second is gray!
            </p>
            <p>
              WordMind AI models candidate validity mathematically: a candidate \(W\) is retained if and only if:
            </p>
            <div className="p-2.5 bg-gray-50 dark:bg-neutral-800 rounded-xl font-mono text-xs text-center text-gray-800 dark:text-gray-200 my-2">
              evaluate_feedback(target = W, guess = G) == actual_feedback
            </div>
            <p>
              This theorem guarantees 100% sound handling of duplicate letter counts, positional bounds, and excluded characters without heuristic errors.
            </p>
          </div>

          {/* Section 3 */}
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              3. Exploratory Guesses vs. Solution Candidates
            </h3>
            <p className="mb-2">
              A common misconception is that the best guess is always a word that could be the secret answer. In reality:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Exploratory Guesses</strong>: High-information words (sometimes not surviving candidates) chosen specifically to test 5 distinct, unconfirmed high-frequency letters, rapidly isolating the answer.
              </li>
              <li>
                <strong>Candidate Solutions</strong>: Surviving target words that carry a direct chance (\(1/N\)) of winning immediately.
              </li>
            </ul>
            <p className="mt-2">
              Our multi-criteria ranking automatically shifts from <em>entropy exploration</em> on turns 1-2 to <em>candidate exploitation</em> as the candidate pool shrinks to under 10 words.
            </p>
          </div>

          {/* Section 4 */}
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              4. Server-Side Security & Integrity
            </h3>
            <p>
              The hidden answer never leaves the server during an active game session. The suggestion endpoint computes recommendations purely from the public feedback history and dictionary constraints—guaranteeing authentic, fair NLP recommendations.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-gray-100 dark:border-neutral-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            Got It
          </button>
        </div>

      </div>
    </div>
  );
}
