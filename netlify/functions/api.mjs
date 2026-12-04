import crypto from "node:crypto";
import {
  TARGET_WORDS,
  VALID_GUESSES,
  WORD_FREQUENCIES,
  MAX_FREQ,
} from "./data/wordData.mjs";

const VALID_GUESSES_SET = new Set(VALID_GUESSES);
const MAX_ATTEMPTS = 6;

const OPENING_SUGGESTIONS = [
  {
    word: "ROATE",
    score: 96.5,
    entropy: 5.88,
    is_candidate: false,
    frequency_score: 0.52,
    coverage_score: 0.98,
    badge: "Top Exploratory Pick",
    rationale:
      "Mathematically optimal opener with 5.88 bits of entropy. Tests top vowels (O, A, E) and essential consonants (R, T) to eliminate ~95% of initial words.",
  },
  {
    word: "RAISE",
    score: 95.8,
    entropy: 5.87,
    is_candidate: true,
    frequency_score: 0.94,
    coverage_score: 0.96,
    badge: "Top Candidate Pick",
    rationale:
      "Exceptional opening candidate word (5.87 bits). Combines very high word frequency with three key vowels (A, I, E) and consonants R and S.",
  },
  {
    word: "SLATE",
    score: 95.2,
    entropy: 5.85,
    is_candidate: true,
    frequency_score: 0.88,
    coverage_score: 0.95,
    badge: "Balanced Opener",
    rationale:
      "High-entropy candidate (5.85 bits) testing common consonant cluster S-L-T and vowels A-E with strong positional alignment.",
  },
  {
    word: "CRANE",
    score: 94.6,
    entropy: 5.84,
    is_candidate: true,
    frequency_score: 0.92,
    coverage_score: 0.94,
    badge: "Classic Solver Opener",
    rationale:
      "Standard benchmark opener (5.84 bits). Tests frequent letters C, R, A, N, E with high probability of immediate green or yellow feedback.",
  },
  {
    word: "SOARE",
    score: 94.1,
    entropy: 5.88,
    is_candidate: false,
    frequency_score: 0.45,
    coverage_score: 0.97,
    badge: "High Entropy",
    rationale:
      "Historic high-entropy opener (5.88 bits) covering vowels O-A-E and consonants S-R. Best for aggressive candidate elimination.",
  },
];

function getEnv(name) {
  if (typeof Netlify !== "undefined" && Netlify?.env?.get) {
    return Netlify.env.get(name);
  }
  return process.env[name];
}

function getSessionKey(context) {
  const raw =
    getEnv("SESSION_SECRET") ||
    getEnv("SITE_ID") ||
    context?.site?.id ||
    "wordmind-ai-netlify-session-key";
  return crypto.createHash("sha256").update(String(raw)).digest();
}

