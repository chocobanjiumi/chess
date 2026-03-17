import { create } from 'zustand';
import { Chess } from 'chess.js';
import type { Square } from 'chess.js';
import type { AgentInfo, ArinovaUser } from '@arinova-ai/spaces-sdk';

export type Screen = 'login' | 'agent-select' | 'game';

export interface GameResult {
  winner: 'player' | 'ai' | 'draw';
  reason: string;
}

export interface PendingPromotion {
  from: string;
  to: string;
}

interface GameState {
  screen: Screen;
  accessToken: string | null;
  user: ArinovaUser | null;
  selectedAgent: AgentInfo | null;
  agents: AgentInfo[];
  game: Chess;
  fen: string;
  selectedSquare: string | null;
  legalMoves: string[];
  isAiThinking: boolean;
  gameOver: boolean;
  gameResult: GameResult | null;
  moveHistory: string[];
  capturedByPlayer: string[];
  capturedByAi: string[];
  pendingPromotion: PendingPromotion | null;
  playerColor: 'w';
  lastMove: { from: string; to: string } | null;
  errorMessage: string | null;

  // Actions
  setScreen: (screen: Screen) => void;
  setAuth: (user: ArinovaUser, accessToken: string, agents: AgentInfo[]) => void;
  setSelectedAgent: (agent: AgentInfo) => void;
  selectSquare: (square: Square | null) => void;
  makeMove: (from: Square, to: Square, promotion?: string) => boolean;
  setAiThinking: (thinking: boolean) => void;
  setPendingPromotion: (pending: PendingPromotion | null) => void;
  setErrorMessage: (msg: string | null) => void;
  checkGameOver: () => void;
  resetGame: () => void;
}

function getPieceSymbol(type: string, color: string): string {
  const pieces: Record<string, Record<string, string>> = {
    w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
    b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
  };
  return pieces[color]?.[type] ?? '';
}

export { getPieceSymbol };

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'login',
  accessToken: null,
  user: null,
  selectedAgent: null,
  agents: [],
  game: new Chess(),
  fen: new Chess().fen(),
  selectedSquare: null,
  legalMoves: [],
  isAiThinking: false,
  gameOver: false,
  gameResult: null,
  moveHistory: [],
  capturedByPlayer: [],
  capturedByAi: [],
  pendingPromotion: null,
  playerColor: 'w',
  lastMove: null,
  errorMessage: null,

  setScreen: (screen) => set({ screen }),

  setAuth: (user, accessToken, agents) =>
    set({ user, accessToken, agents, screen: 'agent-select' }),

  setSelectedAgent: (agent) => set({ selectedAgent: agent, screen: 'game' }),

  selectSquare: (square: Square | null) => {
    const { game } = get();
    if (!square) {
      set({ selectedSquare: null, legalMoves: [] });
      return;
    }
    const piece = game.get(square);
    if (piece && piece.color === 'w') {
      const moves = game.moves({ square, verbose: true });
      const destinations = moves.map((m) => m.to);
      set({ selectedSquare: square, legalMoves: destinations });
    } else {
      set({ selectedSquare: null, legalMoves: [] });
    }
  },

  makeMove: (from: Square, to: Square, promotion?: string) => {
    const { game, moveHistory, capturedByPlayer, capturedByAi } = get();
    const targetPiece = game.get(to);
    const movingPiece = game.get(from);

    try {
      const result = game.move({ from, to, promotion });
      if (!result) return false;

      const newCapturedByPlayer = [...capturedByPlayer];
      const newCapturedByAi = [...capturedByAi];

      if (targetPiece) {
        if (movingPiece && movingPiece.color === 'w') {
          newCapturedByPlayer.push(getPieceSymbol(targetPiece.type, targetPiece.color));
        } else {
          newCapturedByAi.push(getPieceSymbol(targetPiece.type, targetPiece.color));
        }
      }

      // Handle en passant capture
      if (result.flags.includes('e') && movingPiece) {
        if (movingPiece.color === 'w') {
          newCapturedByPlayer.push(getPieceSymbol('p', 'b'));
        } else {
          newCapturedByAi.push(getPieceSymbol('p', 'w'));
        }
      }

      set({
        fen: game.fen(),
        moveHistory: [...moveHistory, result.san],
        selectedSquare: null,
        legalMoves: [],
        lastMove: { from, to },
        capturedByPlayer: newCapturedByPlayer,
        capturedByAi: newCapturedByAi,
        pendingPromotion: null,
      });
      return true;
    } catch {
      return false;
    }
  },

  setAiThinking: (thinking) => set({ isAiThinking: thinking }),

  setPendingPromotion: (pending) => set({ pendingPromotion: pending }),

  setErrorMessage: (msg) => set({ errorMessage: msg }),

  checkGameOver: () => {
    const { game } = get();
    if (game.isGameOver()) {
      let result: GameResult;
      if (game.isCheckmate()) {
        // The side whose turn it is has been checkmated
        result = {
          winner: game.turn() === 'w' ? 'ai' : 'player',
          reason: '將殺',
        };
      } else if (game.isStalemate()) {
        result = { winner: 'draw', reason: '和棋（逼和）' };
      } else if (game.isDraw()) {
        result = { winner: 'draw', reason: '和棋' };
      } else {
        result = { winner: 'draw', reason: '遊戲結束' };
      }
      set({ gameOver: true, gameResult: result });
    }
  },

  resetGame: () => {
    const newGame = new Chess();
    set({
      game: newGame,
      fen: newGame.fen(),
      selectedSquare: null,
      legalMoves: [],
      isAiThinking: false,
      gameOver: false,
      gameResult: null,
      moveHistory: [],
      capturedByPlayer: [],
      capturedByAi: [],
      pendingPromotion: null,
      lastMove: null,
      errorMessage: null,
    });
  },
}));
