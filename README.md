# WordMind AI: NLP-Powered Wordle Solver & Next Word Suggestion Engine

> An interactive Wordle puzzle game and intelligent word suggestion system built with React, Vite, Tailwind CSS, FastAPI, and Shannon Information Theory.

---

## 1. Project Overview & Objectives

**WordMind AI** is a full-stack Natural Language Processing (NLP) web application designed to model, analyze, and optimally solve the popular word-guessing game Wordle. After every guess, the backend suggestion engine evaluates the revealed green, yellow, and gray letter feedback, filters the dictionary of valid candidates, and computes mathematical information gain (Shannon Entropy) across all possible partition patterns to recommend the optimal next words.

### Key Features
- **Interactive Wordle Gameplay**: Standard 6-row by 5-column grid with smooth tile-flip animations, physical and on-screen keyboard support, shake animations on invalid inputs, and victory/defeat modals.
- **Sound Duplicate-Letter Feedback**: Fully implements authentic duplicate-letter feedback rules (e.g., handles occurrences correctly when target has fewer letters than guess).
- **Shannon Entropy Engine**: Simulates all $3^5 = 243$ possible feedback patterns for candidate words to calculate expected information gain in bits.
- **Exploratory vs. Candidate Trade-Offs**: Intelligently distinguishes between high-entropy exploratory guesses that prune the search space and candidate words that carry direct win probability.
- **Dynamic NLP Insights Dashboard**: Real-time candidate elimination curves rendered with Recharts, top surviving letter frequencies, and statistical summaries.
- **Server-Side Security**: The secret answer is maintained strictly on the server and is never transmitted to the client before game completion.
- **Demo & Presentation Mode**: Allows testing with custom target words or deterministic seeds for live college evaluations.

---

## 2. NLP & Mathematical Concepts Used

### A. Shannon Entropy & Information Gain
In Claude Shannon's Information Theory (1948), the entropy $H(X)$ of a discrete random variable measures its expected uncertainty:

$$H(g) = -\sum_{p \in \mathcal{P}} P(p) \log_2 P(p) = \sum_{p \in \mathcal{P}} \frac{|C_p|}{|C|} \log_2 \left(\frac{|C|}{|C_p|}\right)$$

Where:
- $C$ is the set of currently surviving candidate words ($|C| = N$).
- $\mathcal{P}$ is the set of all $3^5 = 243$ possible color feedback patterns (each position can be Green, Yellow, or Gray).
- $C_p \subseteq C$ is the subset of candidate words that would produce pattern $p$ if word $g$ is guessed.
- $P(p) = \frac{|C_p|}{|C|}$ is the empirical probability of observing pattern $p$.

**Interpretation**: A word with high entropy (e.g., `ROATE` with $\approx 5.88$ bits or `RAISE` with $\approx 5.87$ bits) divides the candidate set into many small, uniform clusters. When feedback is revealed, the remaining candidate set shrinks to the smallest possible average size.

### B. Sound Duplicate-Letter Feedback & Filtering
Wordle duplicate letter feedback can easily cause logical inconsistencies if not evaluated rigorously:
- **Green (Correct)**: Correct letter in the exact slot.
- **Yellow (Present)**: Letter exists in the target word, but in a different slot. If the target has fewer occurrences than the guess, earlier non-green occurrences receive yellow up to the target's frequency count.
- **Gray (Absent)**: Letter does not occur in target word, OR all occurrences in the target have already been accounted for by green or yellow positions.

**Sound Filtering Invariant**: A candidate word $W$ is consistent with game history if and only if:
$$\text{evaluate\_feedback}(\text{target} = W, \text{guess} = G) == \text{actual\_feedback}$$
This guarantees mathematical completeness without fragile rule heuristics.

