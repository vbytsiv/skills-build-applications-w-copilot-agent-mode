import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  const { userId, teamId, type, minutes } = (input ?? {}) as { userId?: string; teamId?: string; type?: string; minutes?: number };
  if (!userId || !teamId || !type || typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw Object.assign(new Error('userId, teamId, type, and a positive minutes value are required'), { status: 400 });
  }
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw Object.assign(new Error('userId and teamId must be valid identifiers'), { status: 400 });
  }
  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user || !team) {
    throw Object.assign(new Error('Referenced user or team does not exist'), { status: 404 });
  }
  const activity = await Activity.create({
    user: user._id,
    team: team._id,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toJSON();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  const { name, mascot, members } = (input ?? {}) as { name?: string; mascot?: string; members?: string[] };
  if (!name || !mascot) {
    throw Object.assign(new Error('name and mascot are required'), { status: 400 });
  }
  const memberIds = Array.isArray(members) ? members : [];
  if (memberIds.some((memberId) => !mongoose.isValidObjectId(memberId))) {
    throw Object.assign(new Error('members must contain valid identifiers'), { status: 400 });
  }
  const team = await Team.create({ name, mascot, members: memberIds });
  return team.toJSON();
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    { $sort: { totalPoints: -1 } },
  ]);
  const teams = await Team.find({ _id: { $in: totals.map((entry) => entry._id) } }).lean();
  const teamNameById = new Map(teams.map((team) => [team._id.toString(), team.name]));
  return totals.map((entry, index) => ({
    teamId: entry._id.toString(),
    teamName: teamNameById.get(entry._id.toString()) ?? 'Unknown team',
    totalPoints: entry.totalPoints,
    rank: index + 1,
  }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail });
  if (!user) {
    throw Object.assign(new Error(`No user found for email ${userEmail}`), { status: 404 });
  }
  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const workouts = await Workout.find().lean();
  const matching = workouts.filter((workout) => workout.focus === user.fitnessGoal);
  const rest = workouts.filter((workout) => workout.focus !== user.fitnessGoal);
  return [...matching, ...rest].map((workout) => ({
    ...workout,
    reason: recentActivity
      ? `Matches your ${user.fitnessGoal} goal and recent ${recentActivity.type} activity.`
      : `Matches your ${user.fitnessGoal} goal based on your activity profile.`,
  }));
}

export { User };
