import { useState } from "react";
import { cellCenter } from "../game/constants";
import { gravityDrop } from "../game/engine";
import Mark from "./Mark";

function WinLine({ line, size }) {
  if (!line) return null;

  const [sx, sy] = cellCenter(line[0], size);
  const [ex, ey] = cellCenter(line[line.length - 1], size);

  // Stretch the stroke slightly past the outer cell centres so it reads as a
  // full strike-through even with board gaps in play.
  const dx = ex - sx;
  const dy = ey - sy;
  const length = Math.hypot(dx, dy) || 1;
  const reach = 10 / size;
  const x1 = sx - (dx / length) * reach;
  const y1 = sy - (dy / length) * reach;
  const x2 = ex + (dx / length) * reach;
  const y2 = ey + (dy / length) * reach;

  return (
    <svg className="win-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="triad-win-line" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--x)" />
          <stop offset="100%" stopColor="var(--o)" />
        </linearGradient>
      </defs>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="url(#triad-win-line)"
        pathLength="100"
        className="win-line-stroke"
      />
    </svg>
  );
}

export default function Board({
  board,
  size,
  rules,
  onPlay,
  disabled,
  winningLine,
  turn,
  lastMove,
  thinking,
}) {
  const [hoverIndex, setHoverIndex] = useState(-1);
  const gravity = rules === "gravity";
  const dense = size >= 5;

  const hoverColumn = gravity ? hoverIndex % size : -1;
  const columnOpen = gravity && hoverIndex >= 0 && !board[hoverColumn];
  const landingIndex =
    gravity && columnOpen ? gravityDrop(board, hoverIndex, size) : -1;

  const cellDisabled = (index) => {
    if (gravity) {
      // Any click in a column drops to the lowest open cell; top filled = full.
      return disabled || Boolean(board[index % size]);
    }
    return disabled || Boolean(board[index]);
  };

  const showPreview = (index) => {
    if (disabled || board[index]) return false;
    if (!gravity) return hoverIndex === index;
    return columnOpen && index % size === hoverColumn && index === landingIndex;
  };

  return (
    <div className={`board-wrap ${thinking ? "is-thinking" : ""}`}>
      <div
        className={`board ${dense ? "board--dense" : ""}`}
        style={{ "--n": size }}
        onMouseLeave={() => setHoverIndex(-1)}
        role="group"
        aria-label={`Tic tac toe board, ${size} by ${size}`}
      >
        {board.map((cell, index) => {
          const column = index % size;
          const isWinning = Boolean(winningLine?.includes(index));
          const isLast = lastMove === index;
          const columnHot = gravity && columnOpen && column === hoverColumn;

          return (
            <button
              key={index}
              type="button"
              className={[
                "cell",
                cell ? "is-filled" : "",
                cell ? "cell--" + cell.toLowerCase() : "",
                isWinning ? "is-winning" : "",
                isLast ? "is-last" : "",
                columnHot ? "is-column" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onPlay(index)}
              onMouseEnter={() => setHoverIndex(index)}
              onFocus={() => setHoverIndex(index)}
              disabled={cellDisabled(index)}
              aria-label={
                cell
                  ? `Cell ${index + 1}, taken by ${cell}`
                  : gravity
                    ? `Column ${column + 1}, empty`
                    : `Cell ${index + 1}, empty`
              }
            >
              <span className="cell-id" aria-hidden="true">
                {index + 1}
              </span>

              {cell ? (
                <Mark mark={cell} animate />
              ) : showPreview(index) ? (
                <span className="cell-preview" aria-hidden="true">
                  <Mark mark={turn} />
                </span>
              ) : null}

              {isWinning ? <span className="cell-flare" aria-hidden="true" /> : null}
            </button>
          );
        })}

        <WinLine line={winningLine} size={size} />
      </div>
    </div>
  );
}
