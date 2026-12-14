export const MARKS = ["X", "O", "T", "S"];

export const MARK_GLOW = {
  X: "var(--x-glow)",
  O: "var(--o-glow)",
  T: "var(--t-glow)",
  S: "var(--s-glow)",
};

export const emptyBoard = (size = 3) => Array(size * size).fill(null);

export const gridColors = (mark) => ({
  "--mc": `var(--${mark.toLowerCase()})`,
  "--mc-glow": MARK_GLOW[mark],
  "--mc-soft": `var(--${mark.toLowerCase()}-soft)`,
});

export function formatGrid(grid) {
  if (typeof grid === "number") return `${grid}×${grid}`;
  return typeof grid === "string" ? grid : "";
}

export const GRID_SIZES = [3, 4, 5, 6, 7, 8];
export const WIN_LENGTHS = [3, 4, 5];

export const RULES = [
  {
    id: "classic",
    name: "Classic",
    iconName: "grid",
    tagline: "Pure tic-tac-toe",
    blurb: "Traditional rules. Line up your marks — rows, columns or diagonals — to take the round.",
  },
  {
    id: "gravity",
    name: "Gravity",
    iconName: "bolt",
    tagline: "Chips fall, connect K",
    blurb: "Your mark drops to the bottom of its column, connect-four style. Build a line through the stack.",
  },
  {
    id: "misere",
    name: "Reverse",
    iconName: "shield",
    tagline: "Trap, don't strike",
    blurb: "Misère rules: forming a line LOSES. Play defensively and force your rivals into their own trap.",
  },
];

export const MODES = [
  {
    id: "computer",
    name: "Solo Run",
    short: "VS AI",
    kicker: "Player vs machine",
    description:
      "You against the engine. Add up to three AI seats and face NOVA, NEO and ECHO at once.",
  },
  {
    id: "local",
    name: "Local Party",
    short: "PASS & PLAY",
    kicker: "2–4 players, one device",
    description:
      "Hot-seat duels or full four-way battles. Starters rotate every round — everyone gets the opening move.",
  },
];

export function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "0.0s";
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m ${Math.round(seconds % 60)}s`;
}

export function formatRound(n) {
  return String(n).padStart(2, "0");
}

/** Centre point (in a 0–100 viewport) of a cell index on an N×N board. */
export function cellCenter(index, size) {
  return [((index % size) + 0.5) * (100 / size), (Math.floor(index / size) + 0.5) * (100 / size)];
}
