const API_BASE_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.PROD ? '' : 'http://localhost:8000');

async function handleResponse(response) {
  if (!response.ok) {
    let errorDetail = 'Network request failed';
    try {
      const errJson = await response.json();
      errorDetail = errJson.detail || errJson.message || JSON.stringify(errJson);
    } catch {
      errorDetail = await response.text();
    }
    throw new Error(errorDetail || `HTTP error ${response.status}`);
  }
  return response.json();
}

export const api = {
  async healthCheck() {
    const res = await fetch(`${API_BASE_URL}/api/health`);
    return handleResponse(res);
  },

  async startNewGame(seed = null, customWord = null) {
    const payload = {};
    if (seed !== null && seed !== undefined) payload.seed = seed;
    if (customWord) payload.custom_word = customWord;

    const res = await fetch(`${API_BASE_URL}/api/new-game`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse(res);
  },

  async submitGuess(gameId, guess) {
    const res = await fetch(`${API_BASE_URL}/api/guess`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game_id: gameId, guess: guess.trim().toUpperCase() })
    });
    return handleResponse(res);
  },

  async getSuggestions(gameId = null, guesses = null) {
    const payload = {};
    if (gameId) payload.game_id = gameId;
    if (guesses) payload.guesses = guesses;

    const res = await fetch(`${API_BASE_URL}/api/suggestions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse(res);
  },

  async getGameStats(gameId) {
    const res = await fetch(`${API_BASE_URL}/api/stats/${encodeURIComponent(gameId)}`);
    return handleResponse(res);
  }
};