### C. Multi-Objective Suggestion Scoring
Words are ranked using a composite scoring function:
$$\text{Score}(g) = w_1 \cdot \frac{H(g)}{H_{max}} + w_2 \cdot \mathbb{I}(g \in C) \cdot \left(0.4 + \frac{0.6}{|C|}\right) + w_3 \cdot F_{norm}(g) + w_4 \cdot \text{Coverage}(g)$$

1. **Information Gain**: Rewards words that partition candidates effectively.
2. **Candidate Bonus**: When remaining candidates $|C|$ drops to small numbers ($\le 5$), the direct probability of winning immediately ($1 / |C|$) increases dramatically.
3. **Word Frequency ($F_{norm}$)**: Log-normalized Zipf frequency prioritizing common English vocabulary.
4. **Letter Coverage**: Prioritizes words containing untested, high-frequency consonants and vowels.

---

## 3. System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       WordMind AI UI                        │
│            React + Vite + Tailwind CSS + Recharts           │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP REST (JSON)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                      FastAPI Backend                        │
│               (CORS, Pydantic Schema Validation)            │
├──────────────────────────────┬──────────────────────────────┤
│       Game Engine            │          NLP Solver          │
│ - Session Manager (UUID)     │ - Exact Candidate Filtering  │
│ - Exact Feedback Evaluator   │ - Shannon Entropy Simulator  │
│ - Win/Loss Validation        │ - Letter Frequency Analyzer  │
│ - Secret Isolation Security  │ - Multi-Factor Ranking Engine│
└──────────────────────────────┴──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 Local Data & Dictionaries                   │
│ - words.txt: ~14,855 recognized 5-letter English words      │
│ - targets.txt: ~2,309 curated Wordle solution answers       │
│ - word_frequencies.json: Corpus unigram frequency scores    │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Project Directory Structure

```
wordmind-ai/
├── backend/
│   ├── data/
│   │   ├── words.txt                 # Complete 5-letter vocabulary
│   │   ├── targets.txt               # Curated common solution words
│   │   └── word_frequencies.json     # Word frequency dataset
│   ├── tests/
│   │   ├── test_game_engine.py       # Feedback rules & duplicate edge cases
│   │   ├── test_solver.py            # Candidate filtering & entropy tests
│   │   └── test_api.py               # API endpoints & secret protection
│   ├── game_engine.py                # Wordle session & feedback logic
│   ├── nlp_solver.py                 # Shannon entropy & suggestion engine
│   ├── models.py                     # Pydantic models
│   ├── main.py                       # FastAPI application
│   └── requirements.txt              # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx            # Brand, theme toggle, demo modal
│   │   │   ├── WordleGrid.jsx        # 5x6 animated letter grid
│   │   │   ├── Keyboard.jsx          # Interactive QWERTY keyboard
│   │   │   ├── SuggestionPanel.jsx   # Top 5 suggestions with rationales
│   │   │   ├── NLPInsights.jsx       # Recharts candidate reduction & stats
│   │   │   ├── GameResultModal.jsx   # Victory / defeat celebration modal
│   │   │   └── InfoModal.jsx         # Mathematical & NLP theory explainer
│   │   ├── hooks/
│   │   │   └── useWordle.js          # Main game state hook
│   │   ├── services/
│   │   │   └── api.js                # Fetch API client
│   │   ├── tests/
│   │   │   └── wordle_logic.test.js  # Frontend unit tests
│   │   ├── App.jsx                   # Main layout container
│   │   ├── main.jsx                  # React entry point
│   │   └── index.css                 # Tailwind directives & keyframe delays
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── README.md
├── .gitignore
└── .env.example
```

---

## 5. Installation & Setup Instructions

### Prerequisites
- Python 3.10+ installed
- Node.js 18+ and npm installed

---

### Backend Setup

#### On Windows (PowerShell):
```powershell
# 1. Navigate to the backend directory
cd backend

# 2. (Optional) Create and activate a virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# 3. Install dependencies
pip install -r requirements.txt

# 4. Start the FastAPI server
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

#### On macOS / Linux:
```bash
# 1. Navigate to the backend directory
cd backend

