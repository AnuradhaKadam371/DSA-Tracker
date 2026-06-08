import { addDays } from '../utils/helpers.js';

export const DEFAULT_REVISION_DAYS = [1, 3, 7, 15, 30, 60];

export const computeNextRevisionDate = (firstSolvedAt, revisionDays, revisionsDone = []) => {
  const remaining = revisionDays.filter((d) => !revisionsDone.includes(d));
  if (remaining.length === 0) return null;
  const nextDay = Math.min(...remaining);
  return addDays(firstSolvedAt, nextDay);
};

export const getCurrentRevisionInterval = (firstSolvedAt, revisionDays, revisionsDone = []) => {
  const remaining = revisionDays.filter((d) => !revisionsDone.includes(d));
  if (remaining.length === 0) return null;
  return Math.min(...remaining);
};

export const scheduleProblem = (firstSolvedAt, revisionDays = DEFAULT_REVISION_DAYS) => {
  const nextRevisionDate = computeNextRevisionDate(firstSolvedAt, revisionDays, []);
  return { revisionDays, revisionsDone: [], nextRevisionDate, isCompleted: false };
};

export const completeRevision = (problem, interval) => {
  const revisionsDone = [...(problem.revisionsDone || []), interval];
  const remaining = problem.revisionDays.filter((d) => !revisionsDone.includes(d));

  if (remaining.length === 0) {
    return {
      revisionsDone,
      nextRevisionDate: null,
      isCompleted: true,
      status: 'completed',
    };
  }

  const nextRevisionDate = computeNextRevisionDate(
    problem.firstSolvedAt,
    problem.revisionDays,
    revisionsDone
  );

  return {
    revisionsDone,
    nextRevisionDate,
    isCompleted: false,
    status: problem.status === 'archived' ? 'archived' : 'active',
  };
};
