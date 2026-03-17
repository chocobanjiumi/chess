import { useGameStore } from '../stores/gameStore';

export default function CapturedPieces() {
  const capturedByPlayer = useGameStore((s) => s.capturedByPlayer);
  const capturedByAi = useGameStore((s) => s.capturedByAi);

  return (
    <div className="captured-pieces">
      <div className="captured-row">
        <span className="captured-label">你吃的:</span>
        <span className="captured-list">
          {capturedByPlayer.length > 0
            ? capturedByPlayer.join(' ')
            : '-'}
        </span>
      </div>
      <div className="captured-row">
        <span className="captured-label">AI 吃的:</span>
        <span className="captured-list">
          {capturedByAi.length > 0
            ? capturedByAi.join(' ')
            : '-'}
        </span>
      </div>
    </div>
  );
}
