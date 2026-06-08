import { useMemo } from 'react';
import { format, parseISO } from 'date-fns';

export default function HeatmapChart({ data = [] }) {
  const { weeks, maxCount } = useMemo(() => {
    const map = {};
    data.forEach((d) => { map[d.date] = d; });
    const max = Math.max(...data.map((d) => d.count), 1);

    const weeksArr = [];
    let currentWeek = [];

    const startDate = data.length > 0 ? parseISO(data[0].date) : new Date();
    const dayOfWeek = startDate.getDay();
    for (let i = 0; i < dayOfWeek; i++) currentWeek.push(null);

    data.forEach((d) => {
      currentWeek.push(d);
      if (currentWeek.length === 7) {
        weeksArr.push(currentWeek);
        currentWeek = [];
      }
    });
    if (currentWeek.length) weeksArr.push(currentWeek);

    return { weeks: weeksArr, maxCount: max };
  }, [data]);

  const getColor = (count) => {
    if (!count) return 'var(--border)';
    const intensity = count / maxCount;
    if (intensity < 0.25) return 'color-mix(in srgb, var(--accent) 25%, var(--bg-secondary))';
    if (intensity < 0.5) return 'color-mix(in srgb, var(--accent) 50%, var(--bg-secondary))';
    if (intensity < 0.75) return 'color-mix(in srgb, var(--accent) 75%, var(--bg-secondary))';
    return 'var(--accent)';
  };

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 min-w-max">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day, di) => (
              <div
                key={di}
                className="w-3 h-3 rounded-sm transition-all hover:ring-1 hover:ring-accent cursor-pointer"
                style={{ backgroundColor: day ? getColor(day.count) : 'transparent' }}
                title={
                  day
                    ? `${format(parseISO(day.date), 'MMM d, yyyy')} — ${day.problemsAdded || 0} added, ${day.revisionsCompleted || 0} revisions`
                    : ''
                }
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-3 text-xs text-text-secondary">
        <span>Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map((i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: i === 0 ? 'var(--border)' : getColor(i * maxCount) }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
