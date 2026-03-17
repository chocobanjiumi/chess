import { useEffect, useRef } from 'react';
import { useGameStore } from '../stores/gameStore';

export default function MoveHistory() {
  const moveHistory = useGameStore((s) => s.moveHistory);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [moveHistory]);

  // Group moves in pairs
  const pairs: { num: number; white: string; black?: string }[] = [];
  for (let i = 0; i < moveHistory.length; i += 2) {
    pairs.push({
      num: Math.floor(i / 2) + 1,
      white: moveHistory[i],
      black: moveHistory[i + 1],
    });
  }

  return (
    <div className="move-history">
      <h3 className="panel-title">棋譜</h3>
      <div className="move-list" ref={scrollRef}>
        {pairs.length === 0 && (
          <p className="empty-history">尚未開始</p>
        )}
        {pairs.map((pair, idx) => (
          <div
            key={pair.num}
            className={`move-row ${idx === pairs.length - 1 ? 'current' : ''}`}
          >
            <span className="move-number">{pair.num}.</span>
            <span className="move-white">{pair.white}</span>
            <span className="move-black">{pair.black ?? ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
