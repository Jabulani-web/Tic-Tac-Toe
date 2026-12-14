import { useEffect, useState } from "react";
import {
  RULES,
  formatDuration,
  formatGrid,
  formatRound,
  gridColors,
} from "../game/constants";
import { getDifficulty } from "../game/difficulties";
import { summarizeStats } from "../game/stats";
import { seriesKeyFor } from "../game/storage";
import { useGame } from "../game/useGame";
import Board from "./Board";
import ConfirmDialog from "./ConfirmDialog";
import Icon from "./Icon";
import Mark from "./Mark";
import ResultOverlay from "./ResultOverlay";

const RULE_ELIMINATOR = RULES.find((rule) => rule.id === "classic");

export default function GameScreen({
  config,
  names,
  settings,
  stats,
  blocked,
  onExit,
  onOpenSettings,
  onRoundComplete,
}) {
  const difficulty = getDifficulty(config.difficulty);
  const ruleDef = RULES.find((rule) => rule.id === config.rules) ?? RULE_ELIMINATOR;
  const isComputer = config.mode === "computer";

  const game = useGame({
    config,
    names,
    seriesKey: seriesKeyFor(config.mode, config),
    soundOn: settings.sound,
    reduceMotion: !settings.motion,
    onRoundComplete,
  });

  const [resultDismissed, setResultDismissed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [logTab, setLogTab] = useState("moves");

  useEffect(() => {
    setResultDismissed(false);
  }, [game.round]);

  const roundLive = game.status === "playing";
  const boardDisabled = !roundLive || (isComputer && (!roundLive || game.thinking || game.turn !== "X"));
  const lastMove = game.moves.length ? game.moves[game.moves.length - 1].index : -1;
  const overlayOpen = !roundLive && !resultDismissed;
  const career = summarizeStats(stats);
  const { seats } = game;

  const turnLabel = roundLive ? "CURRENT TURN" : "ROUND COMPLETE";

  let statusTitle;
  if (game.status === "won") {
    statusTitle =
      isComputer && game.winner !== "X"
        ? `${names[game.winner]} takes it`
        : config.rules === "misere"
          ? `${names[game.winner]} won the trap`
          : `${names[game.winner]} takes the round`;
  } else if (game.status === "draw") {
    statusTitle = "Stalemate";
  } else if (game.thinking && game.turn !== "X") {
    statusTitle = `${names[game.turn]} is thinking`;
  } else if (isComputer) {
    statusTitle = game.turn === "X" ? "Your move" : `${names[game.turn]}'s move`;
  } else {
    statusTitle = `${names[game.turn]}'s move`;
  }

  const statusHint = roundLive
    ? isComputer
      ? game.turn === "X"
        ? `${difficulty.tagline} · connect ${config.winLength} to win`
        : `${names[game.turn]} · engine plotting on a ${formatGrid(config.boardSize)} grid`
      : config.rules === "gravity"
        ? `Drop into a column · connect ${config.winLength} anywhere on the stack`
        : `Round ${game.round} · starters rotate: ${seats.map((mark) => names[mark]).join(" → ") || names.X}`
    : "Open the round result for the full breakdown.";

  // Keyboard play: 1–9 place a mark (3×3), U undo, R restart, N new game.
  useEffect(() => {
    const handler = (event) => {
      if (blocked || overlayOpen) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA")
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (config.boardSize === 3 && /^[1-9]$/.test(event.key)) {
        game.playMove(Number(event.key) - 1);
      } else if (event.key.toLowerCase() === "u") {
        game.undo();
      } else if (event.key.toLowerCase() === "r") {
        game.restartRound();
      } else if (event.key.toLowerCase() === "n") {
        game.nextRound();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [blocked, config.boardSize, game, overlayOpen]);

  const lastRound = game.rounds[0];

  return (
    <div className="game-screen screen">
      <div className="game-head">
        <button type="button" className="back-link" onClick={onExit}>
          <Icon name="arrowLeft" size={15} />
          Arena
        </button>

        <div className="match-tag">
          <span className={`match-tag-dot is-${config.mode}`} />
          <span>
            {isComputer ? `${config.difficulty} ai` : "local party"} · {formatGrid(config.boardSize)} · {ruleDef.name}
          </span>
          <span className="match-tag-divider" aria-hidden="true">
            /
          </span>
          <span className="match-tag-round">
            Round <strong>{formatRound(game.round)}</strong>
          </span>
        </div>

        <span className={`round-counter ${roundLive ? "" : "is-done"}`}>
          <em>{roundLive ? "LIVE" : "DONE"}</em>
          {formatRound(game.round)}
        </span>
      </div>

      <div className="game-grid">
        <section className="play-area">
          <div className="turn-strip">
            <div className="chips-row">
              {seats.map((mark) => {
                const isActive = roundLive && game.turn === mark;
                const isWinner = game.status === "won" && game.winner === mark;
                return (
                  <div
                    key={mark}
                    className={`player-chip ${isActive ? "is-active" : ""} ${isWinner ? "is-winner" : ""}`}
                    style={gridColors(mark)}
                  >
                    <span className="chip-avatar">
                      <Mark mark={mark} />
                    </span>
                    <span className="chip-body">
                      <strong>{names[mark]}</strong>
                      <em>
                        {isComputer
                          ? mark === "X"
                            ? "That's you"
                            : "AI engine"
                          : `Player ${mark}`}
                      </em>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="turn-core">
              <span className="turn-label">{turnLabel}</span>
              <strong className={`turn-title ${game.thinking ? "is-thinking" : ""}`}>
                {statusTitle}
                {game.thinking && roundLive && game.turn !== "X" ? (
                  <span className="thinking-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : null}
              </strong>
              <span className="turn-hint">{statusHint}</span>
            </div>
          </div>

          <div className={`board-card ${game.thinking ? "is-thinking" : ""} ${roundLive ? "" : "is-finished"}`}>
            <div className="board-hud">
              <span className="hud-label">
                <i aria-hidden="true" />
                scrutinize {formatGrid(config.boardSize)} · connect {config.winLength} ·{" "}
                {ruleDef.name.toUpperCase()}
              </span>
              <span className={`hud-state ${roundLive ? "" : "is-done"}`}>
                <span className="hud-dot" />
                {roundLive ? (game.thinking ? "COMPUTING" : "LIVE") : "ROUND COMPLETE"}
              </span>
            </div>

            <Board
              board={game.board}
              size={config.boardSize}
              rules={config.rules}
              onPlay={game.playMove}
              disabled={boardDisabled}
              winningLine={game.status === "won" ? game.winningLine : null}
              turn={game.turn}
              lastMove={roundLive ? lastMove : -1}
              thinking={game.thinking}
            />

            <div className="board-hud board-hud--bottom">
              <span>{game.moves.length} MOVES</span>
              <span className="hud-keys">
                <em>U</em> undo · <em>R</em> restart · <em>N</em> new round
              </span>
            </div>
          </div>

          {!roundLive && resultDismissed ? (
            <div
              className={`result-ribbon ${
                game.winner
                  ? game.humanSeats.includes(game.winner)
                    ? "result-ribbon--win"
                    : "result-ribbon--loss"
                  : "result-ribbon--draw"
              }`}
            >
              <span>
                {game.status === "draw"
                  ? "Stalemate — the grid filled up."
                  : `${names[game.winner]} took round ${game.round}.`}
              </span>
              <span className="ribbon-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setResultDismissed(false)}
                >
                  Result
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={game.nextRound}>
                  Next round
                </button>
              </span>
            </div>
          ) : null}
        </section>

        <aside className="game-rail">
          <section className="panel score-panel">
            <div className="panel-head">
              <span className="eyebrow">SERIES</span>
              <button
                type="button"
                className="link-btn link-btn--danger"
                onClick={() => setConfirmReset(true)}
              >
                Reset
              </button>
            </div>

            <div className="score-grid">
              {seats.map((mark) => (
                <div
                  key={mark}
                  className={`score-tile ${roundLive && game.turn === mark ? "is-live" : ""}`}
                  style={gridColors(mark)}
                >
                  <Mark mark={mark} className="score-mark" />
                  <strong>{game.series[mark] ?? 0}</strong>
                  <span>{names[mark]}</span>
                </div>
              ))}
              <div className="score-tile score-tile--draw">
                <span className="score-mark score-mark--draw" aria-hidden="true">
                  =
                </span>
                <strong>{game.series.draws}</strong>
                <span>Draws</span>
              </div>
            </div>

            <p className="score-note">
              Round {formatRound(game.round)} ·{" "}
              {isComputer
                ? `You play ${names.X} against ${seats.filter((mark) => mark !== "X").length} engine${seats.length > 2 ? "s" : ""}`
                : `Starter rotates each round · first up: ${names[seats[(game.round - 1) % seats.length]]}`}
            </p>
          </section>

          <section className="panel controls-panel">
            <div className="panel-head">
              <span className="eyebrow">CONTROLS</span>
            </div>

            <div className="control-grid">
              <button
                type="button"
                className="control-btn"
                onClick={game.undo}
                disabled={!game.canUndo}
                title={
                  !roundLive
                    ? "Undo is only available during a live round"
                    : game.thinking
                      ? "The engine is mid-move"
                      : game.moves.length === 0
                        ? "Nothing to undo yet"
                        : "Take back the last move"
                }
              >
                <Icon name="undo" size={17} />
                <span>
                  Undo<em>U</em>
                </span>
              </button>

              <button
                type="button"
                className="control-btn"
                onClick={game.restartRound}
                disabled={!roundLive}
                title={
                  roundLive
                    ? "Clear this round and replay it"
                    : "Round already scored — start a new game instead"
                }
              >
                <Icon name="refresh" size={17} />
                <span>
                  Restart<em>R</em>
                </span>
              </button>

              <button
                type="button"
                className="control-btn control-btn--accent"
                onClick={game.nextRound}
                title="Start the next round"
              >
                <Icon name="plus" size={17} />
                <span>
                  New game<em>N</em>
                </span>
              </button>

              <button type="button" className="control-btn" onClick={onOpenSettings}>
                <Icon name="gear" size={17} />
                <span>
                  Settings<em>ESC</em>
                </span>
              </button>
            </div>
          </section>

          <section className="panel log-panel">
            <div className="panel-head">
              <div className="log-tabs" role="tablist" aria-label="Match log">
                <button
                  type="button"
                  role="tab"
                  aria-selected={logTab === "moves"}
                  className={`log-tab ${logTab === "moves" ? "is-active" : ""}`}
                  onClick={() => setLogTab("moves")}
                >
                  Moves
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={logTab === "rounds"}
                  className={`log-tab ${logTab === "rounds" ? "is-active" : ""}`}
                  onClick={() => setLogTab("rounds")}
                >
                  Rounds
                </button>
              </div>
              <span className="panel-note">
                {logTab === "moves" ? `${game.moves.length} placed` : `${game.rounds.length} played`}
              </span>
            </div>

            <div className="log-body">
              {logTab === "moves" ? (
                game.moves.length === 0 ? (
                  <p className="log-empty">The grid awaits its first mark.</p>
                ) : (
                  <ul className="log-list">
                    {game.moves
                      .slice()
                      .reverse()
                      .map((move, position) => (
                        <li key={`${move.round}-${move.index}-${position}`} className="log-row">
                          <span className="log-index">
                            {String(game.moves.length - position).padStart(2, "0")}
                          </span>
                          <span className={`log-mark log-mark--${move.mark.toLowerCase()}`}>
                            <Mark mark={move.mark} />
                          </span>
                          <span className="log-name">{names[move.mark]}</span>
                          <span className="log-cell">
                            R{move.round} · SQ{move.index + 1}
                          </span>
                        </li>
                      ))}
                  </ul>
                )
              ) : game.rounds.length === 0 ? (
                <p className="log-empty">No completed rounds yet.</p>
              ) : (
                <ul className="log-list">
                  {game.rounds.map((entry) => (
                    <li key={entry.id} className="log-row log-row--round">
                      <span className="log-index">R{formatRound(entry.round)}</span>
                      <span
                        className={`log-mark ${
                          entry.winner
                            ? `log-mark--${entry.winner.toLowerCase()}`
                            : "log-mark--draw"
                        }`}
                      >
                        {entry.winner ? <Mark mark={entry.winner} /> : <span aria-hidden="true">=</span>}
                      </span>
                      <span className="log-name">
                        {entry.winner ? `${names[entry.winner]} won` : "Deadlock"}
                      </span>
                      <span className="log-cell">
                        {entry.moveCount}mv · {formatDuration(entry.duration)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <div className="career-mini">
            <span>
              <Icon name="target" size={14} />
              {career.winRate}% win rate
            </span>
            <span>
              <Icon name="flame" size={14} />
              {career.streak} round streak
            </span>
          </div>
        </aside>
      </div>

      <ResultOverlay
        open={overlayOpen}
        mode={config.mode}
        status={game.status}
        winner={game.winner}
        seats={seats}
        names={names}
        round={game.round}
        config={config}
        moveCount={lastRound?.moveCount ?? game.moves.length}
        duration={lastRound?.duration ?? 0}
        series={game.series}
        confetti={settings.confetti && settings.motion ? game.celebration : 0}
        onNext={() => {
          setResultDismissed(false);
          game.nextRound();
        }}
        onClose={() => setResultDismissed(true)}
        onExit={onExit}
      />

      <ConfirmDialog
        open={confirmReset}
        title="Reset this series?"
        message="The scoreboard, round counter and this match's log will be cleared for the current configuration. Your career record is untouched."
        confirmLabel="Reset scores"
        onConfirm={() => {
          setConfirmReset(false);
          game.resetSeries();
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}

