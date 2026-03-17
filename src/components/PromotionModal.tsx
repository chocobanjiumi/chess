import type { Square } from 'chess.js';
import { useGameStore, getPieceSymbol } from '../stores/gameStore';

const PROMOTION_PIECES = [
  { type: 'q', label: 'Queen' },
  { type: 'r', label: 'Rook' },
  { type: 'b', label: 'Bishop' },
  { type: 'n', label: 'Knight' },
] as const;

export default function PromotionModal() {
  const pendingPromotion = useGameStore((s) => s.pendingPromotion);
  const makeMove = useGameStore((s) => s.makeMove);
  const checkGameOver = useGameStore((s) => s.checkGameOver);
  const setPendingPromotion = useGameStore((s) => s.setPendingPromotion);

  if (!pendingPromotion) return null;

  const handleSelect = (promotionType: string) => {
    const success = makeMove(
      pendingPromotion.from as Square,
      pendingPromotion.to as Square,
      promotionType
    );
    if (success) {
      checkGameOver();
    } else {
      setPendingPromotion(null);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="promotion-modal">
        <h3>升變</h3>
        <p>選擇要升變的棋子</p>
        <div className="promotion-choices">
          {PROMOTION_PIECES.map(({ type, label }) => (
            <button
              key={type}
              className="promotion-piece-btn"
              onClick={() => handleSelect(type)}
              title={label}
            >
              {getPieceSymbol(type, 'w')}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
