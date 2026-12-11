import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Entry = { teamName: string; totalPoints: number; rank: number };
type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; leaderboard: Entry[] };

export default function Leaderboard() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    getJson<{ leaderboard: Entry[] }>('/api/leaderboard')
      .then((data) => { if (!cancelled) setState({ status: 'ready', leaderboard: data.leaderboard }); })
      .catch(() => { if (!cancelled) setState({ status: 'error', message: 'Unable to load leaderboard rankings.' }); });
    return () => { cancelled = true; };
  }, []);

  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals.">
      {state.status === 'loading' && <p role="status">Loading leaderboard…</p>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      {state.status === 'ready' && state.leaderboard.length === 0 && <p>No leaderboard rankings yet.</p>}
      {state.status === 'ready' && state.leaderboard.length > 0 && (
        <ol className="list-group list-group-numbered">
          {state.leaderboard.map((entry) => (
            <li className="list-group-item" key={entry.rank}>{entry.teamName} — {entry.totalPoints} pts</li>
          ))}
        </ol>
      )}
    </CapabilityCard>
  );
}
