import { formatDistanceToNow, format, parseISO } from 'date-fns';

export const formatRelative = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const formatDate = (date, fmt = 'MMM d, yyyy') => {
  if (!date) return '';
  return format(new Date(date), fmt);
};

export const calcReadinessScore = ({ completedProblems, currentStreak, topicsCount, revisionConsistency }) => {
  const score = Math.min(
    100,
    Math.round(
      (completedProblems * 0.4 +
        currentStreak * 2 +
        topicsCount * 2 +
        revisionConsistency * 0.2) /
        1
    )
  );
  return Math.min(100, score);
};

export const getScoreColor = (score) => {
  if (score < 40) return '#ef4444';
  if (score < 70) return '#eab308';
  return '#22c55e';
};

export const getPasswordStrength = (password) => {
  if (!password) return { level: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { level: 33, label: 'Weak', color: '#ef4444' };
  if (score <= 3) return { level: 66, label: 'Fair', color: '#eab308' };
  return { level: 100, label: 'Strong', color: '#22c55e' };
};

export const downloadJSON = (data, filename) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const getRevisionProgress = (revisionsDone = [], revisionDays = [1, 3, 7, 15, 30, 60]) => ({
  done: revisionsDone.length,
  total: revisionDays.length,
  percent: Math.round((revisionsDone.length / revisionDays.length) * 100),
});
