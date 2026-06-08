import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, LayoutGrid, List, ChevronLeft, ChevronRight } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import ProblemCard from '../../components/problems/ProblemCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { DifficultyBadge } from '../../components/ui/Badge';
import { problemAPI } from '../../api';
import { getRevisionProgress, formatDate } from '../../utils/helpers';
import { DIFFICULTIES } from '../../constants';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BookOpen } from 'lucide-react';

export default function ProblemList() {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('dateAdded');
  const [view, setView] = useState('grid');
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['problems', { search, difficulty, status, sortBy, page }],
    queryFn: () =>
      search
        ? problemAPI.search(search).then((r) => ({ data: r.data.data, total: r.data.data.length, hasMore: false }))
        : problemAPI.getAll({ difficulty, status, sortBy, page, limit: 20 }).then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => problemAPI.delete(id),
    onSuccess: () => {
      toast.success('Problem deleted');
      queryClient.invalidateQueries({ queryKey: ['problems'] });
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (id) => problemAPI.update(id, { status: 'archived' }),
    onSuccess: () => {
      toast.success('Problem archived');
      queryClient.invalidateQueries({ queryKey: ['problems'] });
    },
  });

  const problems = data?.data || [];
  const totalPages = Math.ceil((data?.total || 0) / 20);

  return (
    <PageWrapper title="My Problems" subtitle={`${data?.total || 0} problems tracked`}>
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by title or LeetCode number..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="input-field w-auto">
            <option value="">All Difficulties</option>
            {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field w-auto">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-field w-auto">
            <option value="dateAdded">Date Added</option>
            <option value="nextRevision">Next Revision</option>
            <option value="leetcodeNumber">LeetCode #</option>
            <option value="difficulty">Difficulty</option>
          </select>
          <div className="flex border border-border rounded-lg overflow-hidden">
            <button onClick={() => setView('grid')} className={`p-2 ${view === 'grid' ? 'bg-accent/20 text-accent' : 'text-text-secondary'}`}><LayoutGrid size={18} /></button>
            <button onClick={() => setView('table')} className={`p-2 ${view === 'table' ? 'bg-accent/20 text-accent' : 'text-text-secondary'}`}><List size={18} /></button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : problems.length === 0 ? (
        <EmptyState icon={BookOpen} title="No problems yet" description="Start tracking your DSA journey by adding your first problem." action={<Link to="/problems/add" className="btn-primary">Add Problem</Link>} />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {problems.map((p) => (
            <ProblemCard key={p._id} problem={p} onArchive={archiveMutation.mutate} onDelete={(id) => { if (confirm('Delete this problem?')) deleteMutation.mutate(id); }} />
          ))}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-text-secondary border-b border-border">
                <th className="text-left py-3 px-2">#</th>
                <th className="text-left py-3 px-2">Title</th>
                <th className="text-left py-3 px-2">Difficulty</th>
                <th className="text-left py-3 px-2 hidden md:table-cell">Topics</th>
                <th className="text-left py-3 px-2 hidden lg:table-cell">Added</th>
                <th className="text-left py-3 px-2">Next Revision</th>
                <th className="text-left py-3 px-2">Progress</th>
              </tr>
            </thead>
            <tbody>
              {problems.map((p) => {
                const prog = getRevisionProgress(p.revisionsDone, p.revisionDays);
                return (
                  <tr key={p._id} className="border-b border-border/50 hover:bg-secondary/50">
                    <td className="py-3 px-2 font-mono text-text-secondary">{p.leetcodeNumber}</td>
                    <td className="py-3 px-2"><Link to={`/problems/${p._id}`} className="hover:text-accent font-medium">{p.title}</Link></td>
                    <td className="py-3 px-2"><DifficultyBadge difficulty={p.difficulty} /></td>
                    <td className="py-3 px-2 hidden md:table-cell text-text-secondary">{(p.topics || []).slice(0, 2).join(', ')}</td>
                    <td className="py-3 px-2 hidden lg:table-cell text-text-secondary">{formatDate(p.createdAt)}</td>
                    <td className="py-3 px-2 text-text-secondary">{p.isCompleted ? '✓ Done' : formatDate(p.nextRevisionDate)}</td>
                    <td className="py-3 px-2">{prog.done}/{prog.total}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary p-2"><ChevronLeft size={18} /></button>
          <span className="text-sm text-text-secondary">Page {page} of {totalPages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={!data?.hasMore} className="btn-secondary p-2"><ChevronRight size={18} /></button>
        </div>
      )}
    </PageWrapper>
  );
}
