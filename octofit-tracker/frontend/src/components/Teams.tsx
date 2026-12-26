import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Team = { name: string; members?: string[] };

function loadTeams() {
  return getJson<Record<string, Team[]>>('/api/teams');
}

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      load={loadTeams}
      dataKey="teams"
      emptyText="No teams available."
      renderItem={(team) => `${team.name}${team.members?.length ? ` - ${team.members.join(', ')}` : ''}`}
    />
  );
}
