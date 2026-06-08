import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Edit, Archive, Trash2, ExternalLink } from 'lucide-react';
import { DifficultyBadge, TagBadge } from '../ui/Badge';
import { getRevisionProgress } from '../../utils/helpers';
import { formatDate } from '../../utils/helpers';

export default function ProblemCard({ problem, onArchive, onDelete }) {
  const progress = getRevisionProgress(problem.revisionsDone, problem.revisionDays);

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`card group relative border-l-4 ${
        problem.difficulty === 'Easy' ? 'border-l-green-500' :
        problem.difficulty === 'Medium' ? 'border-l-yellow-500' : 'border-l-red-500'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <span className="text-xs text-text-secondary font-mono">#{problem.leetcodeNumber}</span>
          <Link to={`/problems/${problem._id}`} className="block font-semibold hover:text-accent transition-colors line-clamp-1">
            {problem.title}
          </Link>
        </div>
        <DifficultyBadge difficulty={problem.difficulty} />
      </div>

      <div className="flex flex-wrap gap-1 mb-3">
        {(problem.topics || []).slice(0, 3).map((t) => <TagBadge key={t}>{t}</TagBadge>)}
        {(problem.topics || []).length > 3 && (
          <span className="text-xs text-text-secondary">+{problem.topics.length - 3}</span>
        )}
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-xs text-text-secondary mb-1">
          <span>Revision Progress</span>
          <span>{progress.done}/{progress.total}</span>
        </div>
        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
          <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${progress.percent}%` }} />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-text-secondary">
        {problem.isCompleted ? (
          <span className="text-green-400 font-medium">Completed ✓</span>
        ) : (
          <span>Next: {formatDate(problem.nextRevisionDate, 'MMM d')}</span>
        )}
        <a href={problem.leetcodeUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
          <ExternalLink size={14} />
        </a>
      </div>

      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
        <Link to={`/problems/${problem._id}`} className="p-1.5 bg-secondary rounded-lg hover:bg-accent/20">
          <Edit size={14} />
        </Link>
        {onArchive && (
          <button onClick={() => onArchive(problem._id)} className="p-1.5 bg-secondary rounded-lg hover:bg-yellow-500/20">
            <Archive size={14} />
          </button>
        )}
        {onDelete && (
          <button onClick={() => onDelete(problem._id)} className="p-1.5 bg-secondary rounded-lg hover:bg-red-500/20">
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </motion.div>
  );
}
