import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_endpoint():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "healthy"
    assert data["dictionary_size"] > 2000

def test_new_game_creation_hides_secret():
    resp = client.post("/api/new-game", json={"seed": 123})
    assert resp.status_code == 200
    data = resp.json()
    assert "game_id" in data
    assert "secret_word" not in data  # MUST NOT leak secret word
    assert data["max_attempts"] == 6

def test_guess_submission_and_secret_protection():
    # Create game with custom secret word 'CRANE'
    new_game_resp = client.post("/api/new-game", json={"custom_word": "CRANE"})
    assert new_game_resp.status_code == 200
    game_id = new_game_resp.json()["game_id"]

    # Submit an incorrect guess 'SLATE'
    guess_resp = client.post("/api/guess", json={"game_id": game_id, "guess": "SLATE"})
    assert guess_resp.status_code == 200
    data = guess_resp.json()

    assert data["is_win"] is False
    assert data["is_game_over"] is False
    # CRITICAL SECURITY REQUIREMENT: secret_word must be None while game is in progress
    assert data["secret_word"] is None

    # Feedback verification for SLATE against CRANE
    # S: absent, L: absent, A: correct (2), T: absent, E: correct (4)
    fb = data["feedback"]
    assert len(fb) == 5
    assert fb[0]["state"] == "absent"
    assert fb[2]["state"] == "correct"
    assert fb[4]["state"] == "correct"

    # Now guess the winning word 'CRANE'
    win_resp = client.post("/api/guess", json={"game_id": game_id, "guess": "CRANE"})
    assert win_resp.status_code == 200
    win_data = win_resp.json()
    assert win_data["is_win"] is True
    assert win_data["is_game_over"] is True
    # Now secret_word is revealed safely
    assert win_data["secret_word"] == "CRANE"

def test_invalid_guess_validation():
    new_game = client.post("/api/new-game").json()
    game_id = new_game["game_id"]

    # Short word
    resp = client.post("/api/guess", json={"game_id": game_id, "guess": "CAT"})
    assert resp.status_code == 422 or resp.status_code == 400

    # Non-alphabetic
    resp = client.post("/api/guess", json={"game_id": game_id, "guess": "12345"})
    assert resp.status_code == 400

    # Non-dictionary word
    resp = client.post("/api/guess", json={"game_id": game_id, "guess": "ZZZZZ"})
    assert resp.status_code == 400

def test_suggestions_endpoint():
    new_game = client.post("/api/new-game", json={"custom_word": "CIGAR"}).json()
    game_id = new_game["game_id"]

    # Turn 0 suggestions (no guesses yet)
    sug_turn0 = client.post("/api/suggestions", json={"game_id": game_id})
    assert sug_turn0.status_code == 200
    sug_data = sug_turn0.json()
    assert len(sug_data["top_suggestions"]) == 5
    assert sug_data["remaining_candidates_count"] > 2000

    # Make a guess
    client.post("/api/guess", json={"game_id": game_id, "guess": "CRANE"})

    # Turn 1 suggestions
    sug_turn1 = client.post("/api/suggestions", json={"game_id": game_id})
    assert sug_turn1.status_code == 200
    sug_data1 = sug_turn1.json()
    assert sug_data1["remaining_candidates_count"] < 2000
    assert len(sug_data1["top_suggestions"]) > 0
    assert "explanation" in sug_data1

def test_stats_endpoint():
    new_game = client.post("/api/new-game", json={"custom_word": "ROBOT"}).json()
    game_id = new_game["game_id"]

    client.post("/api/guess", json={"game_id": game_id, "guess": "SLATE"})
    client.post("/api/guess", json={"game_id": game_id, "guess": "ROUND"})

    stats_resp = client.get(f"/api/stats/{game_id}")
    assert stats_resp.status_code == 200
    stats = stats_resp.json()
    assert stats["game_id"] == game_id
    assert stats["attempts_used"] == 2
    assert len(stats["candidate_reduction"]) == 3  # Initial + 2 guesses
    assert len(stats["top_candidate_letters"]) > 0
