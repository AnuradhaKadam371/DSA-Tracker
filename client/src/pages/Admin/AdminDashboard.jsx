import { useQuery } from '@tanstack/react-query';
import { Users, Activity, BookOpen, RotateCcw } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import PageWrapper from '../../components/layout/PageWrapper';
import StatCard from '../../components/ui/StatCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { adminAPI } from '../../api';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => adminAPI.getStats().then((r) => r.data.data),
  });

  const { data: growth } = useQuery({
    queryKey: ['admin', 'growth'],
    queryFn: () => adminAPI.getGrowth().then((r) => r.data.data),
  });

  const { data: topUsers } = useQuery({
    queryKey: ['admin', 'top-users'],
    queryFn: () => adminAPI.getTopUsers().then((r) => r.data.data),
  });

  const { data: activity } = useQuery({
    queryKey: ['admin', 'activity'],
    queryFn: () => adminAPI.getActivity().then((r) => r.data.data),
  });

  if (isLoading) return <PageWrapper title="Admin Dashboard"><LoadingSpinner /></PageWrapper>;

  const tooltipStyle = { background: 'var(--bg-card)', border: '1px solid var(--border)' };

  return (
    <PageWrapper title="Admin Dashboard" subtitle="Platform overview and health metrics">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard icon={Users} label="Total Users" value={stats?.totalUsers || 0} />
        <StatCard icon={Activity} label="DAU" value={stats?.dau || 0} />
        <StatCard icon={Activity} label="MAU" value={stats?.mau || 0} />
        <StatCard icon={BookOpen} label="Total Problems" value={stats?.totalProblems || 0} />
        <StatCard icon={RotateCcw} label="Total Revisions" value={stats?.totalRevisions || 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h3 className="font-semibold mb-4">User Growth</h3>
          {growth?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={growth}>
                <XAxis dataKey="month" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="count" stroke="var(--accent)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : <p className="text-text-secondary text-sm text-center py-8">No growth data</p>}
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Daily Active Users (30 days)</h3>
          {activity?.dailyActivity?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={activity.dailyActivity}>
                <XAxis dataKey="date" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="dau" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-text-secondary text-sm text-center py-8">No activity data</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Top 10 Active Users</h3>
          <div className="space-y-2">
            {topUsers?.map((u, i) => (
              <div key={u._id} className="flex items-center justify-between p-2 bg-secondary rounded-lg text-sm">
                <span>#{i + 1} {u.username}</span>
                <span className="text-text-secondary">{u.totalProblems} problems · {u.streak?.current || 0} streak</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Platform Health</h3>
          <div className="space-y-4">
            <div className="flex justify-between"><span className="text-text-secondary">Users with streak &gt; 7</span><span className="font-bold">{stats?.streakOver7Percent || 0}%</span></div>
            <div className="flex justify-between"><span className="text-text-secondary">Avg problems per user</span><span className="font-bold">{stats?.avgProblemsPerUser || 0}</span></div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
