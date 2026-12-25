import { CapabilityCard } from './CapabilityCard.js';

type Workout = { title: string; reason?: string };

export default function Workouts() {
  return (
    <CapabilityCard<Workout>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      path="/api/workouts/suggestions/mona%40example.com"
      dataKey="suggestions"
      emptyText="No workout suggestions available."
      renderItem={(workout) => `${workout.title}${workout.reason ? ` - ${workout.reason}` : ''}`}
    />
  );
}
