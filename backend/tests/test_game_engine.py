import pytest
from game_engine import GameEngine, GameManager, WordleSession

@pytest.fixture
def engine():
    return GameEngine()

def test_evaluate_guess_all_correct(engine):
    feedback = engine.evaluate_guess("APPLE", "APPLE")
    assert feedback == ["correct", "correct", "correct", "correct", "correct"]

def test_evaluate_guess_all_absent(engine):
    feedback = engine.evaluate_guess("APPLE", "DIRTY")
    assert feedback == ["absent", "absent", "absent", "absent", "absent"]

def test_duplicate_letter_target_has_one_guess_has_two(engine):
    # Target 'STARE' has one 'E' at index 4
    # Guess 'SPEED' has 'S' (pos 0), 'P' (pos 1), 'E' (pos 2), 'E' (pos 3), 'D' (pos 4)
    # Pos 0: S == S -> correct
    # Pos 2: E in STARE -> present (1 available, decremented to 0)
    # Pos 3: E in STARE -> absent (0 remaining)
    feedback = engine.evaluate_guess("STARE", "SPEED")
    assert feedback == ["correct", "absent", "present", "absent", "absent"]

def test_duplicate_letter_target_has_two_guess_has_one(engine):
    # Target 'GEESE' (3 E's), Guess 'CRANE' (1 E at pos 4)
    # Pos 4 is E == E -> correct
    feedback = engine.evaluate_guess("GEESE", "CRANE")
    assert feedback[4] == "correct"
    assert feedback.count("correct") == 1
    assert feedback.count("present") == 0

def test_duplicate_letter_priority_correct_over_present(engine):
    # Target 'ROBOT' has two O's (pos 1, pos 3)
    # Guess 'FLOOD' has O at pos 2 and pos 3
    # Pos 3: O == O -> correct
    # Pos 2: O is present in ROBOT (1 remaining) -> present
    feedback = engine.evaluate_guess("ROBOT", "FLOOD")
    assert feedback == ["absent", "absent", "present", "correct", "absent"]

def test_duplicate_letter_three_in_guess_two_in_target(engine):
    # Target 'APPLE' (two P's at pos 1, 2)
    # Guess 'PUPPY' (three P's at pos 0, 2, 3)
    # Pos 2: P == P -> correct (target P count becomes 1)
    # Pos 0: P in target -> present (target P count becomes 0)
    # Pos 3: P in target -> absent (target P count is 0)
    feedback = engine.evaluate_guess("APPLE", "PUPPY")
    assert feedback == ["present", "absent", "correct", "absent", "absent"]

def test_invalid_guess_length(engine):
    with pytest.raises(ValueError):
        engine.evaluate_guess("APPLE", "FOUR")

def test_session_guess_validation(engine):
    session = WordleSession("test-123", "CRANE", max_attempts=6)
    
    # 4-letter guess
    fb, ok, msg = session.submit_guess("TEST", engine)
    assert not ok
    assert "5 letters" in msg

    # Non-dictionary word
    fb, ok, msg = session.submit_guess("ZZZZZ", engine)
    assert not ok
    assert "not in the recognized word list" in msg

def test_game_win_condition(engine):
    session = WordleSession("test-win", "CRANE", max_attempts=6)
    fb, ok, msg = session.submit_guess("SLATE", engine)
    assert ok
    assert session.status == "in_progress"
    
    fb, ok, msg = session.submit_guess("CRANE", engine)
    assert ok
    assert session.status == "won"
    assert fb == ["correct"] * 5

    # Cannot guess after winning
    fb, ok, msg = session.submit_guess("STARE", engine)
    assert not ok
    assert "already over" in msg

def test_game_loss_condition(engine):
    session = WordleSession("test-loss", "CRANE", max_attempts=6)
    # Submit 6 wrong valid guesses
    wrong_words = ["SLATE", "STARE", "SPINE", "SPORE", "SHARE", "SHINE"]
    for w in wrong_words:
        session.submit_guess(w, engine)

    assert session.status == "lost"
    assert len(session.guesses) == 6

    # Cannot guess after losing
    fb, ok, msg = session.submit_guess("SMART", engine)
    assert not ok
    assert "already over" in msg

def test_deterministic_seed_generation(engine):
    mgr = GameManager(engine)
    g1 = mgr.create_game(seed=42)
    g2 = mgr.create_game(seed=42)
    assert g1.secret_word == g2.secret_word

def test_custom_word_injection(engine):
    mgr = GameManager(engine)
    g = mgr.create_game(custom_word="TIGER")
    assert g.secret_word == "TIGER"
