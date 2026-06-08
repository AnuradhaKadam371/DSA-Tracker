import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { PartyPopper } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { DifficultyBadge, TagBadge } from '../../components/ui/Badge';
import ReviewModal from '../../components/problems/ReviewModal';
import { problemAPI } from '../../api';
import { useUIStore } from '../../store/uiStore';
import { DIFFICULTIES } from '../../constants';

export default function RevisionPage() {
  const [difficulty, setDifficulty] = useState('');
  const [topic, setTopic] = useState('');
  const { openReviewModal } = useUIStore();

  const { data, isLoading } = useQuery({
    queryKey: ['today-revisions'],
    queryFn: () => problemAPI.getToday().then((r) => r.data),
  });

  let problems = data?.data || [];
  if (difficulty) problems = problems.filter((p) => p.difficulty === difficulty);
  if (topic) problems = problems.filter((p) => (p.topics || []).includes(topic));

  const allTopics = [...new Set((data?.data || []).flatMap((p) => p.topics || []))];

  return (
    <PageWrapper
      title={`Today's Revisions — ${format(new Date(), 'MMMM d, yyyy')}`}
      subtitle={`${problems.length} problem${problems.length !== 1 ? 's' : ''} due for revision`}
    >
      <ReviewModal />

      {problems.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="input-field w-auto">
            <option value="">All Difficulties</option>
            {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={topic} onChange={(e) => setTopic(e.target.value)} className="input-field w-auto">
            <option value="">All Topics</option>
            {allTopics.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      )}

      {isLoading ? (
        <LoadingSpinner />
      ) : problems.length === 0 ? (
        <EmptyState
          icon={PartyPopper}
          title="You're all caught up! 🎉"
          description="No revisions due today. Add more problems to keep the streak going."
          action={<a href="/problems/add" className="btn-primary">Add Problem</a>}
        />
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {problems.map((p) => (
              <motion.div
                key={p._id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100, backgroundColor: 'rgba(34,197,94,0.1)' }}
                className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-text-secondary">#{p.leetcodeNumber}</span>
                    <DifficultyBadge difficulty={p.difficulty} />
                    <span className="text-xs bg-accent/10 text-accent-light px-2 py-0.5 rounded-full">
                      Day {p.currentRevisionInterval} Revision
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg">{p.title}</h3>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {(p.topics || []).map((t) => <TagBadge key={t}>{t}</TagBadge>)}
                  </div>
                </div>
                <Button onClick={() => openReviewModal(p)}>Revise</Button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </PageWrapper>
  );
}
