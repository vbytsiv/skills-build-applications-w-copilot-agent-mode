import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Activity = { type: string; minutes: number; points: number };
type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; activities: Activity[] };

export default function Activities() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => { if (!cancelled) setState({ status: 'ready', activities: data.activities }); })
      .catch(() => { if (!cancelled) setState({ status: 'error', message: 'Unable to load activities.' }); });
    return () => { cancelled = true; };
  }, []);

  return (
    <CapabilityCard title="Activities" description="Track student activity minutes and points.">
      {state.status === 'loading' && <p role="status">Loading activities…</p>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      {state.status === 'ready' && state.activities.length === 0 && <p>No activities yet.</p>}
      {state.status === 'ready' && state.activities.length > 0 && (
        <ul className="list-group">
          {state.activities.map((activity, index) => (
            <li className="list-group-item" key={index}>{activity.type} — {activity.minutes} min — {activity.points} pts</li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
