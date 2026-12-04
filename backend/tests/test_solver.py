import pytest
from nlp_solver import NLPSolver

@pytest.fixture
def solver():
    return NLPSolver()

def test_initial_candidates_count(solver):
    assert len(solver.target_words) > 2000

def test_candidate_filtering_single_guess(solver):
    # If target was 'CRANE' and we guessed 'SLATE'
    # 'S': absent, 'L': absent, 'A': correct (pos 2), 'T': absent, 'E': correct (pos 4)
    feedback = ["absent", "absent", "correct", "absent", "correct"]
    remaining = solver.filter_candidates(solver.target_words, "SLATE", feedback)

    # CRANE must be in remaining candidates
    assert "CRANE" in remaining
    # All candidates in remaining must have 'A' at pos 2 and 'E' at pos 4
    for word in remaining:
        assert word[2] == "A"
        assert word[4] == "E"
        # Must not contain S, L, T
        assert "S" not in word
        assert "L" not in word
        assert "T" not in word

def test_progressive_filtering_reaches_solution(solver):
    target = "CIGAR"
    # Turn 1: guess CRANE
    fb1 = solver.engine.evaluate_guess(target, "CRANE")
    cands1 = solver.filter_candidates(solver.target_words, "CRANE", fb1)
    assert target in cands1
    assert len(cands1) < len(solver.target_words)

    # Turn 2: guess CHOIR
    fb2 = solver.engine.evaluate_guess(target, "CHOIR")
    history = [("CRANE", fb1), ("CHOIR", fb2)]
    cands2 = solver.filter_by_history(history)
    assert target in cands2
    assert len(cands2) < len(cands1)

def test_contradictory_feedback_produces_zero_candidates(solver):
    # Feedback says pos 0 must be 'A', and also absent 'A'
    history = [
        ("APPLE", ["correct", "absent", "absent", "absent", "absent"]),
        ("ARISE", ["absent", "absent", "absent", "absent", "absent"])
    ]
    remaining = solver.filter_by_history(history)
    assert len(remaining) == 0

    suggestions = solver.suggest_next_words(history)
    assert suggestions["remaining_candidates_count"] == 0
    assert len(suggestions["top_suggestions"]) == 0
    assert "No candidates match" in suggestions["explanation"]

def test_entropy_computation(solver):
    # Entropy of identical candidate set of size 1 is 0.0 bits
    assert solver.compute_entropy_for_guess("CRANE", ["CRANE"]) == 0.0

    # Entropy of guess against multiple candidates is positive
    sample_cands = ["CRANE", "CIGAR", "CHAIR", "CLOCK", "CLOUD"]
    ent = solver.compute_entropy_for_guess("CRANE", sample_cands)
    assert ent > 0.0

def test_opening_suggestions_deterministic(solver):
    sug1 = solver.suggest_next_words([])
    sug2 = solver.suggest_next_words([])
    assert sug1["top_suggestions"][0]["word"] == sug2["top_suggestions"][0]["word"]
    assert len(sug1["top_suggestions"]) == 5

def test_constraint_extraction(solver):
    history = [
        ("CRANE", ["correct", "absent", "present", "absent", "absent"])
    ]
    known, present, absent = solver.extract_letter_constraints(history)
    # 'C' is pos 0 correct
    assert known[0] == "C"
    # 'A' is present
    assert "A" in present
    # 'R', 'N', 'E' are absent
    assert "R" in absent
    assert "N" in absent
    assert "E" in absent

def test_single_remaining_candidate_confidence(solver):
    history = [
        ("CRANE", ["correct", "correct", "correct", "correct", "absent"]),
        ("CRANK", ["correct", "correct", "correct", "correct", "absent"])
    ]
    # Remaining candidate could be CRAMP
    result = solver.suggest_next_words(history)
    if result["remaining_candidates_count"] == 1:
        top = result["top_suggestions"][0]
        assert top["score"] == 100.0
        assert top["is_candidate"] is True
        assert top["badge"] == "Definitive Solution"
