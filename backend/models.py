from typing import List, Optional, Dict, Any, Literal
from pydantic import BaseModel, Field

FeedbackState = Literal["correct", "present", "absent"]
GameStatus = Literal["in_progress", "won", "lost"]

class LetterFeedback(BaseModel):
    letter: str = Field(..., max_length=1, description="Single uppercase letter")
    state: FeedbackState = Field(..., description="correct (green), present (yellow), absent (gray)")

class GuessHistoryItem(BaseModel):
    guess: str
    feedback: List[LetterFeedback]

class NewGameRequest(BaseModel):
    seed: Optional[int] = None
    custom_word: Optional[str] = None

class NewGameResponse(BaseModel):
    game_id: str
    max_attempts: int = 6
    word_length: int = 5
    total_words: int
    message: str

class GuessRequest(BaseModel):
    game_id: str
    guess: str = Field(..., min_length=5, max_length=5)

class GuessResponse(BaseModel):
    game_id: str
    guess: str
    attempt_number: int
    max_attempts: int = 6
    status: GameStatus
    feedback: List[LetterFeedback]
    remaining_candidates: int
    is_win: bool
    is_game_over: bool
    secret_word: Optional[str] = None
    message: str

class SuggestionItem(BaseModel):
    word: str
    score: float
    entropy: float
    is_candidate: bool
    frequency_score: float
    coverage_score: float
    badge: str
    rationale: str

class SuggestionsRequest(BaseModel):
    game_id: Optional[str] = None
    guesses: Optional[List[GuessHistoryItem]] = None

class SuggestionsResponse(BaseModel):
    game_id: Optional[str] = None
    remaining_candidates_count: int
    known_positions: List[Optional[str]]
    present_letters: List[str]
    absent_letters: List[str]
    top_suggestions: List[SuggestionItem]
    explanation: str

class CandidateReductionStep(BaseModel):
    attempt: int
    guess: str
    candidates_after: int
    entropy_achieved: Optional[float] = None

class LetterFrequencyItem(BaseModel):
    letter: str
    count: int
    percentage: float

class StatsResponse(BaseModel):
    game_id: str
    status: GameStatus
    attempts_used: int
    max_attempts: int = 6
    total_dictionary_size: int
    remaining_candidates_count: int
    candidate_reduction: List[CandidateReductionStep]
    top_candidate_letters: List[LetterFrequencyItem]
    is_game_over: bool
