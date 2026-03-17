import { useState } from 'react';
import { Arinova } from '@arinova-ai/spaces-sdk';
import { useGameStore } from '../stores/gameStore';

export default function LoginScreen() {
  const setAuth = useGameStore((s) => s.setAuth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const { user, accessToken, agents } = await Arinova.connect({ timeout: 10000 });
      setAuth(user, accessToken, agents);
    } catch (err) {
      setError(err instanceof Error ? err.message : '連線失敗');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="chess-decoration">♚ ♛ ♜ ♝ ♞ ♟</div>
        <h1 className="game-title">西洋棋</h1>
        <div className="chess-decoration">♔ ♕ ♖ ♗ ♘ ♙</div>
        <p className="subtitle">與 AI 對弈的西洋棋遊戲</p>
        <button
          className="login-button"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? '連線中...' : 'Login with Arinova'}
        </button>
        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}