# 2. (Optional) Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Start the FastAPI server
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
Backend API will be running at `http://localhost:8000`. Swagger API docs available at `http://localhost:8000/docs`.

---

### Frontend Setup

#### On Windows (PowerShell) / macOS / Linux:
```bash
# 1. Open a new terminal and navigate to frontend directory
cd frontend

# 2. Install npm packages
npm install

# 3. Start Vite development server
npm run dev
```
Frontend will be accessible at `http://localhost:5173`.

---

## 6. Running Automated Tests

### Backend Tests (Pytest)
```bash
cd backend
python -m pytest -v
```
**Test Coverage Includes**:
- Exact matches and full misses.
- Duplicate letter edge cases (`ROBOT` vs `FLOOD`, `STARE` vs `SPEED`, `APPLE` vs `PUPPY`).
- 4-letter, 6-letter, and non-dictionary guess rejections.
- Candidate reduction across successive turns.
- Detection of contradictory clues producing 0 candidates.
- Entropy non-negativity and boundary conditions.
- Strict isolation of secret word prior to game over.

### Frontend Tests
```bash
cd frontend
npm test
```
Tests keyboard letter state hierarchy (`correct` > `present` > `absent`), input sanitization, and candidate reduction percentage mathematics.

---

## 7. API Endpoints Specification

### 1. `GET /api/health`
Checks server status and loaded dictionary size.
- **Response**:
```json
{
  "status": "healthy",
  "service": "WordMind AI API",
  "version": "1.0.0",
  "dictionary_size": 14855,
  "target_words_count": 2309
}
```

### 2. `POST /api/new-game`
Creates a new game session.
- **Request Body (Optional)**:
```json
{
  "seed": 42,
  "custom_word": "CRANE"
}
```
- **Response**:
```json
{
  "game_id": "7f09d846-324b-4a8b-a3d8-9418652d80d2",
  "max_attempts": 6,
  "word_length": 5,
  "total_words": 2309,
  "message": "New game created successfully. Make your first guess!"
}
```

### 3. `POST /api/guess`
Submits a guess word. Validates input and evaluates feedback.
- **Request Body**:
```json
{
  "game_id": "7f09d846-324b-4a8b-a3d8-9418652d80d2",
  "guess": "SLATE"
}
```
- **Response**:
```json
{
  "game_id": "7f09d846-324b-4a8b-a3d8-9418652d80d2",
  "guess": "SLATE",
  "attempt_number": 1,
  "max_attempts": 6,
  "status": "in_progress",
  "feedback": [
    { "letter": "S", "state": "absent" },
    { "letter": "L", "state": "absent" },
    { "letter": "A", "state": "correct" },
    { "letter": "T", "state": "absent" },
    { "letter": "E", "state": "correct" }
  ],
  "remaining_candidates": 48,
  "is_win": false,
  "is_game_over": false,
  "secret_word": null,
  "message": "Guess accepted. 48 possible word candidates remain."
}
```

### 4. `POST /api/suggestions`
Returns the top five recommended next words based on feedback history.
- **Request Body**:
```json
{
  "game_id": "7f09d846-324b-4a8b-a3d8-9418652d80d2"
}
```
- **Response**:
```json
{
  "game_id": "7f09d846-324b-4a8b-a3d8-9418652d80d2",
  "remaining_candidates_count": 48,
  "known_positions": [null, null, "A", null, "E"],
  "present_letters": ["A", "E"],
  "absent_letters": ["L", "S", "T"],
  "top_suggestions": [
    {
      "word": "CRANE",
      "score": 86.4,
      "entropy": 4.12,
      "is_candidate": true,
      "frequency_score": 0.92,
      "coverage_score": 0.6,
      "badge": "Top Recommendation",
      "rationale": "Dual-purpose word: valid remaining candidate and provides 4.12 bits of entropy, testing remaining candidate letter patterns."
    }
  ],
  "explanation": "Filtered down to 48 possible candidates. Top recommendation 'CRANE' is a valid solution candidate with strong partitioning power (4.12 bits of expected information gain)."
}
```

