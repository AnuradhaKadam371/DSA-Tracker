import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Flame } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { leaderboardAPI } from '../../api';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/helpers';

const medals = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const [tab, setTab] = useState('problems');
  const { user } = useAuthStore();

  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ['leaderboard', tab],
    queryFn: () =>
      tab === 'streak'
        ? leaderboardAPI.getStreak().then((r) => r.data.data)
        : leaderboardAPI.getAll().then((r) => r.data.data),
  });

  const { data: myRank } = useQuery({
    queryKey: ['leaderboard', 'my-rank'],
    queryFn: () => leaderboardAPI.getMyRank().then((r) => r.data.data),
  });

  const inTop50 = leaderboard?.some((u) => u._id === user?._id);

  return (
    <PageWrapper title="Leaderboard" subtitle="Top performers in the DSA community">
      <div className="flex gap-2 mb-6">
        {[
          { id: 'problems', label: 'By Total Problems' },
          { id: 'streak', label: 'By Current Streak' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? 'bg-accent text-white' : 'bg-secondary text-text-secondary hover:text-text-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-text-secondary border-b border-border">
                <th className="text-left py-3 px-3">Rank</th>
                <th className="text-left py-3 px-3">User</th>
                <th className="text-left py-3 px-3">Problems</th>
                <th className="text-left py-3 px-3">Streak</th>
                <th className="text-left py-3 px-3 hidden sm:table-cell">Completion</th>
                <th className="text-left py-3 px-3 hidden md:table-cell">Joined</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard?.map((u, i) => (
                <tr
                  key={u._id}
                  className={`border-b border-border/50 ${u._id === user?._id ? 'bg-accent/10' : 'hover:bg-secondary/50'}`}
                >
                  <td className="py-3 px-3 font-bold">{i < 3 ? medals[i] : `#${u.rank}`}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent font-semibold text-xs">
                        {u.username?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium">{u.username}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">{u.totalProblems}</td>
                  <td className="py-3 px-3 flex items-center gap-1">
                    <Flame size={14} className="text-orange-400" /> {u.streak}
                  </td>
                  <td className="py-3 px-3 hidden sm:table-cell">{u.completionRate}%</td>
                  <td className="py-3 px-3 hidden md:table-cell text-text-secondary">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {myRank && !inTop50 && (
        <div className="card mt-4 border border-accent/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent font-semibold text-xs">
                {user?.username?.[0]?.toUpperCase()}
              </div>
              <span className="font-medium">{user?.username} (You)</span>
            </div>
            <div className="text-right">
              <p className="font-bold">Your Rank: #{tab === 'streak' ? myRank.rankByStreak : myRank.rankByProblems}</p>
              <p className="text-xs text-text-secondary">{myRank.totalProblems} problems · {myRank.streak} streak</p>
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
