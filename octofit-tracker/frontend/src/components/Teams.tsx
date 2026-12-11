import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Team = { name: string; mascot?: string; members: string[] };
type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; teams: Team[] };

export default function Teams() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => { if (!cancelled) setState({ status: 'ready', teams: data.teams }); })
      .catch(() => { if (!cancelled) setState({ status: 'error', message: 'Unable to load teams.' }); });
    return () => { cancelled = true; };
  }, []);

  return (
    <CapabilityCard title="Teams" description="Manage teams and members.">
      {state.status === 'loading' && <p role="status">Loading teams…</p>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      {state.status === 'ready' && state.teams.length === 0 && <p>No teams yet.</p>}
      {state.status === 'ready' && state.teams.length > 0 && (
        <ul className="list-group">
          {state.teams.map((team, index) => (
            <li className="list-group-item" key={index}>
              <strong>{team.name}</strong>{team.mascot ? ` (${team.mascot})` : ''} — {team.members.length} member{team.members.length === 1 ? '' : 's'}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
