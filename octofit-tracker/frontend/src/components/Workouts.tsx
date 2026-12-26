import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Workout = { title: string; reason?: string };

function loadWorkouts() {
  return getJson<Record<string, Workout[]>>('/api/workouts/suggestions/mona%40example.com');
}

export default function Workouts() {
  return (
    <CapabilityCard<Workout>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      load={loadWorkouts}
      dataKey="suggestions"
      emptyText="No workout suggestions available."
      renderItem={(workout) => `${workout.title}${workout.reason ? ` - ${workout.reason}` : ''}`}
    />
  );
}
