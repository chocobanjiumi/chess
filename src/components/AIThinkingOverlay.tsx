import { useGameStore } from '../stores/gameStore';

export default function AIThinkingOverlay() {
  const isAiThinking = useGameStore((s) => s.isAiThinking);

  if (!isAiThinking) return null;

  return (
    <div className="ai-thinking-overlay">
      <div className="thinking-content">
        <span className="thinking-text">思考中</span>
        <span className="thinking-dots">
          <span className="dot">.</span>
          <span className="dot">.</span>
          <span className="dot">.</span>
        </span>
      </div>
    </div>
  );
}
