import { getDifficulty } from "./difficulties";

/**
 * Precomputes every K-length window on an N×N board, grouped as flat index
 * arrays across rows, columns and both diagonal directions.
 */
export function computeWinLines(size, winLength) {
  const lines = [];
  const N = size;
  const K = Math.min(winLength, size);

  const slideWindows = (cells) => {
    for (let start = 0; start + K <= cells.length; start += 1) {
      lines.push(cells.slice(start, start + K));
    }
  };

  // Rows
  for (let row = 0; row < N; row += 1) {
    const cells = Array.from({ length: N }, (_, col) => row * N + col);
    slideWindows(cells);
  }

  // Columns
  for (let col = 0; col < N; col += 1) {
    const cells = Array.from({ length: N }, (_, row) => row * N + col);
    slideWindows(cells);
  }

  // Diagonals ↘: starting on the top row or left column.
  for (let c = 0; c < N; c += 1) {
    const cells = [];
    for (let row = 0, col = c; row < N && col < N; row += 1, col += 1) {
      cells.push(row * N + col);
    }
    slideWindows(cells);
  }
  for (let r = 1; r < N; r += 1) {
    const cells = [];
    for (let row = r, col = 0; row < N && col < N; row += 1, col += 1) {
      cells.push(row * N + col);
    }
    slideWindows(cells);
  }

  // Diagonals ↙ (down-left): starting on the top row or right column.
  for (let c = 0; c < N; c += 1) {
    const cells = [];
    for (let row = 0, col = c; row < N && col >= 0; row += 1, col -= 1) {
      cells.push(row * N + col);
    }
    slideWindows(cells);
  }
  for (let r = 1; r < N; r += 1) {
    const cells = [];
    for (let row = r, col = N - 1; row < N && col >= 0; row += 1, col -= 1) {
      cells.push(row * N + col);
    }
    slideWindows(cells);
  }

  return lines;
}

/** Outcome for a board, or null while the round is live. */
export function getOutcome(board, winLines, seats, rules) {
  for (const line of winLines) {
    const mark = board[line[0]];
    if (!mark) continue;
    if (line.every((index) => board[index] === mark)) {
      if (rules === "misere") {
        // The player who completes a line loses; the seat that follows takes it.
        const loserIndex = seats.indexOf(mark);
        const winner = seats[loserIndex < 0 ? 0 : (loserIndex + 1) % seats.length];
        return { status: "won", winner, line, completedBy: mark };
      }
      return { status: "won", winner: mark, line, completedBy: mark };
    }
  }
  if (board.every(Boolean)) {
    return { status: "draw", winner: null, line: null, completedBy: null };
  }
  return null;
}

/** Bottom-most empty cell of the column the player aims at. -1 when full. */
export function gravityDrop(board, index, size) {
  const column = index % size;
  for (let row = size - 1; row >= 0; row -= 1) {
    const target = row * size + column;
    if (!board[target]) return target;
  }
  return -1;
}

/** Cells an AI may legally consider: column tops for gravity, else every open cell. */
export function candidateCells(board, size, rules) {
  const cells = [];
  if (rules === "gravity") {
    for (let col = 0; col < size; col += 1) {
      const target = gravityDrop(board, col, size);
      if (target >= 0) cells.push(target);
    }
    return cells;
  }
  for (let i = 0; i < board.length; i += 1) {
    if (!board[i]) cells.push(i);
  }
  return cells;
}

/* ------------------------------ heuristic core ----------------------------- */

const WINDOW_SCORES = [0, 1, 10, 100, 1000];

function evaluateBoard(board, winLines, rules, aiMark) {
  let score = 0;
  for (const line of winLines) {
    let mine = 0;
    let theirs = 0;
    for (const index of line) {
      const value = board[index];
      if (!value) continue;
      if (value === aiMark) mine += 1;
      else theirs += 1;
    }
    if (mine && theirs) continue; // dead window

    if (mine) score += WINDOW_SCORES[Math.min(mine, 4)];
    if (theirs) score -= WINDOW_SCORES[Math.min(theirs, 4)] * 1.25;

    if (rules === "misere") {
      // Completing your own line is a loss; their line completion is a win for us.
      score -= mine * WINDOW_SCORES[Math.min(mine, 4)];
      score += theirs * WINDOW_SCORES[Math.min(theirs, 4)] * 2;
    }
  }
  return score;
}

