import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

function loadLeaderboard() {
  return getJson<Record<string, LeaderboardEntry[]>>('/api/leaderboard');
}

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardEntry>
      title="Leaderboard"
      description="Compare team point totals."
      load={loadLeaderboard}
      dataKey="leaderboard"
      emptyText="No rankings or scores available."
      renderItem={(entry) => `${entry.rank}. ${entry.teamName}: ${entry.totalPoints} points`}
    />
  );
}
