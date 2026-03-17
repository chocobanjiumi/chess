import { useGameStore } from '../stores/gameStore';

export default function StatusBar() {
  const user = useGameStore((s) => s.user);
  const selectedAgent = useGameStore((s) => s.selectedAgent);
  const game = useGameStore((s) => s.game);
  const isAiThinking = useGameStore((s) => s.isAiThinking);
  const gameOver = useGameStore((s) => s.gameOver);

  const turn = game.turn();
  const isCheck = game.isCheck();

  let statusText = '';
  if (gameOver) {
    statusText = '遊戲結束';
  } else if (isAiThinking) {
    statusText = 'AI 思考中...';
  } else if (isCheck) {
    statusText = turn === 'w' ? '你被將軍了！' : 'AI 被將軍！';
  } else {
    statusText = turn === 'w' ? '你的回合' : 'AI 的回合';
  }

  return (
    <div className="status-bar">
      <div className="player-info player-white">
        <span className="player-piece">♔</span>
        <span className="player-name">{user?.name ?? 'Player'}</span>
        {turn === 'w' && !gameOver && <span className="turn-indicator active" />}
      </div>
      <div className="status-text">{statusText}</div>
      <div className="player-info player-black">
        {turn === 'b' && !gameOver && <span className="turn-indicator active" />}
        <span className="player-name">{selectedAgent?.name ?? 'AI'}</span>
        <span className="player-piece">♚</span>
      </div>
    </div>
  );
}