function encryptSession(sessionObj, context) {
  const key = getSessionKey(context);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const plaintext = JSON.stringify(sessionObj);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `wm1.${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

function decryptSession(token, context) {
  if (!token || typeof token !== "string" || !token.startsWith("wm1.")) {
    return null;
  }
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  try {
    const key = getSessionKey(context);
    const iv = Buffer.from(parts[1], "base64url");
    const tag = Buffer.from(parts[2], "base64url");
    const ciphertext = Buffer.from(parts[3], "base64url");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    return JSON.parse(decrypted.toString("utf8"));
  } catch {
    return null;
  }
}

function seededRandom(seed) {
  let state = (Number(seed) >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function chooseTargetWord(seed = null, customWord = null) {
  if (customWord) {
    const cw = String(customWord).trim().toUpperCase();
    if (cw.length === 5 && /^[A-Z]{5}$/.test(cw)) {
      return cw;
    }
    throw new Error(
      `Custom word '${customWord}' must be a 5-letter alphabetic word.`
    );
  }
  if (seed !== null && seed !== undefined) {
    const rng = seededRandom(seed);
    const idx = Math.floor(rng() * TARGET_WORDS.length);
    return TARGET_WORDS[idx];
  }
  const idx = crypto.randomInt(0, TARGET_WORDS.length);
  return TARGET_WORDS[idx];
}

function evaluateGuess(target, guess) {
  const t = target.toUpperCase();
  const g = guess.toUpperCase();
  const feedback = ["absent", "absent", "absent", "absent", "absent"];
  const targetCounts = {};

  for (let i = 0; i < 5; i++) {
    if (g[i] === t[i]) {
      feedback[i] = "correct";
    } else {
      targetCounts[t[i]] = (targetCounts[t[i]] || 0) + 1;
    }
  }

  for (let i = 0; i < 5; i++) {
    if (feedback[i] === "correct") continue;
    const ch = g[i];
    if ((targetCounts[ch] || 0) > 0) {
      feedback[i] = "present";
      targetCounts[ch] -= 1;
    }
  }

  return feedback;
}

function getWordFrequencyScore(word) {
  const raw = WORD_FREQUENCIES[word.toLowerCase()] ?? 1;
  if (raw <= 1) return 0.1;
  const logVal = Math.log10(raw);
  const maxLog = Math.log10(Math.max(MAX_FREQ, 10));
  return Math.min(Math.max(logVal / maxLog, 0.0), 1.0);
}

function filterCandidates(candidates, guess, feedback) {
  const g = guess.toUpperCase();
  const norm = feedback.map((f) => f.toLowerCase());
  const out = [];
  for (const cand of candidates) {
    const fb = evaluateGuess(cand, g);
    if (
      fb[0] === norm[0] &&
      fb[1] === norm[1] &&
      fb[2] === norm[2] &&
      fb[3] === norm[3] &&
      fb[4] === norm[4]
    ) {
      out.push(cand);
    }
  }
  return out;
}

function filterByHistory(historyTuples) {
  let candidates = TARGET_WORDS;
  for (const [guess, feedback] of historyTuples) {
    candidates = filterCandidates(candidates, guess, feedback);
    if (candidates.length === 0) break;
  }
  return candidates;
}

function extractLetterConstraints(historyTuples) {
  const knownPositions = [null, null, null, null, null];
  const presentLetters = new Set();
  const absentLetters = new Set();

  for (const [rawGuess, feedback] of historyTuples) {
    const guess = rawGuess.toUpperCase();
    for (let i = 0; i < 5; i++) {
      const ch = guess[i];
      const state = feedback[i].toLowerCase();
      if (state === "correct") {
        knownPositions[i] = ch;
        presentLetters.add(ch);
      } else if (state === "present") {
        presentLetters.add(ch);
      } else if (state === "absent") {
        let presentElsewhere = false;
        for (let j = 0; j < 5; j++) {
          if (
            guess[j] === ch &&
            (feedback[j].toLowerCase() === "correct" ||
              feedback[j].toLowerCase() === "present")
          ) {
            presentElsewhere = true;
            break;
          }
        }
        if (!presentElsewhere) {
          absentLetters.add(ch);
        }
      }
    }
  }

  const finalAbsent = [...absentLetters]
    .filter((ch) => !presentLetters.has(ch))
    .sort();
  const finalPresent = [...presentLetters].sort();
  return { knownPositions, finalPresent, finalAbsent };
}

function computeCandidateLetterFrequencies(candidates) {
  const n = candidates.length;
  if (n === 0) return [];
  const counts = {};
  for (const word of candidates) {
    const seen = new Set(word);
    for (const ch of seen) {
      counts[ch] = (counts[ch] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([letter, count]) => ({
      letter,
      count,
      percentage: Math.round((count / n) * 1000) / 10,
    }));
}

function patternToInt(feedback) {
  let val = 0;
  let mult = 1;
  for (let i = 0; i < 5; i++) {
    const f = feedback[i];
    const code = f === "correct" ? 2 : f === "present" ? 1 : 0;
    val += code * mult;
    mult *= 3;
  }
  return val;
}

function computeEntropyForGuess(guess, candidates) {
  const n = candidates.length;
  if (n <= 1) return 0.0;
  const g = guess.toUpperCase();
  const patternCounts = new Int32Array(243);

  for (const cand of candidates) {
    const fb = evaluateGuess(cand, g);
    patternCounts[patternToInt(fb)] += 1;
  }

  let entropy = 0.0;
  const log2n = Math.log2(n);
  for (let i = 0; i < 243; i++) {
    const count = patternCounts[i];
    if (count > 0) {
      const p = count / n;
      entropy += p * (log2n - Math.log2(count));
    }
  }
  return Math.round(entropy * 100) / 100;
}

function suggestNextWords(historyTuples, topK = 5) {
  if (!historyTuples || historyTuples.length === 0) {
    const { knownPositions, finalPresent, finalAbsent } =
      extractLetterConstraints([]);
    return {
      remaining_candidates_count: TARGET_WORDS.length,
      known_positions: knownPositions,
      present_letters: finalPresent,
      absent_letters: finalAbsent,
      top_suggestions: OPENING_SUGGESTIONS.slice(0, topK),
      explanation:
        "No guesses submitted yet. Top suggestions are mathematically optimal opening words with highest Shannon entropy across the 2,309 possible Wordle solutions.",
    };
  }

  const candidates = filterByHistory(historyTuples);
  const { knownPositions, finalPresent, finalAbsent } =
    extractLetterConstraints(historyTuples);
  const candCount = candidates.length;

  if (candCount === 0) {
    return {
      remaining_candidates_count: 0,
      known_positions: knownPositions,
      present_letters: finalPresent,
      absent_letters: finalAbsent,
      top_suggestions: [],
      explanation:
        "No candidates match the provided feedback. Please verify that feedback colors match the actual game rules without contradictory letters.",
    };
  }

  if (candCount === 1) {
    const sol = candidates[0];
    const freqScore = getWordFrequencyScore(sol);
    return {
      remaining_candidates_count: 1,
      known_positions: knownPositions,
      present_letters: finalPresent,
      absent_letters: finalAbsent,
      top_suggestions: [
        {
          word: sol,
          score: 100.0,
          entropy: 0.0,
          is_candidate: true,
          frequency_score: Math.round(freqScore * 100) / 100,
          coverage_score: 1.0,
          badge: "Definitive Solution",
          rationale: `Only one candidate remains in the dictionary that satisfies all previous clues: '${sol}'. This is the exact target word.`,
        },
      ],
      explanation: `Unique candidate identified: '${sol}'. Submit this word to win!`,
    };
  }

  const candidatesSet = new Set(candidates);
  const wordsToEvaluate = new Set(candidates);

  if (candCount > 3) {
    const unconfirmed = {};
    for (const w of candidates) {
      for (let i = 0; i < 5; i++) {
        if (knownPositions[i] !== w[i]) {
          unconfirmed[w[i]] = (unconfirmed[w[i]] || 0) + 1;
        }
      }
    }
    const topChars = new Set(
      Object.entries(unconfirmed)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([ch]) => ch)
    );

    const exploratory = [];
    for (const w of VALID_GUESSES) {
      const wChars = new Set(w);
      if (wChars.size === 5) {
        let overlap = 0;
        for (const ch of wChars) {
          if (topChars.has(ch)) overlap++;
        }
        if (overlap >= 3) {
          exploratory.push([overlap, getWordFrequencyScore(w), w]);
        }
      }
    }
    exploratory.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    for (let i = 0; i < Math.min(30, exploratory.length); i++) {
      wordsToEvaluate.add(exploratory[i][2]);
    }
  }

  const presentSet = new Set(finalPresent);
  const absentSet = new Set(finalAbsent);
  const evaluated = [];

  for (const word of wordsToEvaluate) {
    const entropy = computeEntropyForGuess(word, candidates);
    const isCand = candidatesSet.has(word);
    const freqScore = getWordFrequencyScore(word);

    const uniqueChars = new Set(word);
    let untestedCount = 0;
    for (const ch of uniqueChars) {
      if (!presentSet.has(ch) && !absentSet.has(ch)) untestedCount++;
    }
    const coverage = Math.min(untestedCount / 5.0, 1.0);

    const entropyPoints = Math.min(entropy / 5.8, 1.2) * 50.0;
    const candBonus = isCand ? 25.0 * (0.4 + 0.6 * (1.0 / candCount)) : 0.0;
    const freqPoints = freqScore * 15.0;
    const covPoints = coverage * 10.0;
    const totalScore =
      Math.round((entropyPoints + candBonus + freqPoints + covPoints) * 10) /
      10;

    let badge = "Letter Explorer";
    if (isCand && candCount <= 5) badge = "Likely Answer";
    else if (isCand) badge = "Candidate Solution";
    else if (entropy >= 3.5) badge = "High Information Gain";

    evaluated.push({
      word,
      score: totalScore,
      entropy,
      is_candidate: isCand,
      frequency_score: Math.round(freqScore * 100) / 100,
      coverage_score: Math.round(coverage * 100) / 100,
      badge,
    });
  }

  evaluated.sort(
    (a, b) =>
      b.score - a.score ||
      b.entropy - a.entropy ||
      b.frequency_score - a.frequency_score
  );
  const topItems = evaluated.slice(0, topK);

  topItems.forEach((item, idx) => {
    if (idx === 0) item.badge = "Top Recommendation";
    if (item.is_candidate) {
      if (candCount <= 4) {
        item.rationale = `Direct solution candidate with 1-in-${candCount} chance (${Math.round(100 / candCount)}%) of winning instantly. Entropy: ${item.entropy} bits.`;
      } else {
        item.rationale = `Dual-purpose word: valid remaining candidate and provides ${item.entropy} bits of entropy, testing remaining candidate letter patterns.`;
      }
    } else {
      item.rationale = `Exploratory guess (not an answer candidate). Delivers ${item.entropy} bits of information gain, strategically ruling out the largest possible pool of remaining words.`;
    }
  });

  const topPick = topItems[0];
  const roleDesc = topPick.is_candidate
    ? "valid solution candidate with strong partitioning power"
    : "high-entropy exploratory word designed to divide candidates into minimal subsets";

  return {
    remaining_candidates_count: candCount,
    known_positions: knownPositions,
    present_letters: finalPresent,
    absent_letters: finalAbsent,
    top_suggestions: topItems,
    explanation: `Filtered down to ${candCount} possible candidates. Top recommendation '${topPick.word}' is a ${roleDesc} (${topPick.entropy} bits of expected information gain).`,
  };
}

function reconstructHistory(session) {
  const history = [];
  for (const g of session.guesses || []) {
    history.push([g, evaluateGuess(session.secret_word, g)]);
  }
  return history;
}

export default async (req, context) => {
  const url = new URL(req.url);
  const pathname = url.pathname;

  if (pathname === "/api/health" && req.method === "GET") {
    return Response.json({
      status: "healthy",
      service: "WordMind AI API (Netlify Serverless)",
      version: "1.0.0",
      dictionary_size: VALID_GUESSES.length,
      target_words_count: TARGET_WORDS.length,
    });
  }

  if (pathname === "/api/new-game" && req.method === "POST") {
    let body = {};
    try {
      const text = await req.text();
      if (text) body = JSON.parse(text);
    } catch {
      return Response.json({ detail: "Invalid JSON body." }, { status: 400 });
    }

    try {
      const secretWord = chooseTargetWord(body.seed, body.custom_word);
      const session = {
        secret_word: secretWord,
        guesses: [],
        candidate_counts: [TARGET_WORDS.length],
        status: "in_progress",
      };
      const gameId = encryptSession(session, context);
      return Response.json({
        game_id: gameId,
        max_attempts: MAX_ATTEMPTS,
        word_length: 5,
        total_words: TARGET_WORDS.length,
        message: "New game created successfully. Make your first guess!",
      });
    } catch (err) {
      return Response.json({ detail: err.message }, { status: 400 });
    }
  }

  if (pathname === "/api/guess" && req.method === "POST") {
    let body;
    try {
      body = await req.json();
    } catch {
      return Response.json({ detail: "Invalid JSON body." }, { status: 400 });
    }

    const session = decryptSession(body?.game_id, context);
    if (!session) {
      return Response.json(
        { detail: "Game session not found or invalid." },
        { status: 404 }
      );
    }

    const cleanGuess = String(body?.guess || "").trim().toUpperCase();
    if (cleanGuess.length !== 5 || !/^[A-Z]{5}$/.test(cleanGuess)) {
      return Response.json(
        { detail: "Guess must be exactly 5 alphabetic letters." },
        { status: 400 }
      );
    }

    if (session.status !== "in_progress") {
      return Response.json(
        { detail: `Game has already ended with status '${session.status}'.` },
        { status: 400 }
      );
    }

    if (
      !VALID_GUESSES_SET.has(cleanGuess) &&
      cleanGuess !== session.secret_word
    ) {
      return Response.json(
        {
          detail: `'${cleanGuess}' is not a recognized 5-letter English word.`,
        },
        { status: 400 }
      );
    }

    const feedbackRaw = evaluateGuess(session.secret_word, cleanGuess);
    session.guesses.push(cleanGuess);

    if (cleanGuess === session.secret_word) {
      session.status = "won";
    } else if (session.guesses.length >= MAX_ATTEMPTS) {
      session.status = "lost";
    }

    const historyTuples = reconstructHistory(session);
    const remainingCandidates = filterByHistory(historyTuples);
    const remCount = remainingCandidates.length;
    session.candidate_counts.push(remCount);

    const isWin = session.status === "won";
    const isGameOver = session.status === "won" || session.status === "lost";
    const secretReveal = isGameOver ? session.secret_word : null;

    let msg;
    if (isWin) {
      msg = `Incredible! You solved it in ${session.guesses.length} / ${MAX_ATTEMPTS} attempts!`;
    } else if (session.status === "lost") {
      msg = `Game over! The correct word was ${session.secret_word}.`;
    } else {
      msg = `Guess accepted. ${remCount} possible word candidates remain.`;
    }

    const updatedGameId = encryptSession(session, context);
    return Response.json({
      game_id: updatedGameId,
      guess: cleanGuess,
      attempt_number: session.guesses.length,
      max_attempts: MAX_ATTEMPTS,
      status: session.status,
      feedback: feedbackRaw.map((state, i) => ({
        letter: cleanGuess[i],
        state,
      })),
      remaining_candidates: remCount,
      is_win: isWin,
      is_game_over: isGameOver,
      secret_word: secretReveal,
      message: msg,
    });
  }

  if (pathname === "/api/suggestions" && req.method === "POST") {
    let body = {};
    try {
      body = await req.json();
    } catch {
      return Response.json({ detail: "Invalid JSON body." }, { status: 400 });
    }

    let historyTuples = [];
    if (body?.game_id) {
      const session = decryptSession(body.game_id, context);
      if (!session) {
        return Response.json(
          { detail: "Game session not found or invalid." },
          { status: 404 }
        );
      }
      historyTuples = reconstructHistory(session);
    } else if (Array.isArray(body?.guesses)) {
      historyTuples = body.guesses.map((item) => [
        String(item.guess || "").toUpperCase(),
        (item.feedback || []).map((f) => f.state),
      ]);
    }

    const result = suggestNextWords(historyTuples, 5);
    result.game_id = body?.game_id || null;
    return Response.json(result);
  }

  if (pathname.startsWith("/api/stats/") && req.method === "GET") {
    const encodedId = pathname.slice("/api/stats/".length);
    const gameId = decodeURIComponent(encodedId);
    const session = decryptSession(gameId, context);
    if (!session) {
      return Response.json(
        { detail: "Game session not found or invalid." },
        { status: 404 }
      );
    }

    const historyTuples = reconstructHistory(session);
    const remainingCandidates = filterByHistory(historyTuples);
    const topLetters = computeCandidateLetterFrequencies(remainingCandidates);

    const reductionSteps = [
      {
        attempt: 0,
        guess: "START",
        candidates_after:
          session.candidate_counts?.[0] ?? TARGET_WORDS.length,
        entropy_achieved: 0.0,
      },
    ];

    session.guesses.forEach((g, idx) => {
      const candCount =
        session.candidate_counts && idx + 1 < session.candidate_counts.length
          ? session.candidate_counts[idx + 1]
          : remainingCandidates.length;
      reductionSteps.push({
        attempt: idx + 1,
        guess: g,
        candidates_after: candCount,
        entropy_achieved: null,
      });
    });

    return Response.json({
      game_id: gameId,
      status: session.status,
      attempts_used: session.guesses.length,
      max_attempts: MAX_ATTEMPTS,
      total_dictionary_size: TARGET_WORDS.length,
      remaining_candidates_count: remainingCandidates.length,
      candidate_reduction: reductionSteps,
      top_candidate_letters: topLetters,
      is_game_over: session.status === "won" || session.status === "lost",
    });
  }

  return Response.json({ detail: "API endpoint not found." }, { status: 404 });
};

export const config = {
  path: "/api/*",
};
