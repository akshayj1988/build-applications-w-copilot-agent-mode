import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  type: string;
  minutes: number;
  points: number;
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    getJson<{ activities: Activity[] }>('/api/activities')
      .then(({ activities: data }) => {
        if (active) setActivities(data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const status = activities === null && !error ? 'Loading activities...' : undefined;
  const empty = activities?.length === 0 ? 'No activities yet.' : undefined;

  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      status={status}
      error={error ? 'Unable to load activities.' : undefined}
    >
      {activities && activities.length > 0 && (
        <ul>
          {activities.map((activity, index) => (
            <li key={`${activity.type}-${index}`}>
              {activity.type}: {activity.minutes} minutes, {activity.points} points
            </li>
          ))}
        </ul>
      )}
      {empty && <p>{empty}</p>}
    </CapabilityCard>
  );
}
