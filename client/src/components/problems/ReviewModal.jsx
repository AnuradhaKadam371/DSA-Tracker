import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import StarRating from '../ui/StarRating';
import { problemAPI } from '../../api';
import { useUIStore } from '../../store/uiStore';
import toast from 'react-hot-toast';

export default function ReviewModal() {
  const { reviewModalOpen, selectedProblem, closeReviewModal } = useUIStore();
  const [timeTaken, setTimeTaken] = useState('');
  const [quality, setQuality] = useState(3);
  const [note, setNote] = useState('');
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data) => problemAPI.revise(selectedProblem._id, data),
    onSuccess: () => {
      toast.success('Revision completed! 🎉');
      queryClient.invalidateQueries({ queryKey: ['today-revisions'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['problems'] });
      closeReviewModal();
      setTimeTaken('');
      setQuality(3);
      setNote('');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to mark revision'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate({
      timeTaken: timeTaken ? parseInt(timeTaken, 10) : undefined,
      quality,
      note: note || undefined,
    });
  };

  if (!selectedProblem) return null;

  return (
    <Modal
      isOpen={reviewModalOpen}
      onClose={closeReviewModal}
      title={`Revise: ${selectedProblem.title}`}
      size="lg"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <span>Day {selectedProblem.currentRevisionInterval} Revision</span>
          <span>•</span>
          <span>#{selectedProblem.leetcodeNumber}</span>
        </div>

        {selectedProblem.keyPoints && (
          <div>
            <h4 className="text-sm font-medium mb-2">Key Points</h4>
            <div
              className="prose prose-invert prose-sm max-w-none bg-secondary rounded-lg p-4 text-sm"
              dangerouslySetInnerHTML={{ __html: selectedProblem.keyPoints }}
            />
          </div>
        )}

        {selectedProblem.codeSnippet && (
          <div>
            <h4 className="text-sm font-medium mb-2">Your Solution</h4>
            <pre className="bg-secondary rounded-lg p-4 text-sm font-mono overflow-x-auto">
              {selectedProblem.codeSnippet}
            </pre>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t border-border">
          <Input
            label="Time Taken (minutes)"
            type="number"
            min="0"
            value={timeTaken}
            onChange={(e) => setTimeTaken(e.target.value)}
            placeholder="e.g. 15"
          />

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              How confident were you?
            </label>
            <StarRating value={quality} onChange={setQuality} />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Note (optional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="input-field resize-none h-20"
              placeholder="Any notes from this revision..."
            />
          </div>

          <Button type="submit" loading={mutation.isPending} className="w-full">
            Mark as Revised ✓
          </Button>
        </form>
      </div>
    </Modal>
  );
}
