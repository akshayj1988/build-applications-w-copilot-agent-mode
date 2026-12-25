import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then(({ leaderboard: data }) => {
        if (active) setLeaderboard(data);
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
      title="Leaderboard"
      description="Compare team point totals."
      status={leaderboard === null && !error ? 'Loading leaderboard...' : undefined}
      error={error ? 'Unable to load leaderboard.' : undefined}
    >
      {leaderboard?.length === 0 && <p>No leaderboard scores yet.</p>}
      {leaderboard && leaderboard.length > 0 && (
        <ol>
          {leaderboard.map((entry) => (
            <li key={entry.teamName}>
              {entry.teamName}: {entry.totalPoints} points
            </li>
          ))}
        </ol>
      )}
    </CapabilityCard>
  );
}
