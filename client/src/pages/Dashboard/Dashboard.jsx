import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Flame, BookOpen, CheckCircle, Target, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import PageWrapper from '../../components/layout/PageWrapper';
import StatCard from '../../components/ui/StatCard';
import ProgressRing from '../../components/charts/ProgressRing';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { DifficultyBadge } from '../../components/ui/Badge';
import { analyticsAPI, problemAPI } from '../../api';
import { useAuthStore } from '../../store/authStore';
import { calcReadinessScore } from '../../utils/helpers';
import { formatRelative } from '../../utils/helpers';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { DIFFICULTIES } from '../../constants';

export default function Dashboard() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [quickForm, setQuickForm] = useState({ leetcodeNumber: '', title: '', difficulty: 'Medium' });
  const [showFull, setShowFull] = useState(false);

  const { data: overview, isLoading } = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => analyticsAPI.getOverview().then((r) => r.data.data),
  });

  const { data: todayRevisions } = useQuery({
    queryKey: ['today-revisions'],
    queryFn: () => problemAPI.getToday().then((r) => r.data),
  });

  const { data: upcoming } = useQuery({
    queryKey: ['analytics', 'upcoming'],
    queryFn: () => analyticsAPI.getUpcoming().then((r) => r.data.data),
  });

  const { data: recent } = useQuery({
    queryKey: ['analytics', 'recent'],
    queryFn: () => analyticsAPI.getRecent().then((r) => r.data.data),
  });

  const { data: topics } = useQuery({
    queryKey: ['analytics', 'topics'],
    queryFn: () => analyticsAPI.getTopics().then((r) => r.data.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => problemAPI.create(data),
    onSuccess: () => {
      toast.success('Problem added!');
      queryClient.invalidateQueries({ queryKey: ['problems'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      setQuickForm({ leetcodeNumber: '', title: '', difficulty: 'Medium' });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add problem'),
  });

  const handleQuickAdd = (e) => {
    e.preventDefault();
    createMutation.mutate({
      leetcodeNumber: parseInt(quickForm.leetcodeNumber, 10),
      title: quickForm.title,
      difficulty: quickForm.difficulty,
    });
  };

  if (isLoading) return <PageWrapper><LoadingSpinner /></PageWrapper>;

  const streak = overview?.streak?.current || user?.streak?.current || 0;
  const readinessScore = calcReadinessScore({
    completedProblems: overview?.completedProblems || 0,
    currentStreak: streak,
    topicsCount: topics?.length || 0,
    revisionConsistency: overview?.completionRate || 0,
  });

  const todayCount = todayRevisions?.count || 0;
  const todayList = todayRevisions?.data?.slice(0, 3) || [];

  return (
    <PageWrapper title={`Welcome back, ${user?.username}! 👋`} subtitle="Here's your revision overview">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Flame} label="Current Streak" value={streak} suffix=" days" highlight={streak > 7} />
        <StatCard icon={BookOpen} label="Total Problems" value={overview?.totalProblems || 0} />
        <StatCard icon={CheckCircle} label="Revisions Today" value={overview?.revisionsToday || 0} />
        <StatCard icon={Target} label="Completion Rate" value={overview?.completionRate || 0} suffix="%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Today's Revisions</h3>
            <span className="bg-accent/20 text-accent-light px-3 py-1 rounded-full text-sm font-medium">{todayCount} due</span>
          </div>
          {todayCount === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">🎉</p>
              <p className="font-medium">You're all caught up!</p>
              <p className="text-text-secondary text-sm mt-1">No revisions due today</p>
            </div>
          ) : (
            <div className="space-y-3 mb-4">
              {todayList.map((p) => (
                <div key={p._id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                  <div>
                    <span className="text-xs text-text-secondary">#{p.leetcodeNumber}</span>
                    <p className="font-medium">{p.title}</p>
                    <div className="flex gap-2 mt-1">
                      <DifficultyBadge difficulty={p.difficulty} />
                      {(p.topics || []).slice(0, 2).map((t) => (
                        <span key={t} className="text-xs text-text-secondary">{t}</span>
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-accent">Day {p.currentRevisionInterval}</span>
                </div>
              ))}
            </div>
          )}
          <Link to="/revision">
            <Button className="w-full">Go Revise Now <ArrowRight size={16} /></Button>
          </Link>
        </div>

        <div className="card flex flex-col items-center justify-center">
          <h3 className="font-semibold mb-4 self-start">Interview Readiness</h3>
          <ProgressRing score={readinessScore} />
          <p className="text-sm text-text-secondary mt-4 text-center">
            Based on completions, streak, topics & consistency
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Quick Add Problem</h3>
          <form onSubmit={handleQuickAdd} className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <Input placeholder="LC #" type="number" value={quickForm.leetcodeNumber} onChange={(e) => setQuickForm({ ...quickForm, leetcodeNumber: e.target.value })} required />
              <div className="col-span-2">
                <Input placeholder="Problem title" value={quickForm.title} onChange={(e) => setQuickForm({ ...quickForm, title: e.target.value })} required />
              </div>
            </div>
            <div className="flex gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setQuickForm({ ...quickForm, difficulty: d })}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                    quickForm.difficulty === d ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-secondary'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <Button type="submit" loading={createMutation.isPending} className="w-full">Add Problem</Button>
            <Link to="/problems/add" className="block text-center text-sm text-accent hover:underline">Full Details Form →</Link>
          </form>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Topics Coverage</h3>
          {topics?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topics.slice(0, 6)} layout="vertical">
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={100} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }} />
                <Bar dataKey="value" fill="var(--accent)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-text-secondary text-sm text-center py-8">Add problems to see topic coverage</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Upcoming Revisions (7 days)</h3>
          <div className="flex gap-2">
            {(upcoming || []).map((day) => (
              <div key={day.date} className="flex-1 text-center p-3 bg-secondary rounded-lg">
                <p className="text-lg font-bold text-accent">{day.count}</p>
                <p className="text-xs text-text-secondary">{new Date(day.date).toLocaleDateString('en', { weekday: 'short' })}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {(recent || []).map((a, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span>
                  {a.type === 'added' ? '📚 Added' : '🔄 Revised'} <strong>{a.title}</strong>
                </span>
                <span className="text-text-secondary">{formatRelative(a.date)}</span>
              </div>
            ))}
            {(!recent || recent.length === 0) && (
              <p className="text-text-secondary text-sm text-center py-4">No activity yet</p>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
