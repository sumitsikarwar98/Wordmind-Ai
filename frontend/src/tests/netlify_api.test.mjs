import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../../../netlify/functions/api.mjs';

async function callApi(path, method = 'GET', body = null) {
  const init = { method, headers: {} };
  if (body !== null) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  const req = new Request(`https://example.netlify.app${path}`, init);
  const res = await handler(req, { site: { id: 'test-site' } });
  const data = await res.json();
  return { status: res.status, data };
}

describe('Netlify Serverless API Function', () => {
  test('GET /api/health returns healthy dictionary counts', async () => {
    const { status, data } = await callApi('/api/health');
    assert.equal(status, 200);
    assert.equal(data.status, 'healthy');
    assert.equal(data.dictionary_size, 14855);
    assert.equal(data.target_words_count, 2309);
  });

  test('Full game lifecycle hides secret until win and computes duplicate letters', async () => {
    const start = await callApi('/api/new-game', 'POST', { custom_word: 'ROBOT' });
    assert.equal(start.status, 200);
    assert.ok(start.data.game_id.startsWith('wm1.'));
    assert.equal(start.data.secret_word, undefined);
    // Secret word must not appear plaintext inside game_id token
    assert.equal(start.data.game_id.includes('ROBOT'), false);

    // Turn 0 suggestions
    const sug0 = await callApi('/api/suggestions', 'POST', { game_id: start.data.game_id });
    assert.equal(sug0.status, 200);
    assert.equal(sug0.data.top_suggestions.length, 5);
    assert.equal(sug0.data.remaining_candidates_count, 2309);

    // Guess FLOOD against ROBOT -> O at pos 2 is present, O at pos 3 is correct
    const guess1 = await callApi('/api/guess', 'POST', {
      game_id: start.data.game_id,
      guess: 'FLOOD',
    });
    assert.equal(guess1.status, 200);
    assert.equal(guess1.data.is_win, false);
    assert.equal(guess1.data.is_game_over, false);
    assert.equal(guess1.data.secret_word, null);
    assert.deepEqual(
      guess1.data.feedback.map((f) => f.state),
      ['absent', 'absent', 'present', 'correct', 'absent']
    );

    // Suggestions after turn 1
    const sug1 = await callApi('/api/suggestions', 'POST', { game_id: guess1.data.game_id });
    assert.equal(sug1.status, 200);
    assert.ok(sug1.data.remaining_candidates_count < 100);
    assert.ok(sug1.data.top_suggestions.length > 0);

    // Stats check
    const stats = await callApi(`/api/stats/${encodeURIComponent(guess1.data.game_id)}`);
    assert.equal(stats.status, 200);
    assert.equal(stats.data.attempts_used, 1);
    assert.equal(stats.data.candidate_reduction.length, 2);

    // Winning guess
    const win = await callApi('/api/guess', 'POST', {
      game_id: guess1.data.game_id,
      guess: 'ROBOT',
    });
    assert.equal(win.status, 200);
    assert.equal(win.data.is_win, true);
    assert.equal(win.data.is_game_over, true);
    assert.equal(win.data.secret_word, 'ROBOT');
  });

  test('Rejects invalid word and tampered token', async () => {
    const start = await callApi('/api/new-game', 'POST', { seed: 42 });
    const badWord = await callApi('/api/guess', 'POST', {
      game_id: start.data.game_id,
      guess: 'ZZZZZ',
    });
    assert.equal(badWord.status, 400);

    const tampered = await callApi('/api/guess', 'POST', {
      game_id: start.data.game_id + 'tamper',
      guess: 'CRANE',
    });
    assert.equal(tampered.status, 404);
  });
});
