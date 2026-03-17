import type { Square } from 'chess.js';
import { useGameStore, getPieceSymbol } from '../stores/gameStore';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export default function ChessBoard() {
  const game = useGameStore((s) => s.game);
  const selectedSquare = useGameStore((s) => s.selectedSquare);
  const legalMoves = useGameStore((s) => s.legalMoves);
  const lastMove = useGameStore((s) => s.lastMove);
  const isAiThinking = useGameStore((s) => s.isAiThinking);
  const selectSquare = useGameStore((s) => s.selectSquare);
  const makeMove = useGameStore((s) => s.makeMove);
  const setPendingPromotion = useGameStore((s) => s.setPendingPromotion);
  const checkGameOver = useGameStore((s) => s.checkGameOver);
  const gameOver = useGameStore((s) => s.gameOver);

  const handleSquareClick = (square: Square) => {
    if (isAiThinking || gameOver) return;
    if (game.turn() !== 'w') return;

    // If clicking a legal move destination
    if (selectedSquare && legalMoves.includes(square)) {
      // Check for pawn promotion
      const piece = game.get(selectedSquare as Square);
      if (
        piece &&
        piece.type === 'p' &&
        piece.color === 'w' &&
        square[1] === '8'
      ) {
        setPendingPromotion({ from: selectedSquare, to: square });
        return;
      }

      const success = makeMove(selectedSquare as Square, square);
      if (success) {
        checkGameOver();
      }
      return;
    }

    // Select a piece
    const piece = game.get(square);
    if (piece && piece.color === 'w') {
      selectSquare(square);
    } else {
      selectSquare(null);
    }
  };

  const isKingInCheck = game.isCheck();
  const currentTurnColor = game.turn();
  let kingSquare: string | null = null;
  if (isKingInCheck) {
    // Find the king that's in check
    for (const file of FILES) {
      for (const rank of RANKS) {
        const sq = (file + rank) as Square;
        const p = game.get(sq);
        if (p && p.type === 'k' && p.color === currentTurnColor) {
          kingSquare = sq;
          break;
        }
      }
      if (kingSquare) break;
    }
  }

  return (
    <div className="chess-board-wrapper">
      <div className="chess-board">
        {RANKS.map((rank) =>
          FILES.map((file) => {
            const square = (file + rank) as Square;
            const piece = game.get(square);
            const isLight =
              (FILES.indexOf(file) + RANKS.indexOf(rank)) % 2 === 0;
            const isSelected = selectedSquare === square;
            const isLegalMove = legalMoves.includes(square);
            const isLastMove =
              lastMove !== null &&
              (lastMove.from === square || lastMove.to === square);
            const isCheck = kingSquare === square;
            const hasPiece = piece !== null;

            let className = 'square';
            className += isLight ? ' light' : ' dark';
            if (isSelected) className += ' selected';
            if (isLastMove) className += ' last-move';
            if (isCheck) className += ' in-check';
            if (isLegalMove) className += hasPiece ? ' capturable' : ' legal-move';

            return (
              <div
                key={square}
                className={className}
                onClick={() => handleSquareClick(square)}
                data-square={square}
              >
                {piece && (
                  <span className="piece">
                    {getPieceSymbol(piece.type, piece.color)}
                  </span>
                )}
                {isLegalMove && !hasPiece && <div className="move-dot" />}
                {/* Rank labels on left edge */}
                {file === 'a' && (
                  <span className="coord-label rank-label">{rank}</span>
                )}
                {/* File labels on bottom edge */}
                {rank === '1' && (
                  <span className="coord-label file-label">{file}</span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