function terminalScore(board, winLines, seats, rules, aiMark, depth) {
  const outcome = getOutcome(board, winLines, seats, rules);
  if (!outcome) return null;
  if (outcome.status === "draw") return 0;
  return outcome.winner === aiMark ? 1000 - depth : depth - 1000;
}

function search(board, seats, seatCursor, aiMark, depth, maxDepth, alpha, beta, ctx) {
  const { winLines, rules, size } = ctx;

  const terminal = terminalScore(board, winLines, seats, rules, aiMark, depth);
  if (terminal !== null) return terminal;

  if (depth >= maxDepth) return evaluateBoard(board, winLines, rules, aiMark);

  const cells = candidateCells(board, size, rules);
  const seat = seats[seatCursor % seats.length];
  const maximizing = seat === aiMark;

  let best = maximizing ? -Infinity : Infinity;
  for (const index of cells) {
    board[index] = seat;
    const score = search(
      board,
      seats,
      (seatCursor + 1) % seats.length,
      aiMark,
      depth + 1,
      maxDepth,
      alpha,
      beta,
      ctx,
    );
    board[index] = null;

    if (maximizing) {
      best = Math.max(best, score);
      alpha = Math.max(alpha, best);
    } else {
      best = Math.min(best, score);
      beta = Math.min(beta, best);
    }
    if (beta <= alpha) break;
  }

  return best === Infinity || best === -Infinity
    ? evaluateBoard(board, winLines, rules, aiMark)
    : best;
}

/** Deeper reads for tougher tiers; scaled down on big boards to stay instant. */
export function searchDepth(difficulty, size, rules) {
  if (difficulty === "easy" || difficulty === "medium") return 0;

  if (difficulty === "hard") {
    if (size <= 3) return size * size; // exhaustive on 3×3
    if (size === 4) return rules === "gravity" ? 4 : 3;
    if (rules === "gravity") return 3;
    return 2;
  }

  // impossible
  if (size <= 3) return size * size;
  if (size === 4) return rules === "gravity" ? 5 : 4;
  if (rules === "gravity") return 4;
  return size >= 7 ? 2 : 3;
}

function centreWeight(index, size) {
  const row = Math.floor(index / size);
  const col = index % size;
  const mid = (size - 1) / 2;
  return -(Math.abs(row - mid) + Math.abs(col - mid));
}

/**
 * Pick NOVA's move for any board size / rule set.
 * Easy + Medium lean on randomized heuristics; Hard + Impossible add an
 * alpha-beta search over seat rotation (each seat plays for itself).
 */
export function chooseAiMove(board, { winLines, size, rules, seats, difficulty, aiMark }) {
  const cells = candidateCells(board, size, rules);
  if (cells.length === 0) return -1;

  const config = getDifficulty(difficulty);
  const randomness = config.randomRate;

  if (Math.random() < randomness) {
    return cells[Math.floor(Math.random() * cells.length)];
  }

  // 1. Take an instant win (a completed line), if the rules reward it.
  for (const index of cells) {
    board[index] = aiMark;
    const outcome = getOutcome(board, winLines, seats, rules);
    board[index] = null;
    if (outcome && outcome.winner === aiMark) return index;
  }

  // 2. In classic rules, block a rival's instant win.
  if (rules !== "misere") {
    const rivals = seats.filter((mark) => mark !== aiMark);
    for (const rival of rivals) {
      for (const index of cells) {
        board[index] = rival;
        const outcome = getOutcome(board, winLines, seats, rules);
        board[index] = null;
        if (outcome && outcome.winner === rival) return index;
      }
    }
  }

  const maxDepth = searchDepth(difficulty, size, rules);

  // 3. Shallow tiers: score candidates by window potential + centrality.
  const scored = cells.map((index) => {
    board[index] = aiMark;
    const score = evaluateBoard(board, winLines, rules, aiMark) + centreWeight(index, size);
    board[index] = null;
    return { index, score };
  });
  scored.sort((a, b) => b.score - a.score);

  if (maxDepth === 0) {
    return scored[0].index;
  }

  // 4. Deep tiers: full alpha-beta over the seat rotation.
  let bestScore = -Infinity;
  let candidates = [];
  for (const { index } of scored) {
    board[index] = aiMark;
    const score = search(
      board,
      seats,
      1,
      aiMark,
      1,
      maxDepth,
      -Infinity,
      Infinity,
      { winLines, rules, size },
    );
    board[index] = null;

    if (score > bestScore) {
      bestScore = score;
      candidates = [index];
    } else if (score === bestScore) {
      candidates.push(index);
    }
  }

  if (candidates.length === 0) return scored[0].index;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
