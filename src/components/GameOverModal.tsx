import { useGameStore } from '../stores/gameStore';

export default function GameOverModal() {
  const gameOver = useGameStore((s) => s.gameOver);
  const gameResult = useGameStore((s) => s.gameResult);
  const resetGame = useGameStore((s) => s.resetGame);

  if (!gameOver || !gameResult) return null;

  const resultText =
    gameResult.winner === 'player'
      ? '你贏了！'
      : gameResult.winner === 'ai'
        ? '你輸了'
        : '和棋';

  const resultClass =
    gameResult.winner === 'player'
      ? 'win'
      : gameResult.winner === 'ai'
        ? 'lose'
        : 'draw';

  return (
    <div className="modal-overlay">
      <div className={`game-over-modal ${resultClass}`}>
        <h2 className="result-text">{resultText}</h2>
        <p className="result-reason">{gameResult.reason}</p>
        <button className="play-again-btn" onClick={resetGame}>
          再來一局
        </button>
      </div>
    </div>
  );
}
