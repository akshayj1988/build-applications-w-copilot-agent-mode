import { isValidObjectId } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };

  if (
    typeof userId !== 'string'
    || !isValidObjectId(userId)
    || typeof teamId !== 'string'
    || !isValidObjectId(teamId)
    || typeof type !== 'string'
    || type.trim().length === 0
    || typeof minutes !== 'number'
    || !Number.isFinite(minutes)
    || minutes <= 0
  ) {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  const [userExists, teamExists] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!userExists || !teamExists) {
    throw Object.assign(new Error('Activity references an unknown user or team'), { status: 404 });
  }

  return Activity.create({
    user: userId,
    team: teamId,
    type,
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
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const { name, mascot, members } = input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };

  if (
    typeof name !== 'string'
    || name.trim().length === 0
    || typeof mascot !== 'string'
    || mascot.trim().length === 0
    || (members !== undefined && !Array.isArray(members))
  ) {
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const memberIds = members ?? [];
  if (memberIds.some((member) => typeof member !== 'string' || !isValidObjectId(member))) {
    throw Object.assign(new Error('Invalid team member'), { status: 400 });
  }

  const existingMembers = await Promise.all(
    memberIds.map((member) => User.exists({ _id: member })),
  );
  if (existingMembers.some((member) => !member)) {
    throw Object.assign(new Error('Team references an unknown member'), { status: 404 });
  }

  return Team.create({ name, mascot, members: memberIds });
}

export async function getLeaderboard() {
  const [teams, activityTotals] = await Promise.all([
    Team.find().lean(),
    Activity.aggregate<{ _id: { toString(): string }; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);

  const totalsByTeam = new Map(
    activityTotals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]),
  );

  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totalsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const recentActivity = await Activity.findOne({ user: user._id })
    .sort({ occurredAt: -1 })
    .lean();
  const focusCandidates = [user.fitnessGoal, recentActivity?.type]
    .filter((focus): focus is string => typeof focus === 'string');

  const workouts = await Workout.find({ focus: { $in: focusCandidates } }).lean();
  return workouts
    .sort((left, right) =>
      focusCandidates.indexOf(left.focus) - focusCandidates.indexOf(right.focus))
    .map((workout) => {
      const matchesGoal = workout.focus === user.fitnessGoal;
      const matchesActivity = workout.focus === recentActivity?.type;
      const reason = matchesGoal
        ? `Matches your ${user.fitnessGoal} fitness goal${matchesActivity ? ` and recent ${recentActivity?.type} activity` : ''}.`
        : `Matches your recent ${recentActivity?.type} activity.`;

      return { ...workout, reason };
    });
}

export { User };
