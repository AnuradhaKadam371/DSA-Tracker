import { getDifficultyBadge } from '../../constants';

export function DifficultyBadge({ difficulty }) {
  return <span className={getDifficultyBadge(difficulty)}>{difficulty}</span>;
}

export function TagBadge({ children }) {
  return (
    <span className="bg-accent/10 text-accent-light border border-accent/20 px-2 py-0.5 rounded-full text-xs">
      {children}
    </span>
  );
}
