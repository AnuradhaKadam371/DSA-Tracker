import { format, addDays } from 'date-fns';
import { Check } from 'lucide-react';
import { REVISION_DAYS } from '../../constants';

export default function RevisionTimeline({ firstSolvedAt, revisionsDone = [], revisionDays = REVISION_DAYS }) {
  const start = new Date(firstSolvedAt);

  return (
    <div className="relative">
      <div className="absolute top-4 left-0 right-0 h-0.5 bg-border" />
      <div className="flex justify-between relative">
        {revisionDays.map((day) => {
          const done = revisionsDone.includes(day);
          const scheduled = addDays(start, day);
          const isCurrent = !done && revisionsDone.length === revisionDays.indexOf(day);

          return (
            <div key={day} className="flex flex-col items-center gap-2 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center z-10 border-2 transition-all ${
                  done
                    ? 'bg-green-500 border-green-500 text-white'
                    : isCurrent
                    ? 'bg-accent/20 border-accent animate-pulse'
                    : 'bg-card border-border'
                }`}
              >
                {done ? <Check size={14} /> : <span className="text-xs font-medium">D{day}</span>}
              </div>
              <span className="text-xs text-text-secondary text-center">
                {done ? 'Done' : format(scheduled, 'MMM d')}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
