import { MARKS } from "./constants";

const PREFIX = "triad:";

export const STORAGE_KEYS = {
  settings: `${PREFIX}settings:v1`,
  names: `${PREFIX}names:v2`,
  stats: `${PREFIX}stats:v1`,
  leaderboard: `${PREFIX}leaderboard:v1`,
  series: (key) => `${PREFIX}series:${key}:v1`,
};

export function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode / quota). The game still works.
  }
}

export function seriesKeyFor(mode, config) {
  if (mode === "computer") {
    return [
      "computer",
      config.difficulty,
      `${config.boardSize}x${config.boardSize}`, "k" + config.winLength,
      config.rules,
      config.players,
    ].join(":");
  }
  return [
    "local",
    `${config.boardSize}x${config.boardSize}`, "k" + config.winLength,
    config.rules,
    config.players,
  ].join(":");
}

export function loadSeries(key) {
  const stored = loadJSON(STORAGE_KEYS.series(key), null);
  const fresh = { draws: 0, round: 1 };
  MARKS.forEach((mark) => { fresh[mark] = 0; });
  if (!stored || typeof stored !== "object") {
    return fresh;
  }
  return {
    ...fresh,
    ...Object.fromEntries(MARKS.map((mark) => [mark, Number(stored[mark]) || 0])),
    draws: Number(stored.draws) || 0,
    round: Number(stored.round) || 1,
  };
}

export function saveSeries(key, series) {
  saveJSON(STORAGE_KEYS.series(key), series);
}

export function clearSavedSeries() {
  try {
    const keys = Object.keys(window.localStorage).filter((key) =>
      key.startsWith(`${PREFIX}series:`),
    );
    keys.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore storage failures.
  }
}
