import { useEffect } from "react";
import { formatDuration, formatGrid, formatRound } from "../game/constants";
import Confetti from "./Confetti";
import Icon from "./Icon";
import Mark from "./Mark";

export default function ResultOverlay({
  open,
  mode,
  status,
  winner,
  seats,
  names,
  round,
  config,
  moveCount,
  duration,
  series,
  confetti,
  onNext,
  onClose,
  onExit,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);

  if (!open) return null;

  const isDraw = status === "draw";
  const local = mode === "local";
  const isMisere = config.rules === "misere";
  const humanWon = !isDraw && seats[0] === winner;
  const winnerName = winner ? names[winner] : null;

  const tone = isDraw ? "draw" : local || humanWon ? "win" : "loss";
  const title = isDraw
    ? "Deadlock"
    : local
      ? `${winnerName} wins`
      : humanWon
        ? "Victory"
        : "Defeat";

  const ruleTag =
    config.rules === "gravity"
      ? "gravity stack"
      : isMisere
        ? "reverse rules"
        : `${formatGrid(config.boardSize)} grid`;

  const subtitle = isDraw
    ? "The grid filled with no line completed. The series stays wide open — run it back."
    : local
      ? isMisere
        ? "A line fell at the worst possible moment. Bragging rights secured anyway."
        : "Bragging rights secured. At least until the next round."
      : humanWon
        ? isMisere
          ? "You never blinked first. The trap closed exactly as planned."
          : "The grid bends to you. Every lane closed exactly on time."
        : isMisere
          ? "The engine held its nerve longest. Study the log, adjust, take the next one."
          : "NOVA sealed every lane. Review the log, adjust, and take the next one.";

  return (
    <div className="result-layer">
      <div className="result-scrim" onClick={onClose} aria-hidden="true" />

      {confetti > 0 ? <Confetti burst={confetti} /> : null}

      <div
        className={`result-card result-card--${tone}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
      >
        <button type="button" className="result-close" onClick={onClose} aria-label="Close result">
          <Icon name="close" />
        </button>

        <span className="result-kicker">
          Round {formatRound(round)} · {mode === "computer" ? `${config.difficulty} ai` : "local"} · {ruleTag}
        </span>

        <div className="result-emblem" aria-hidden="true">
          <span className="result-emblem-ring" />
          {isDraw ? (
            <span className="result-emblem-draw">
              <Mark mark={seats[0]} />
              <Mark mark={seats[1] ?? "O"} />
            </span>
          ) : (
            <Mark mark={winner} />
          )}
        </div>

        <h2 id="result-title" className={`result-title ${local ? "is-name" : ""}`}>
          {title}
        </h2>
        <p className="result-copy">{subtitle}</p>

        <div className="result-figures">
          <div>
            <span>Moves</span>
            <strong>{String(moveCount).padStart(2, "0")}</strong>
          </div>
          <div>
            <span>Time</span>
            <strong>{formatDuration(duration)}</strong>
          </div>
          <div>
            <span>Series</span>
            <strong>{seats.map((mark) => series[mark] ?? 0).join("·")}</strong>
          </div>
        </div>

        <div className="result-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={onNext}>
            Next round
            <Icon name="arrowRight" />
          </button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            View board
          </button>
        </div>

        <button type="button" className="result-exit" onClick={onExit}>
          <Icon name="arrowLeft" size={14} /> Change mode
        </button>
      </div>
    </div>
  );
}
