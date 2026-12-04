import os
from typing import List, Optional
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from fastapi.staticfiles import StaticFiles

from models import (
    NewGameRequest,
    NewGameResponse,
    GuessRequest,
    GuessResponse,
    LetterFeedback,
    SuggestionsRequest,
    SuggestionsResponse,
    StatsResponse,
    CandidateReductionStep,
    LetterFrequencyItem,
)
from game_engine import GameEngine, GameManager
from nlp_solver import NLPSolver

app = FastAPI(
    title="WordMind AI - NLP Wordle Solver API",
    description="Intelligent Wordle game engine and Shannon-entropy next word recommendation backend.",
    version="1.0.0"
)

# Enable CORS for local Vite frontend development (ports 5173, 3000, etc.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize engines
DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
game_engine = GameEngine(data_dir=DATA_DIR)
game_manager = GameManager(engine=game_engine)
nlp_solver = NLPSolver(data_dir=DATA_DIR)

@app.get("/api/health", summary="Health Check")
def health_check():
    return {
        "status": "healthy",
        "service": "WordMind AI API",
        "version": "1.0.0",
        "dictionary_size": len(nlp_solver.valid_guesses),
        "target_words_count": len(nlp_solver.target_words)
    }

@app.post("/api/new-game", response_model=NewGameResponse, summary="Start a New Game")
def new_game(request: Optional[NewGameRequest] = None):
    req = request or NewGameRequest()
    try:
        session = game_manager.create_game(seed=req.seed, custom_word=req.custom_word)
        # Initial candidate count is total number of targets
        session.candidate_counts = [len(nlp_solver.target_words)]
        return NewGameResponse(
            game_id=session.game_id,
            max_attempts=session.max_attempts,
            word_length=5,
            total_words=len(nlp_solver.target_words),
            message="New game created successfully. Make your first guess!"
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@app.post("/api/guess", response_model=GuessResponse, summary="Submit a Guess")
def submit_guess(request: GuessRequest):
    session = game_manager.get_game(request.game_id)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Game session '{request.game_id}' not found."
        )

    clean_guess = request.guess.strip().upper()
    if len(clean_guess) != 5 or not clean_guess.isalpha():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Guess must be exactly 5 alphabetic letters."
        )

    if session.status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Game has already ended with status '{session.status}'."
        )

    if not game_engine.is_valid_guess(clean_guess):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"'{clean_guess}' is not a recognized 5-letter English word."
        )

    feedback_raw, is_valid, err_msg = session.submit_guess(clean_guess, game_engine)
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=err_msg)

    # Convert raw feedback to LetterFeedback list
    feedback_objects = [
        LetterFeedback(letter=clean_guess[i], state=feedback_raw[i])
        for i in range(5)
    ]

    # Reconstruct history to filter candidates
    history_tuples = list(zip(session.guesses, session.feedback_history))
    remaining_candidates = nlp_solver.filter_by_history(history_tuples)
    rem_count = len(remaining_candidates)
    session.candidate_counts.append(rem_count)

    is_win = (session.status == "won")
    is_game_over = (session.status in ("won", "lost"))

    # Security: Only reveal secret_word if game is actually over!
    secret_reveal = session.secret_word if is_game_over else None

    # Contextual message
    if is_win:
        msg = f"Incredible! You solved it in {len(session.guesses)} / {session.max_attempts} attempts!"
    elif session.status == "lost":
        msg = f"Game over! The correct word was {session.secret_word}."
    else:
        msg = f"Guess accepted. {rem_count} possible word candidates remain."

    return GuessResponse(
        game_id=session.game_id,
        guess=clean_guess,
        attempt_number=len(session.guesses),
        max_attempts=session.max_attempts,
        status=session.status,
        feedback=feedback_objects,
        remaining_candidates=rem_count,
        is_win=is_win,
        is_game_over=is_game_over,
        secret_word=secret_reveal,
        message=msg
    )

@app.post("/api/suggestions", response_model=SuggestionsResponse, summary="Get Top Next Word Suggestions")
def get_suggestions(request: SuggestionsRequest):
    """
    Computes top 5 next word suggestions using Shannon entropy, letter frequency,
    and candidate likelihood. Does NOT peek at the secret word.
    """
    history_tuples = []

    # If game_id is provided, use recorded server-side history for security & integrity
    if request.game_id:
        session = game_manager.get_game(request.game_id)
        if not session:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Game session '{request.game_id}' not found."
            )
        history_tuples = list(zip(session.guesses, session.feedback_history))
    elif request.guesses:
        # Standalone solver mode
        for item in request.guesses:
            fb_list = [f.state for f in item.feedback]
            history_tuples.append((item.guess.upper(), fb_list))

    result = nlp_solver.suggest_next_words(history_tuples, top_k=5)
    result["game_id"] = request.game_id

    return SuggestionsResponse(**result)

@app.get("/api/stats/{game_id}", response_model=StatsResponse, summary="Get Game Stats & Candidate Reduction")
def get_game_stats(game_id: str):
    session = game_manager.get_game(game_id)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Game session '{game_id}' not found."
        )

    history_tuples = list(zip(session.guesses, session.feedback_history))
    remaining_candidates = nlp_solver.filter_by_history(history_tuples)
    top_letters = nlp_solver.compute_candidate_letter_frequencies(remaining_candidates)

    # Candidate reduction steps
    reduction_steps = [
        CandidateReductionStep(
            attempt=0,
            guess="START",
            candidates_after=session.candidate_counts[0] if session.candidate_counts else len(nlp_solver.target_words),
            entropy_achieved=0.0
        )
    ]

    for idx, (g, fb) in enumerate(history_tuples):
        cand_count = session.candidate_counts[idx + 1] if (idx + 1) < len(session.candidate_counts) else len(remaining_candidates)
        reduction_steps.append(
            CandidateReductionStep(
                attempt=idx + 1,
                guess=g,
                candidates_after=cand_count,
                entropy_achieved=None
            )
        )

    top_letter_items = [
        LetterFrequencyItem(
            letter=item["letter"],
            count=item["count"],
            percentage=item["percentage"]
        )
        for item in top_letters
    ]

    return StatsResponse(
        game_id=session.game_id,
        status=session.status,
        attempts_used=len(session.guesses),
        max_attempts=session.max_attempts,
        total_dictionary_size=len(nlp_solver.target_words),
        remaining_candidates_count=len(remaining_candidates),
        candidate_reduction=reduction_steps,
        top_candidate_letters=top_letter_items,
        is_game_over=session.status in ("won", "lost")
    )

# Mount frontend production build
FRONTEND_DIST = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend", "dist")
if os.path.exists(FRONTEND_DIST):
    app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="static")

