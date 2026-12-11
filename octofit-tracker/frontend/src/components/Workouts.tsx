import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

// No user-selection UI exists yet, so suggestions are shown for the seeded demo user.
const SEEDED_USER_EMAIL = 'mona@example.com';

type Suggestion = { title: string; reason: string; focus?: string };
type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; suggestions: Suggestion[] };

export default function Workouts() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    getJson<{ suggestions: Suggestion[] }>(`/api/workouts/suggestions/${encodeURIComponent(SEEDED_USER_EMAIL)}`)
      .then((data) => { if (!cancelled) setState({ status: 'ready', suggestions: data.suggestions }); })
      .catch(() => { if (!cancelled) setState({ status: 'error', message: 'Unable to load workout suggestions.' }); });
    return () => { cancelled = true; };
  }, []);

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      {state.status === 'loading' && <p role="status">Loading workout suggestions…</p>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      {state.status === 'ready' && state.suggestions.length === 0 && <p>No workout suggestions yet.</p>}
      {state.status === 'ready' && state.suggestions.length > 0 && (
        <ul className="list-group">
          {state.suggestions.map((suggestion, index) => (
            <li className="list-group-item" key={index}>
              <strong>{suggestion.title}</strong>
              <p className="mb-0">{suggestion.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
