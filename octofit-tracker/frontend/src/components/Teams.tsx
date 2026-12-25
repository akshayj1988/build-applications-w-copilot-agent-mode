import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name: string;
  members: string[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then(({ teams: data }) => {
        if (active) setTeams(data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      status={teams === null && !error ? 'Loading teams...' : undefined}
      error={error ? 'Unable to load teams.' : undefined}
    >
      {teams?.length === 0 && <p>No teams yet.</p>}
      {teams && teams.length > 0 && (
        <ul>
          {teams.map((team) => (
            <li key={team.name}>
              {team.name}: {team.members.length} member{team.members.length === 1 ? '' : 's'}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