### 5. `GET /api/stats/{game_id}`
Returns candidate reduction history and top letter distributions.
- **Response**:
```json
{
  "game_id": "7f09d846-324b-4a8b-a3d8-9418652d80d2",
  "status": "in_progress",
  "attempts_used": 1,
  "max_attempts": 6,
  "total_dictionary_size": 2309,
  "remaining_candidates_count": 48,
  "candidate_reduction": [
    { "attempt": 0, "guess": "START", "candidates_after": 2309, "entropy_achieved": 0.0 },
    { "attempt": 1, "guess": "SLATE", "candidates_after": 48, "entropy_achieved": null }
  ],
  "top_candidate_letters": [
    { "letter": "R", "count": 26, "percentage": 54.2 },
    { "letter": "C", "count": 18, "percentage": 37.5 }
  ],
  "is_game_over": false
}
```

---

## 8. College Presentation Demonstration Guide

When presenting this project to professors, examiners, or classmates, follow this structured demo script:

### Step 1: Explain the Core Problem
- Mention that standard Wordle has $2,309$ possible answers and $14,855$ allowed guesses.
- Human players guess based on intuition or static letter frequencies ($E, A, R, T$), but intuition cannot compute the exact partition distribution across $243$ feedback patterns.

### Step 2: Live Turn 0 Demo (The Opener)
- Show the empty Wordle board. Point to the right-side **NLP Suggestion Engine**.
- Highlight the mathematically optimal openers: `ROATE` ($5.88$ bits) and `RAISE` ($5.87$ bits).
- Click the **Fill** button next to `ROATE` or `RAISE` to automatically populate the grid, then press **Enter**.

### Step 3: Candidate Reduction in Action
- Point to the **NLP Insights** area:
  - Observe how candidate count immediately drops from $2,309$ down to between $10$ and $80$ words (a $>96\%$ reduction in a single guess!).
  - View the **Candidate Elimination Curve** chart dynamically updated via Recharts.
  - Review the **Surviving Letter Distribution** bar chart showing which letters remain most common.

### Step 4: Demonstrating Duplicate Letter Edge Cases
- Open the Presentation Demo Controls via the wrench icon in the header.
- Inject custom target word `ROBOT`.
- Guess `FLOOD`.
- Show how position 3 is Green (`O` matches `O`), position 2 is Yellow (`O` exists in `ROBOT`), and other letters are Gray. Explain the dual-pass algorithm preventing false duplicate yellows.

### Step 5: Victory State & Secret Protection
- Follow the top suggestion until the puzzle is solved (typically in 3 to 4 guesses).
- Verify in browser DevTools Network tab that the secret word was never returned until the victory state occurred.

---

## 9. Dictionary & Dataset Attribution

1. **Wordle Target List**: The canonical 2,309 five-letter English words selected by Josh Wardle for the original game. Publicly curated and distributed by Grant Sanderson (3Blue1Brown) under the MIT License.
2. **Extended Vocabulary**: 14,855 five-letter English words from Tab Atkins Jr. (`tabatkins/wordle-list`), MIT License.
3. **English Benchmark Dictionary**: Donald Knuth's Stanford GraphBase (SGB) 5,757 five-letter English words.

---

## 10. Limitations & Future Roadmap

- **Lookahead Depth**: Current entropy calculation evaluates 1-ply lookahead ($d=1$). Future versions can integrate 2-ply minimax tree search ($d=2$) for guaranteed worst-case bounds.
- **Hard Mode Support**: An optional setting enforcing that all previously revealed green and yellow letters must be present in subsequent guesses.
- **Human vs. AI Head-to-Head Mode**: A split-screen challenge where a user plays against the AI solver in real time.
