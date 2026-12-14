export const EMPTY_STATS = {
  played: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  streak: 0,
  bestStreak: 0,
  fastestWin: null,
};

export function summarizeStats(stats) {
  const played = Number(stats?.played) || 0;
  const wins = Number(stats?.wins) || 0;
  return {
    ...EMPTY_STATS,
    ...stats,
    winRate: played > 0 ? Math.round((wins / played) * 100) : 0,
  };
}

export function recordRound(stats, { winner, moves }) {
  const current = summarizeStats(stats);
  const won = winner === "X";
  const lost = winner === "O";
  const drew = winner === null;
  const streak = won ? current.streak + 1 : 0;

  const previousFastest = Number.isFinite(current.fastestWin) ? current.fastestWin : null;
  const fastestWin = won
    ? previousFastest === null
      ? moves
      : Math.min(previousFastest, moves)
    : previousFastest;

  return {
    played: current.played + 1,
    wins: current.wins + (won ? 1 : 0),
    losses: current.losses + (lost ? 1 : 0),
    draws: current.draws + (drew ? 1 : 0),
    streak,
    bestStreak: Math.max(current.bestStreak, streak),
    fastestWin,
  };
}

export function addLeaderboardEntry(entries, entry) {
  return [...entries, entry]
    .sort((a, b) => a.moves - b.moves || a.duration - b.duration || b.at - a.at)
    .slice(0, 8);
}
