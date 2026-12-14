import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MARKS, emptyBoard } from "./constants";
import { chooseAiMove, computeWinLines, getOutcome, gravityDrop } from "./engine";
import { playSfx } from "./sound";
import { loadSeries, saveSeries } from "./storage";

const MOVE_SFX = { X: "moveX", O: "moveO", T: "moveT", S: "moveS" };

function freshSeries() {
  const series = { draws: 0, round: 1 };
  MARKS.forEach((mark) => {
    series[mark] = 0;
  });
  return series;
}

function starterFor(config, seatList, roundNumber) {
  if (config.mode === "computer") return "X";
  return seatList[(roundNumber - 1) % seatList.length];
}

export function useGame({
  config,
  names,
  seriesKey,
  soundOn,
  reduceMotion,
  onRoundComplete,
}) {
  const size = config.boardSize;
  const seats = useMemo(() => MARKS.slice(0, config.players), [config.players]);
  const humanSeats = useMemo(
    () => (config.mode === "computer" ? seats.filter((mark) => mark === "X") : seats),
    [config.mode, seats],
  );
  const winLines = useMemo(
    () => computeWinLines(size, config.winLength),
    [size, config.winLength],
  );


  const [series, setSeries] = useState(() => ({ ...freshSeries(), ...loadSeries(seriesKey) }));
  const [round, setRound] = useState(() => series.round || 1);
  const [board, setBoard] = useState(() => emptyBoard(size));
  const [turn, setTurn] = useState(() => starterFor(config, seats, series.round || 1));
  const [status, setStatus] = useState("playing");
  const [winner, setWinner] = useState(null);
  const [winningLine, setWinningLine] = useState(null);
  const [moves, setMoves] = useState([]);
  const [rounds, setRounds] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [celebration, setCelebration] = useState(0);

  const startRef = useRef(Date.now());
  const soundRef = useRef(soundOn);
  const onCompleteRef = useRef(onRoundComplete);

  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    onCompleteRef.current = onRoundComplete;
  }, [onRoundComplete]);

  useEffect(() => {
    saveSeries(seriesKey, series);
  }, [seriesKey, series]);

  const settleMove = useCallback(
    (nextBoard, nextMoves, player, activeRound) => {
      const result = getOutcome(nextBoard, winLines, seats, config.rules);

      if (!result) {
        setTurn(seats[(seats.indexOf(player) + 1) % seats.length]);
        playSfx(MOVE_SFX[player] ?? "moveX", soundRef.current);
        return true;
      }

      const elapsed = Date.now() - startRef.current;
      const playerWon = result.winner !== null && humanSeats.includes(result.winner);

      setStatus(result.status);
      setWinner(result.winner);
      setWinningLine(result.line);
      setSeries((previous) => {
        const key = result.winner ?? "draws";
        return {
          ...previous,
          [key]: (previous[key] || 0) + 1,
          round: activeRound,
        };
      });
      setRounds((previous) =>
        [
          {
            id: `${activeRound}-${Date.now()}`,
            round: activeRound,
            winner: result.winner,
            completedBy: result.completedBy,
            status: result.status,
            moveCount: nextMoves.length,
            duration: elapsed,
          },
          ...previous,
        ].slice(0, 24),
      );

      if (result.status === "draw") {
        playSfx("draw", soundRef.current);
      } else {
        playSfx(playerWon ? "win" : "lose", soundRef.current);
        if (playerWon) setCelebration((value) => value + 1);
      }

      if (config.mode === "computer" && onCompleteRef.current) {
        onCompleteRef.current({
          winner: result.winner,
          moves: nextMoves.length,
          duration: elapsed,
          difficulty: config.difficulty,
          name: names.X,
          grid: `${size}×${size}`,
        });
      }

      return true;
    },
    [config, humanSeats, names, seats, size, winLines],
  );

  const applyMove = useCallback(
    (index, mark, currentBoard, currentMoves, activeRound) => {
      let target = index;
      if (config.rules === "gravity") {
        target = gravityDrop(currentBoard, index, size);
      }
      if (target < 0 || currentBoard[target]) return false;

      const nextBoard = [...currentBoard];
      nextBoard[target] = mark;
      const nextMoves = [...currentMoves, { index: target, mark, round: activeRound }];

      setBoard(nextBoard);
      setMoves(nextMoves);
      settleMove(nextBoard, nextMoves, mark, activeRound);
      return true;
    },
    [config.rules, settleMove, size],
  );

  const playMove = useCallback(
    (index) => {
      if (status !== "playing" || thinking) return;
      if (config.mode === "computer" && turn !== "X") return;

      let target = index;
      if (config.rules === "gravity") {
        target = gravityDrop(board, index, size);
        if (target < 0) return;
      }
      if (board[target]) return;

      applyMove(target, turn, board, moves, round);
    },
    [applyMove, board, config.mode, config.rules, moves, round, size, status, thinking, turn],
  );

  // AI seat's turn — a visible think delay keeps the machine feeling deliberate.
  useEffect(() => {
    const isAiSeat = config.mode === "computer" && turn !== "X";
    if (!isAiSeat || status !== "playing") {
      setThinking(false);
      return undefined;
    }

    setThinking(true);
    const base = reduceMotion ? 280 : 560 + Math.random() * 420;
    const extra = config.difficulty === "impossible" ? 280 : config.difficulty === "hard" ? 140 : 0;
    const delay = base + extra;

    const timer = window.setTimeout(() => {
      const move = chooseAiMove(board, {
        winLines,
        size,
        rules: config.rules,
        seats,
        difficulty: config.difficulty,
        aiMark: turn,
      });
      if (move < 0) return;

      const target = config.rules === "gravity" ? gravityDrop(board, move, size) : move;
      if (target < 0) return;

      const nextBoard = [...board];
      nextBoard[target] = turn;
      const nextMoves = [...moves, { index: target, mark: turn, round }];

      setThinking(false);
      setBoard(nextBoard);
      setMoves(nextMoves);
      settleMove(nextBoard, nextMoves, turn, round);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [
    board,
    config,
    moves,
    reduceMotion,
    round,
    seats,
    settleMove,
    size,
    status,
    turn,
    winLines,
  ]);

  const undo = useCallback(() => {
    if (status !== "playing" || thinking || moves.length === 0) return;

    let remaining = moves;
    if (config.mode === "computer") {
      // Roll back every AI move, then the human move that opened the exchange.
      while (remaining.length && remaining[remaining.length - 1].mark !== "X") {
        remaining = remaining.slice(0, -1);
      }
      if (remaining.length) remaining = remaining.slice(0, -1);
    } else {
      remaining = remaining.slice(0, -1);
    }

    const nextBoard = emptyBoard(size);
    remaining.forEach((move) => {
      nextBoard[move.index] = move.mark;
    });

    let nextTurn;
    if (remaining.length === 0) {
      nextTurn = starterFor(config, seats, round);
    } else {
      const lastMark = remaining[remaining.length - 1].mark;
      nextTurn = seats[(seats.indexOf(lastMark) + 1) % seats.length];
    }

    setMoves(remaining);
    setBoard(nextBoard);
    setThinking(false);
    setTurn(nextTurn);
    startRef.current = Date.now();
    playSfx("undo", soundRef.current);
  }, [config, moves, round, seats, size, status, thinking]);

  const resetRound = useCallback(
    (nextRound) => {
      setRound(nextRound);
      setSeries((previous) => ({ ...previous, round: nextRound }));
      setBoard(emptyBoard(size));
      setMoves([]);
      setStatus("playing");
      setWinner(null);
      setWinningLine(null);
      setThinking(false);
      setTurn(starterFor(config, seats, nextRound));
      startRef.current = Date.now();
      playSfx("shuffle", soundRef.current);
    },
    [config, seats, size],
  );

  const restartRound = useCallback(() => {
    // A finished round has already been scored — replaying it would double-count.
    if (status !== "playing") return;
    resetRound(round);
  }, [resetRound, round, status]);

  const nextRound = useCallback(() => resetRound(round + 1), [resetRound, round]);

  const resetSeries = useCallback(() => {
    const fresh = freshSeries();
    setSeries(fresh);
    setRound(1);
    setRounds([]);
    setBoard(emptyBoard(size));
    setMoves([]);
    setStatus("playing");
    setWinner(null);
    setWinningLine(null);
    setThinking(false);
    setTurn(starterFor(config, seats, 1));
    startRef.current = Date.now();
    playSfx("shuffle", soundRef.current);
  }, [config, seats, size]);

  return {
    series,
    round,
    board,
    turn,
    status,
    winner,
    winningLine,
    moves,
    rounds,
    thinking,
    celebration,
    seats,
    humanSeats,
    canUndo: status === "playing" && !thinking && moves.length > 0,
    playMove,
    undo,
    restartRound,
    nextRound,
    resetSeries,
  };
}
