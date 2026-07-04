import { useEffect, useState } from 'react';
import { Board } from './components/Board';
import { DiceControl } from './components/DiceControl';
import { GameSummaryModal } from './components/GameSummaryModal';
import { PlayerSetup } from './components/PlayerSetup';
import { RollHistoryPanel } from './components/RollHistoryPanel';
import { VerifyRollModal } from './components/VerifyRollModal';
import { useGame } from './game/useGame';
import type { RollEvent } from './types';
import './App.css';

function App() {
  const { session, movableTokenIds, startGame, roll, move, isRolling } = useGame();
  const [verifyingRoll, setVerifyingRoll] = useState<RollEvent | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(null), 2200);
    return () => clearTimeout(t);
  }, [banner]);

  useEffect(() => {
    if (session?.winner) setShowSummary(true);
  }, [session?.winner]);

  if (!session) {
    return <PlayerSetup onStart={startGame} />;
  }

  function handleTokenClick(tokenId: string) {
    const result = move(tokenId);
    if (!result) return;
    if (result.wonGame) {
      setBanner('🏆 Game over — see the summary!');
    } else if (result.capturedTokenIds.length > 0) {
      setBanner('Captured an opponent token!');
    } else if (result.finished) {
      setBanner('Token reached home!');
    }
  }

  const playerNameForRoll = (r: RollEvent) => session.players.find((p) => p.id === r.playerId)?.name ?? 'Unknown';
  const winnerName = session.winner ? session.players.find((p) => p.id === session.winner)?.name : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Fair Dice Ludo</h1>
        {winnerName && <div className="winner-banner">🏆 {winnerName} wins!</div>}
      </header>

      {banner && <div className="toast">{banner}</div>}

      <div className="game-layout">
        <div className="board-wrap">
          <Board tokens={session.tokens} movableTokenIds={movableTokenIds} onTokenClick={handleTokenClick} />
        </div>

        <aside className="side-panel">
          <DiceControl
            session={session}
            isRolling={isRolling}
            hasMovableTokens={movableTokenIds.length > 0}
            onRoll={() => void roll()}
            onVerifyLast={() => {
              const last = session.rollLog[session.rollLog.length - 1];
              if (last) setVerifyingRoll(last);
            }}
          />

          <button type="button" className="link-btn" onClick={() => setShowSummary(true)}>
            Session summary
          </button>

          <RollHistoryPanel session={session} onVerify={setVerifyingRoll} />
        </aside>
      </div>

      {verifyingRoll && (
        <VerifyRollModal roll={verifyingRoll} playerName={playerNameForRoll(verifyingRoll)} onClose={() => setVerifyingRoll(null)} />
      )}

      {showSummary && <GameSummaryModal session={session} onClose={() => setShowSummary(false)} />}
    </div>
  );
}

export default App;
