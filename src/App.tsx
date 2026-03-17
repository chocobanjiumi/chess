import { useEffect, useCallback } from 'react';
import { Arinova } from '@arinova-ai/spaces-sdk';
import type { Square } from 'chess.js';
import { useGameStore } from './stores/gameStore';
import LoginScreen from './components/LoginScreen';
import AgentSelectScreen from './components/AgentSelectScreen';
import ChessBoard from './components/ChessBoard';
import StatusBar from './components/StatusBar';
import MoveHistory from './components/MoveHistory';
import CapturedPieces from './components/CapturedPieces';
import AIThinkingOverlay from './components/AIThinkingOverlay';
import GameOverModal from './components/GameOverModal';
import PromotionModal from './components/PromotionModal';
import { buildChessPrompt, parseAgentMove } from './utils/agentPrompt';
import './app.css';

Arinova.init({ appId: 'chess' });

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const game = useGameStore((s) => s.game);
  const accessToken = useGameStore((s) => s.accessToken);
  const selectedAgent = useGameStore((s) => s.selectedAgent);
  const gameOver = useGameStore((s) => s.gameOver);
  const isAiThinking = useGameStore((s) => s.isAiThinking);
  const fen = useGameStore((s) => s.fen);
  const errorMessage = useGameStore((s) => s.errorMessage);

  const makeAiMove = useCallback(async () => {
    if (!accessToken || !selectedAgent) return;

    const store = useGameStore.getState();
    if (store.game.turn() !== 'b' || store.gameOver) return;

    store.setAiThinking(true);
    store.setErrorMessage(null);

    const currentFen = store.game.fen();
    const verboseMoves = store.game.moves({ verbose: true });
    const legalMovesUci = verboseMoves.map(
      (m) => m.from + m.to + (m.promotion || '')
    );

    const prompt = buildChessPrompt(currentFen, legalMovesUci);

    const attemptMove = async (retryCount: number): Promise<boolean> => {
      try {
        const { response } = await Arinova.agent.chat({
          agentId: selectedAgent.id,
          prompt,
          accessToken,
        });

        const parsed = parseAgentMove(response, legalMovesUci);

        if (parsed.move) {
          const from = parsed.move.substring(0, 2) as Square;
          const to = parsed.move.substring(2, 4) as Square;
          const promotion = parsed.move.length > 4 ? parsed.move[4] : undefined;

          const currentStore = useGameStore.getState();
          const success = currentStore.makeMove(from, to, promotion);
          if (success) {
            useGameStore.getState().checkGameOver();
            return true;
          }
        }

        if (retryCount > 0) {
          return attemptMove(retryCount - 1);
        }

        useGameStore.getState().setErrorMessage(
          parsed.error || 'AI 無法決定走法'
        );
        return false;
      } catch (err) {
        if (retryCount > 0) {
          return attemptMove(retryCount - 1);
        }
        useGameStore.getState().setErrorMessage(
          err instanceof Error ? err.message : 'AI 連線錯誤'
        );
        return false;
      }
    };

    await attemptMove(1);
    useGameStore.getState().setAiThinking(false);
  }, [accessToken, selectedAgent]);

  // Watch for player moves to trigger AI
  useEffect(() => {
    if (
      screen === 'game' &&
      !gameOver &&
      !isAiThinking &&
      game.turn() === 'b'
    ) {
      makeAiMove();
    }
  }, [fen, screen, gameOver, isAiThinking, game, makeAiMove]);

  if (screen === 'login') {
    return <LoginScreen />;
  }

  if (screen === 'agent-select') {
    return <AgentSelectScreen />;
  }

  return (
    <div className="game-screen">
      <StatusBar />
      <div className="game-layout">
        <div className="board-area">
          <div className="board-container">
            <ChessBoard />
            <AIThinkingOverlay />
          </div>
          <CapturedPieces />
          {errorMessage && (
            <div className="error-banner">{errorMessage}</div>
          )}
        </div>
        <div className="side-panel">
          <MoveHistory />
        </div>
      </div>
      <GameOverModal />
      <PromotionModal />
    </div>
  );
}
