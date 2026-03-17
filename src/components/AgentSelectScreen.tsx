import { useGameStore } from '../stores/gameStore';

export default function AgentSelectScreen() {
  const agents = useGameStore((s) => s.agents);
  const setSelectedAgent = useGameStore((s) => s.setSelectedAgent);

  return (
    <div className="agent-select-screen">
      <h2 className="agent-select-title">選擇對手</h2>
      <p className="agent-select-subtitle">選擇一個 AI Agent 作為你的對手</p>
      <div className="agent-grid">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="agent-card"
            onClick={() => setSelectedAgent(agent)}
          >
            <div className="agent-avatar">
              {agent.avatarUrl ? (
                <img src={agent.avatarUrl} alt={agent.name} />
              ) : (
                <div className="agent-avatar-placeholder">♟</div>
              )}
            </div>
            <h3 className="agent-name">{agent.name}</h3>
            {agent.description && (
              <p className="agent-description">{agent.description}</p>
            )}
          </div>
        ))}
        {agents.length === 0 && (
          <p className="no-agents-text">沒有可用的 Agent，請先在 Arinova 建立一個。</p>
        )}
      </div>
    </div>
  );
}
