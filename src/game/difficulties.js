export const DIFFICULTIES = [
  {
    id: "easy",
    name: "Easy",
    tagline: "Warm-up",
    bars: 1,
    randomRate: 0.85,
    blurb: "NOVA plays loose and leaves doors wide open. A gentle first run.",
  },
  {
    id: "medium",
    name: "Medium",
    tagline: "Even match",
    bars: 2,
    randomRate: 0.5,
    blurb: "A balanced opponent. It punishes lazy moves, but still slips under pressure.",
  },
  {
    id: "hard",
    name: "Hard",
    tagline: "Sharp mind",
    bars: 3,
    randomRate: 0.16,
    blurb: "NOVA reads the whole board, blocks your lines, and rarely misses.",
  },
  {
    id: "impossible",
    name: "Impossible",
    tagline: "Flawless",
    bars: 4,
    randomRate: 0,
    blurb: "Perfect minimax play. It cannot be beaten — a draw is a victory.",
  },
];

export function getDifficulty(id) {
  return DIFFICULTIES.find((item) => item.id === id) ?? DIFFICULTIES[1];
}
