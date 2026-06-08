import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Edit, Save } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Button from '../../components/ui/Button';
import { DifficultyBadge, TagBadge } from '../../components/ui/Badge';
import RevisionTimeline from '../../components/problems/RevisionTimeline';
import { problemAPI } from '../../api';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function ProblemDetail() {
  const { id } = useParams();
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['problem', id],
    queryFn: () => problemAPI.getOne(id).then((r) => r.data.data),
  });

  const updateMutation = useMutation({
    mutationFn: (updates) => problemAPI.update(id, updates),
    onSuccess: () => {
      toast.success('Problem updated');
      queryClient.invalidateQueries({ queryKey: ['problem', id] });
      setEditing(false);
    },
  });

  if (isLoading) return <PageWrapper><LoadingSpinner /></PageWrapper>;
  if (!data?.problem) return <PageWrapper><p>Problem not found</p></PageWrapper>;

  const { problem, revisionHistory } = data;

  const startEdit = () => {
    setEditForm({ title: problem.title, keyPoints: problem.keyPoints, codeSnippet: problem.codeSnippet, mistakeNote: problem.mistakeNote });
    setEditing(true);
  };

  return (
    <PageWrapper>
      <div className="max-w-4xl space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-sm text-text-secondary font-mono">#{problem.leetcodeNumber}</span>
            {editing ? (
              <input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} className="input-field text-xl font-bold mt-1" />
            ) : (
              <h1 className="text-2xl font-bold mt-1">{problem.title}</h1>
            )}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <DifficultyBadge difficulty={problem.difficulty} />
              {(problem.topics || []).map((t) => <TagBadge key={t}>{t}</TagBadge>)}
              {(problem.companies || []).map((c) => <span key={c} className="text-xs text-text-secondary border border-border px-2 py-0.5 rounded-full">{c}</span>)}
            </div>
          </div>
          <div className="flex gap-2">
            <a href={problem.leetcodeUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary flex items-center gap-2">
              <ExternalLink size={16} /> LeetCode
            </a>
            {editing ? (
              <Button onClick={() => updateMutation.mutate(editForm)} loading={updateMutation.isPending}><Save size={16} /> Save</Button>
            ) : (
              <Button variant="secondary" onClick={startEdit}><Edit size={16} /> Edit</Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="card text-center"><p className="text-xs text-text-secondary">First Solved</p><p className="font-medium">{formatDate(problem.firstSolvedAt)}</p></div>
          <div className="card text-center"><p className="text-xs text-text-secondary">Time Taken</p><p className="font-medium">{problem.timeTaken || '—'} min</p></div>
          <div className="card text-center"><p className="text-xs text-text-secondary">Rating</p><p className="font-medium">{problem.rating ? `${problem.rating}/5` : '—'}</p></div>
          <div className="card text-center"><p className="text-xs text-text-secondary">Language</p><p className="font-medium">{problem.language}</p></div>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Revision Timeline</h3>
          <RevisionTimeline firstSolvedAt={problem.firstSolvedAt} revisionsDone={problem.revisionsDone} revisionDays={problem.revisionDays} />
        </div>

        {problem.keyPoints && (
          <div className="card">
            <h3 className="font-semibold mb-3">Key Points</h3>
            {editing ? (
              <textarea value={editForm.keyPoints} onChange={(e) => setEditForm({ ...editForm, keyPoints: e.target.value })} className="input-field h-40" />
            ) : (
              <div className="prose prose-invert max-w-none text-sm" dangerouslySetInnerHTML={{ __html: problem.keyPoints }} />
            )}
          </div>
        )}

        {problem.codeSnippet && (
          <div className="card">
            <h3 className="font-semibold mb-3">Code Snippet</h3>
            {editing ? (
              <textarea value={editForm.codeSnippet} onChange={(e) => setEditForm({ ...editForm, codeSnippet: e.target.value })} className="input-field font-mono h-48" />
            ) : (
              <pre className="bg-secondary rounded-lg p-4 font-mono text-sm overflow-x-auto">{problem.codeSnippet}</pre>
            )}
          </div>
        )}

        {problem.mistakeNote && (
          <div className="card">
            <h3 className="font-semibold mb-2">Mistake Note</h3>
            <p className="text-text-secondary text-sm">{problem.mistakeNote}</p>
            {problem.mistakeType && problem.mistakeType !== 'None' && (
              <span className="inline-block mt-2 text-xs bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full">{problem.mistakeType}</span>
            )}
          </div>
        )}

        {revisionHistory?.length > 0 && (
          <div className="card overflow-x-auto">
            <h3 className="font-semibold mb-4">Revision History</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-text-secondary border-b border-border">
                  <th className="text-left py-2">Date</th>
                  <th className="text-left py-2">Interval</th>
                  <th className="text-left py-2">Quality</th>
                  <th className="text-left py-2">Time</th>
                  <th className="text-left py-2">Note</th>
                </tr>
              </thead>
              <tbody>
                {revisionHistory.map((r) => (
                  <tr key={r._id} className="border-b border-border/50">
                    <td className="py-2">{formatDate(r.revisedAt)}</td>
                    <td className="py-2">Day {r.revisionInterval}</td>
                    <td className="py-2">{r.quality ? `${r.quality}/5` : '—'}</td>
                    <td className="py-2">{r.timeTaken ? `${r.timeTaken} min` : '—'}</td>
                    <td className="py-2 text-text-secondary">{r.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Link to="/problems" className="text-accent hover:underline text-sm">← Back to Problems</Link>
      </div>
    </PageWrapper>
  );
}
