import { getDifficulty } from "../game/difficulties";
import { formatDuration, formatGrid } from "../game/constants";
import { summarizeStats } from "../game/stats";
import Icon from "./Icon";
import Mark from "./Mark";

const HERO_MARKS = { 0: "X", 1: "O", 2: "X", 4: "O", 6: "X", 8: "O" };
const HERO_WIN = [0, 1, 2];

function StatChip({ icon, value, label }) {
  return (
    <div className="stat-chip">
      <span className="stat-chip-icon">
        <Icon name={icon} size={15} />
      </span>
      <span className="stat-chip-copy">
        <strong>{value}</strong>
        <em>{label}</em>
      </span>
    </div>
  );
}

export default function WelcomeScreen({
  stats,
  leaderboard,
  playerName,
  onStart,
  onOpenSettings,
}) {
  const summary = summarizeStats(stats);
  const topWins = leaderboard.slice(0, 5);

  return (
    <div className="welcome screen">
      <section className="hero">
        <div className="hero-copy">
          <span className="pill">
            <span className="pill-dot" />
            SEASON 01 · OPEN ARENA
          </span>

          <h1 className="hero-title">
            <span>Three lines.</span>
            <span>
              One <em>victor.</em>
            </span>
          </h1>

          <p className="hero-lede">
            A neon duel of pure strategy. Outthink an unbeatable engine across four
            difficulty tiers, reshape the grid from 3×3 to 8×8, or stack a 2–4 player
            party on one screen. Every round is a fresh chance to own the grid.
          </p>

          <div className="hero-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={onStart}>
              Enter the arena
              <Icon name="arrowRight" />
            </button>
            <a className="btn btn-ghost btn-lg" href="#career">
              View career
            </a>
          </div>

          <p className="hero-note">
            <span className="live-dot" />
            Playing as <strong>{playerName}</strong> · record saved on this device
          </p>

          <div className="hero-stats">
            <StatChip icon="stats" value={summary.played} label="Rounds played" />
            <StatChip icon="target" value={`${summary.winRate}%`} label="Win rate" />
            <StatChip icon="flame" value={summary.bestStreak} label="Best streak" />
          </div>
        </div>

        <div className="hero-stage" aria-hidden="true">
          <span className="stage-orbit stage-orbit--one" />
          <span className="stage-orbit stage-orbit--two" />
          <span className="stage-glow" />
          <span className="stage-grid" />

          <div className="stage-board">
            {Array.from({ length: 9 }, (_, index) => {
              const mark = HERO_MARKS[index];
              return (
                <span
                  key={index}
                  className={`stage-cell ${mark ? "is-filled" : ""} ${
                    HERO_WIN.includes(index) ? "is-win" : ""
                  }`}
                >
                  {mark ? <Mark mark={mark} /> : <span className="stage-cell-dot" />}
                </span>
              );
            })}
            <svg className="stage-line" viewBox="0 0 100 100" preserveAspectRatio="none">
              <line x1="16.6" y1="16.6" x2="83.3" y2="16.6" />
            </svg>
          </div>

          <div className="stage-badge stage-badge--top">
            <Icon name="cpu" size={14} />
            <span>IMPOSSIBLE AI</span>
            <em>0 losses</em>
          </div>

          <div className="stage-badge stage-badge--bottom">
            <Icon name="users" size={14} />
            <span>LOCAL DUEL</span>
            <em>2 players</em>
          </div>

          <div className="stage-caption">
            <span>ROUND 07</span>
            <span className="stage-caption-live">
              <i /> X TO MOVE
            </span>
          </div>
        </div>
      </section>

      <div className="hero-specs">
        <div>
          <span>01</span>
          <strong>Six grid sizes</strong>
          <em>3×3 up to a 8×8 war field</em>
        </div>
        <div>
          <span>02</span>
          <strong>Party of four</strong>
          <em>Humans or AI in any seat</em>
        </div>
        <div>
          <span>03</span>
          <strong>Three rulesets</strong>
          <em>Classic, gravity, reverse</em>
        </div>
      </div>

      <section className="career" id="career">
        <div className="section-head">
          <div>
            <span className="eyebrow">YOUR RECORD</span>
            <h2>Career telemetry</h2>
            <p>Every round against NOVA is measured. Local duels stay off the record.</p>
          </div>
          <button type="button" className="link-btn" onClick={onOpenSettings}>
            Manage data
            <Icon name="arrowRight" size={15} />
          </button>
        </div>

        <div className="career-grid">
          <div className="panel stats-panel">
            <div className="win-ring-wrap">
              <div
                className="win-ring"
                style={{ "--win-angle": `${summary.winRate * 3.6}deg` }}
              >
                <div className="win-ring-inner">
                  <strong>{summary.winRate}%</strong>
                  <span>win rate</span>
                </div>
              </div>
              <div className="win-ring-copy">
                <span className="eyebrow">CAREER VS NOVA</span>
                <strong>
                  {summary.wins}
                  <em>W</em> · {summary.losses}
                  <em>L</em> · {summary.draws}
                  <em>D</em>
                </strong>
                <p>
                  {summary.played === 0
                    ? "No rounds on record yet. The first win is the hardest."
                    : summary.bestStreak > 0
                      ? `Longest run: ${summary.bestStreak} straight wins.`
                      : "The engine is ahead. Time to change that."}
                </p>
              </div>
            </div>

            <div className="stat-list">
              <div>
                <span>
                  <Icon name="flame" size={15} /> Current streak
                </span>
                <strong>{summary.streak}</strong>
              </div>
              <div>
                <span>
                  <Icon name="crown" size={15} /> Best streak
                </span>
                <strong>{summary.bestStreak}</strong>
              </div>
              <div>
                <span>
                  <Icon name="bolt" size={15} /> Fastest win
                </span>
                <strong>
                  {summary.fastestWin ? `${summary.fastestWin} moves` : "—"}
                </strong>
              </div>
              <div>
                <span>
                  <Icon name="clock" size={15} /> Rounds played
                </span>
                <strong>{summary.played}</strong>
              </div>
            </div>
          </div>

          <div className="panel leaderboard-panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">LOCAL LEADERBOARD</span>
                <h3>Fastest victories</h3>
              </div>
              <span className="trophy-badge">
                <Icon name="trophy" size={16} />
              </span>
            </div>

            {topWins.length === 0 ? (
              <div className="leaderboard-empty">
                <span className="empty-mark">
                  <Icon name="crown" size={22} />
                </span>
                <strong>No records yet</strong>
                <p>Beat NOVA in as few moves as possible to claim the top spot.</p>
                <button type="button" className="btn btn-ghost btn-sm" onClick={onStart}>
                  Set the first record
                </button>
              </div>
            ) : (
              <ol className="leaderboard">
                {topWins.map((entry, index) => (
                  <li key={entry.id} className={index === 0 ? "is-top" : ""}>
                    <span className="lb-rank">{String(index + 1).padStart(2, "0")}</span>
                    <span className="lb-name">
                      <strong>{entry.name}</strong>
                      <em>
                        {getDifficulty(entry.difficulty).name} · {formatGrid(entry.grid)} ·{" "}
                        {formatDuration(entry.duration)}
                      </em>
                    </span>
                    <span className="lb-score">
                      {entry.moves}
                      <em>moves</em>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>

      <footer className="site-foot">
        <span>TRIAD — a neon study in three moves</span>
        <span>React · Vite · no accounts, no downloads</span>
      </footer>
    </div>
  );
}
