import { useState, useEffect } from "react";
import "./App.css";

const WINNING_COMBINATIONS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board) {
  for (const combo of WINNING_COMBINATIONS) {
    const [a, b, c] = combo;

    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], combination: combo };
    }
  }

  return null;
}

function App() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState("X");
  const [winner, setWinner] = useState(null);
  const [winningCells, setWinningCells] = useState([]);
  const [mode, setMode] = useState("computer");
  const [difficulty, setDifficulty] = useState("medium");
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [sound, setSound] = useState(true);
  const [gameOver, setGameOver] = useState(false);

  const isDraw = board.every(Boolean) && !winner;

  function playSound(frequency = 400) {
    if (!sound) return;

    try {
      const audio = new AudioContext();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();

      oscillator.connect(gain);
      gain.connect(audio.destination);

      oscillator.frequency.value = frequency;
      gain.gain.value = 0.08;

      oscillator.start();
      oscillator.stop(audio.currentTime + 0.12);

      oscillator.onended = () => audio.close();
    } catch {
      // Sound is optional.
    }
  }

  function finishGame(result, finalBoard) {
    const winningResult = checkWinner(finalBoard);

    if (winningResult) {
      setWinner(result);
      setWinningCells(winningResult.combination);
      setGameOver(true);

      setScores((prev) => ({
        ...prev,
        [result]: prev[result] + 1,
      }));

      playSound(700);
    } else if (finalBoard.every(Boolean)) {
      setGameOver(true);

      setScores((prev) => ({
        ...prev,
        draws: prev.draws + 1,
      }));

      playSound(250);
    }
  }

  // PLAYER MOVEMENT

  function makeMove(index) {
    if (board[index] || gameOver) return;

    if (mode === "computer" && currentPlayer === "O") return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;

    setBoard(newBoard);
    playSound(450);

    if (checkWinner(newBoard) || newBoard.every(Boolean)) {
      finishGame(currentPlayer, newBoard);
    } else {
      setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
    }
  }

  // COMPUTER AI

  function minimax(cells, isMaximizing) {
    const result = checkWinner(cells);

    if (result?.winner === "O") return 10;
    if (result?.winner === "X") return -10;
    if (cells.every(Boolean)) return 0;

    const available = cells
      .map((cell, index) => cell === null ? index : null)
      .filter((index) => index !== null);

    if (isMaximizing) {
      let best = -Infinity;

      for (const index of available) {
        cells[index] = "O";
        best = Math.max(best, minimax(cells, false));
        cells[index] = null;
      }

      return best;
    } else {
      let best = Infinity;

      for (const index of available) {
        cells[index] = "X";
        best = Math.min(best, minimax(cells, true));
        cells[index] = null;
      }

      return best;
    }
  }

  function getComputerMove(cells) {
    const available = cells
      .map((cell, index) => cell === null ? index : null)
      .filter((index) => index !== null);

    if (difficulty === "easy") {
      return available[Math.floor(Math.random() * available.length)];
    }

    if (difficulty === "medium" && Math.random() < 0.4) {
      return available[Math.floor(Math.random() * available.length)];
    }

    let bestScore = -Infinity;
    let bestMove = available[0];

    for (const index of available) {
      cells[index] = "O";

      const score = minimax(cells, false);

      cells[index] = null;

      if (score > bestScore) {
        bestScore = score;
        bestMove = index;
      }
    }

    return bestMove;
  }

  // COMPUTER TURN

  useEffect(() => {
    if (mode !== "computer" || currentPlayer !== "O" || gameOver) {
      return;
    }

    const timer = setTimeout(() => {
      const newBoard = [...board];
      const move = getComputerMove(newBoard);

      newBoard[move] = "O";

      setBoard(newBoard);
      playSound(550);

      if (checkWinner(newBoard) || newBoard.every(Boolean)) {
        finishGame("O", newBoard);
      } else {
        setCurrentPlayer("X");
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [currentPlayer, board, gameOver, mode]);

  // RESET GAME

  function resetGame() {
    setBoard(Array(9).fill(null));
    setCurrentPlayer("X");
    setWinner(null);
    setWinningCells([]);
    setGameOver(false);
  }

  function resetScores() {
    setScores({ X: 0, O: 0, draws: 0 });
    resetGame();
  }

  function changeMode(newMode) {
    setMode(newMode);
    resetGame();
    setScores({ X: 0, O: 0, draws: 0 });
  }

  // GAME STATUS

  let status = currentPlayer === "X" ? "Your turn!" : "Player O's turn";

  if (winner) {
    status =
      mode === "computer"
        ? winner === "X" ? "🎉 You won!" : "🤖 Computer wins!"
        : `🎉 Player ${winner} wins!`;
  } else if (isDraw) {
    status = "🤝 It's a draw!";
  } else if (currentPlayer === "O" && mode === "computer") {
    status = "🤖 Computer is thinking...";
  } else if (currentPlayer === "O" && mode === "friend") {
    status = "Player O's turn";
  }

  return (
    <div className="game-container">

      <header className="header">
        <div className="logo">
          <span className="logo-icon">✦</span>
          <span>TIC<span className="highlight">TAC</span>TOE</span>
        </div>

        <button
          className="sound-button"
          onClick={() => setSound(!sound)}
        >
          {sound ? "🔊 Sound ON" : "🔇 Sound OFF"}
        </button>
      </header>

      <main className="main-content">

        <div className="heading">
          <p className="eyebrow">THE ULTIMATE BATTLE</p>

          <h1>
            Think <span>Fast.</span>
            <br />
            Play Smart.
          </h1>

          <p className="subtitle">
            Challenge your mind. Outsmart your opponent.
          </p>
        </div>

        {/* GAME MODES */}

        <div className="mode-selector">

          <button
            className={mode === "computer" ? "mode active" : "mode"}
            onClick={() => changeMode("computer")}
          >
            🤖 VS COMPUTER
          </button>

          <button
            className={mode === "friend" ? "mode active" : "mode"}
            onClick={() => changeMode("friend")}
          >
            👥 TWO PLAYERS
          </button>

        </div>

        {/* DIFFICULTY */}

        {mode === "computer" && (
          <div className="difficulty">

            <span>DIFFICULTY:</span>

            {["easy", "medium", "impossible"].map((level) => (
              <button
                key={level}
                className={difficulty === level ? "level selected" : "level"}
                onClick={() => {
                  setDifficulty(level);
                  resetGame();
                }}
              >
                {level.toUpperCase()}
              </button>
            ))}

          </div>
        )}

        {/* SCOREBOARD */}

        <div className="scoreboard">

          <div className={`score-card ${currentPlayer === "X" && !gameOver ? "playing-x" : ""}`}>

            <div className="player-symbol x-symbol">X</div>

            <div className="player-name">
              {mode === "computer" ? "YOU" : "PLAYER X"}
            </div>

            <div className="score">{scores.X}</div>

          </div>

          <div className="draw-card">

            <div className="draw-icon">🤝</div>

            <div className="player-name">DRAWS</div>

            <div className="score">{scores.draws}</div>

          </div>

          <div className={`score-card ${currentPlayer === "O" && !gameOver ? "playing-o" : ""}`}>

            <div className="player-symbol o-symbol">O</div>

            <div className="player-name">
              {mode === "computer" ? "COMPUTER" : "PLAYER O"}
            </div>

            <div className="score">{scores.O}</div>

          </div>

        </div>

        {/* GAME BOARD */}

        <div className="game-panel">

          <div className="game-status" aria-live="polite">

            <span className={`status-dot ${gameOver ? "finished" : ""}`}></span>

            {status}

          </div>

          <div className="board">

            {board.map((cell, index) => (

              <button
                key={index}
                className={`
                  cell
                  ${cell === "X" ? "cell-x" : ""}
                  ${cell === "O" ? "cell-o" : ""}
                  ${winningCells.includes(index) ? "winning-cell" : ""}
                `}
                onClick={() => makeMove(index)}
                disabled={
                  !!cell ||
                  gameOver ||
                  (mode === "computer" && currentPlayer === "O")
                }
                aria-label={`Cell ${index + 1}${cell ? `, ${cell}` : ", empty"}`}
              >

                {cell && (
                  <span className="symbol">{cell}</span>
                )}

              </button>

            ))}

          </div>

          {/* GAME BUTTONS */}

          <div className="game-actions">

            <button className="restart-button" onClick={resetGame}>
              ↻ RESTART GAME
            </button>

            <button className="reset-button" onClick={resetScores}>
              RESET SCORES
            </button>

          </div>

        </div>

        {/* TIP */}

        <div className="game-tip">

          <span>💡</span>

          {mode === "computer"
            ? "Tip: Control the centre and corners to increase your chances of winning!"
            : "Tip: Watch your opponent's moves and block their winning combinations!"}

        </div>

      </main>

      <footer>

        <p>MADE WITH ❤️ BY <span>JABULANI</span></p>

        <p className="footer-small">
          ONE BOARD. TWO PLAYERS. ENDLESS FUN.
        </p>

      </footer>

    </div>
  );
}

export default App;