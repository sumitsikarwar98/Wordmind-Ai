import os
import random
import uuid
from collections import Counter
from typing import List, Dict, Optional, Tuple

class GameEngine:
    def __init__(self, data_dir: Optional[str] = None):
        if data_dir is None:
            data_dir = os.path.join(os.path.dirname(__file__), "data")
        self.data_dir = data_dir
        self.words_file = os.path.join(data_dir, "words.txt")
        self.targets_file = os.path.join(data_dir, "targets.txt")

        self.valid_guesses: set[str] = set()
        self.target_words: list[str] = []

        self._load_words()

    def _load_words(self):
        # Load targets (curated answers)
        if os.path.exists(self.targets_file):
            with open(self.targets_file, "r", encoding="utf-8") as f:
                self.target_words = [w.strip().upper() for w in f if len(w.strip()) == 5 and w.strip().isalpha()]

        # Load all valid guesses
        if os.path.exists(self.words_file):
            with open(self.words_file, "r", encoding="utf-8") as f:
                self.valid_guesses = set(w.strip().upper() for w in f if len(w.strip()) == 5 and w.strip().isalpha())

        # If targets file wasn't found or empty, fallback to valid_guesses
        if not self.target_words:
            self.target_words = sorted(list(self.valid_guesses))

        # Ensure all targets are considered valid guesses
        self.valid_guesses.update(self.target_words)

    @staticmethod
    def evaluate_guess(target: str, guess: str) -> List[str]:
        """
        Evaluates a 5-letter guess against a 5-letter target.
        Returns a list of 5 strings: 'correct' (green), 'present' (yellow), 'absent' (gray).
        Follows standard Wordle duplicate letter rules:
        - Exact matches (green) are prioritized.
        - Misplaced letters (yellow) are allocated up to the remaining occurrences in the target.
        - Excess occurrences are marked absent (gray).
        """
        target = target.upper()
        guess = guess.upper()
        if len(target) != 5 or len(guess) != 5:
            raise ValueError(f"Target and guess must both be 5 letters. Got '{target}' and '{guess}'.")

        feedback = ["absent"] * 5
        target_counts: Dict[str, int] = Counter()

        # Pass 1: Mark exact matches
        for i in range(5):
            if guess[i] == target[i]:
                feedback[i] = "correct"
            else:
                target_counts[target[i]] = target_counts.get(target[i], 0) + 1

        # Pass 2: Mark misplaced letters
        for i in range(5):
            if feedback[i] == "correct":
                continue
            char = guess[i]
            if target_counts.get(char, 0) > 0:
                feedback[i] = "present"
                target_counts[char] -= 1
            else:
                feedback[i] = "absent"

        return feedback

    def is_valid_guess(self, word: str) -> bool:
        if not word or len(word) != 5 or not word.isalpha():
            return False
        return word.upper() in self.valid_guesses

    def choose_target_word(self, seed: Optional[int] = None, custom_word: Optional[str] = None) -> str:
        if custom_word:
            cw = custom_word.strip().upper()
            if len(cw) == 5 and cw.isalpha():
                return cw
            raise ValueError(f"Custom word '{custom_word}' must be a 5-letter alphabetic word.")
        
        if seed is not None:
            rng = random.Random(seed)
            return rng.choice(self.target_words)
        
        return random.choice(self.target_words)


class WordleSession:
    def __init__(self, game_id: str, secret_word: str, max_attempts: int = 6):
        self.game_id = game_id
        self.secret_word = secret_word.upper()
        self.max_attempts = max_attempts
        self.guesses: List[str] = []
        self.feedback_history: List[List[str]] = []
        self.status: str = "in_progress"  # "in_progress", "won", "lost"
        self.candidate_counts: List[int] = []

    def submit_guess(self, guess: str, engine: GameEngine) -> Tuple[List[str], bool, str]:
        """
        Submits guess, evaluates feedback, updates session state.
        Returns: (feedback_list, is_valid, error_message)
        """
        guess = guess.strip().upper()
        if self.status != "in_progress":
            return [], False, f"Game is already over (status: {self.status})."

        if len(guess) != 5 or not guess.isalpha():
            return [], False, "Guess must be exactly 5 letters."

        if not engine.is_valid_guess(guess):
            return [], False, f"'{guess}' is not in the recognized word list."

        feedback = engine.evaluate_guess(self.secret_word, guess)
        self.guesses.append(guess)
        self.feedback_history.append(feedback)

        if guess == self.secret_word:
            self.status = "won"
        elif len(self.guesses) >= self.max_attempts:
            self.status = "lost"

        return feedback, True, ""


class GameManager:
    def __init__(self, engine: Optional[GameEngine] = None):
        self.engine = engine or GameEngine()
        self.sessions: Dict[str, WordleSession] = {}

    def create_game(self, seed: Optional[int] = None, custom_word: Optional[str] = None) -> WordleSession:
        game_id = str(uuid.uuid4())
        secret_word = self.engine.choose_target_word(seed=seed, custom_word=custom_word)
        session = WordleSession(game_id=game_id, secret_word=secret_word)
        self.sessions[game_id] = session
        return session

    def get_game(self, game_id: str) -> Optional[WordleSession]:
        return self.sessions.get(game_id)
