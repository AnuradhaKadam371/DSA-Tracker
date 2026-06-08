import { useQuery } from '@tanstack/react-query';
import { Flame } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import PageWrapper from '../../components/layout/PageWrapper';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import HeatmapChart from '../../components/charts/HeatmapChart';
import { analyticsAPI } from '../../api';

const COLORS = ['#7c3aed', '#2563eb', '#16a34a', '#ea580c', '#db2777', '#0891b2', '#eab308', '#ef4444'];

export default function Analytics() {
  const { data: streak, isLoading: s1 } = useQuery({ queryKey: ['analytics', 'streak'], queryFn: () => analyticsAPI.getStreak().then((r) => r.data.data) });
  const { data: heatmap, isLoading: s2 } = useQuery({ queryKey: ['analytics', 'heatmap'], queryFn: () => analyticsAPI.getHeatmap().then((r) => r.data.data) });
  const { data: topics } = useQuery({ queryKey: ['analytics', 'topics'], queryFn: () => analyticsAPI.getTopics().then((r) => r.data.data) });
  const { data: difficulty } = useQuery({ queryKey: ['analytics', 'difficulty'], queryFn: () => analyticsAPI.getDifficulty().then((r) => r.data.data) });
  const { data: monthly } = useQuery({ queryKey: ['analytics', 'monthly'], queryFn: () => analyticsAPI.getMonthly().then((r) => r.data.data) });
  const { data: health } = useQuery({ queryKey: ['analytics', 'revision-health'], queryFn: () => analyticsAPI.getRevisionHealth().then((r) => r.data.data) });
  const { data: records } = useQuery({ queryKey: ['analytics', 'records'], queryFn: () => analyticsAPI.getRecords().then((r) => r.data.data) });

  if (s1 || s2) return <PageWrapper><LoadingSpinner /></PageWrapper>;

  const tooltipStyle = { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 };

  return (
    <PageWrapper title="Analytics" subtitle="Track your progress and revision health">
      <div className="card mb-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <Flame size={32} className={`text-orange-400 ${(streak?.current || 0) > 7 ? 'animate-fire-flicker' : ''}`} />
            <div>
              <p className="text-3xl font-bold">{streak?.current || 0} days</p>
              <p className="text-sm text-text-secondary">Current Streak</p>
            </div>
          </div>
          <div className="border-l border-border pl-6">
            <p className="text-xl font-bold">{streak?.longest || 0} days</p>
            <p className="text-sm text-text-secondary">Longest Streak</p>
          </div>
          {!streak?.activeToday && (
            <p className="text-sm text-yellow-400 ml-auto">⚠️ Solve or revise 1 problem today to maintain your streak</p>
          )}
        </div>
      </div>

      <div className="card mb-6">
        <h3 className="font-semibold mb-4">Activity Heatmap</h3>
        <HeatmapChart data={heatmap || []} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Topics Breakdown</h3>
          {topics?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={topics.slice(0, 8)}>
                <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} angle={-30} textAnchor="end" height={60} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-text-secondary text-sm text-center py-8">No data yet</p>}
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Difficulty Split</h3>
          {difficulty?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={difficulty} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3}>
                  {difficulty.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-text-secondary text-sm text-center py-8">No data yet</p>}
        </div>
      </div>

      <div className="card mb-6">
        <h3 className="font-semibold mb-4">Monthly Trend</h3>
        {monthly?.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthly}>
              <XAxis dataKey="month" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="count" stroke="var(--accent)" strokeWidth={2} dot={{ fill: 'var(--accent)' }} />
            </LineChart>
          </ResponsiveContainer>
        ) : <p className="text-text-secondary text-sm text-center py-8">No data yet</p>}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card text-center border-l-4 border-l-red-500">
          <p className="text-2xl font-bold text-red-400">{health?.overdue || 0}</p>
          <p className="text-sm text-text-secondary">Overdue</p>
        </div>
        <div className="card text-center border-l-4 border-l-yellow-500">
          <p className="text-2xl font-bold text-yellow-400">{health?.dueToday || 0}</p>
          <p className="text-sm text-text-secondary">Due Today</p>
        </div>
        <div className="card text-center border-l-4 border-l-blue-500">
          <p className="text-2xl font-bold text-blue-400">{health?.dueThisWeek || 0}</p>
          <p className="text-sm text-text-secondary">Due This Week</p>
        </div>
        <div className="card text-center border-l-4 border-l-green-500">
          <p className="text-2xl font-bold text-green-400">{health?.completedAll || 0}</p>
          <p className="text-sm text-text-secondary">All Completed</p>
        </div>
      </div>

      {records && (
        <div className="card">
          <h3 className="font-semibold mb-4">Personal Records</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-center">
            <div><p className="text-xl font-bold">{records.mostProblemsInDay}</p><p className="text-xs text-text-secondary">Most in a Day</p></div>
            <div><p className="text-xl font-bold">{records.longestStreak}</p><p className="text-xs text-text-secondary">Best Streak</p></div>
            <div><p className="text-xl font-bold">{records.fastestRevisionMinutes || '—'} min</p><p className="text-xs text-text-secondary">Fastest Revision</p></div>
            <div><p className="text-xl font-bold">{records.totalHoursSpent}h</p><p className="text-xs text-text-secondary">Total Time</p></div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
