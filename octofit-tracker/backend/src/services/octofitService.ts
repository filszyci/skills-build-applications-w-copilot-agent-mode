import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function badRequest(message: string): never {
  throw Object.assign(new Error(message), { status: 400 });
}

function notFound(message: string): never {
  throw Object.assign(new Error(message), { status: 404 });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    badRequest('Invalid activity');
  }

  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };

  if (
    typeof userId !== 'string' ||
    typeof teamId !== 'string' ||
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(teamId) ||
    typeof type !== 'string' ||
    type.trim() === '' ||
    typeof minutes !== 'number' ||
    !Number.isInteger(minutes) ||
    minutes < 1
  ) {
    badRequest('Invalid activity');
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);

  if (!user || !team) {
    badRequest('User or team not found');
  }

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') {
    badRequest('Invalid team');
  }

  const { name, mascot, members } = input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };

  if (
    typeof name !== 'string' ||
    name.trim() === '' ||
    typeof mascot !== 'string' ||
    mascot.trim() === '' ||
    (members !== undefined && !Array.isArray(members))
  ) {
    badRequest('Invalid team');
  }

  const memberIds = (members as unknown[] | undefined)?.map((member) => {
    if (typeof member !== 'string' || !mongoose.Types.ObjectId.isValid(member)) {
      badRequest('Invalid team member');
    }
    return member;
  }) ?? [];

  const existingMembers = await User.find({ _id: { $in: memberIds } }).select('_id').lean();
  if (existingMembers.length !== memberIds.length) {
    badRequest('Team member not found');
  }

  const team = await Team.create({ name: name.trim(), mascot: mascot.trim(), members: memberIds });
  await User.updateMany({ _id: { $in: memberIds } }, { $set: { team: team._id } });
  return team;
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    {
      $group: {
        _id: '$team',
        totalPoints: { $sum: '$points' },
      },
    },
  ]);

  const teams = await Team.find({ _id: { $in: totals.map((entry) => entry._id) } }).lean();
  const teamNames = new Map(teams.map((team) => [team._id.toString(), team.name]));

  return totals
    .map((entry) => ({
      teamName: teamNames.get(entry._id.toString()) ?? 'Unknown team',
      totalPoints: entry.totalPoints,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    notFound('User not found');
  }

  const activities = await Activity.find({ user: user._id }).lean();
  const activityTypes = activities.map((activity) => activity.type.toLowerCase());
  const goal = user.fitnessGoal.toLowerCase();
  let focus = goal;

  if (activityTypes.some((type) => type.includes('strength'))) {
    focus = 'strength';
  } else if (activityTypes.some((type) => type.includes('run') || type.includes('cycle') || type.includes('endurance'))) {
    focus = 'endurance';
  } else if (goal) {
    focus = goal;
  }

  const workouts = await Workout.find({ focus }).lean();
  return workouts.map((workout) => ({
    ...workout,
    reason: `Matched to your ${focus} activity pattern and fitness goal`,
  }));
}

export { User };
