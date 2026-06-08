import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { addDays, format } from 'date-fns';
import PageWrapper from '../../components/layout/PageWrapper';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import TagInput from '../../components/ui/TagInput';
import StarRating from '../../components/ui/StarRating';
import RevisionTimeline from '../../components/problems/RevisionTimeline';
import { problemAPI } from '../../api';
import { TOPICS, COMPANIES, DIFFICULTIES, MISTAKE_TYPES, LANGUAGES, REVISION_DAYS, buildLeetcodeUrl } from '../../constants';
import toast from 'react-hot-toast';

export default function AddProblem() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    leetcodeNumber: '', title: '', difficulty: 'Medium', topics: [], companies: [],
    keyPoints: '', codeSnippet: '', language: 'JavaScript', timeTaken: '', mistakeType: 'None',
    mistakeNote: '', rating: 3,
  });

  const mutation = useMutation({
    mutationFn: (data) => problemAPI.create(data),
    onSuccess: () => {
      toast.success('Problem added & revisions scheduled!');
      navigate('/problems');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add problem'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate({
      ...form,
      leetcodeNumber: parseInt(form.leetcodeNumber, 10),
      timeTaken: form.timeTaken ? parseInt(form.timeTaken, 10) : undefined,
      leetcodeUrl: buildLeetcodeUrl(form.title),
    });
  };

  const scheduleDates = REVISION_DAYS.map((d) => ({
    day: d,
    date: format(addDays(new Date(), d), 'MMM d, yyyy'),
  }));

  return (
    <PageWrapper title="Add Problem" subtitle="Log a new problem and schedule spaced revisions">
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
        <section className="card space-y-4">
          <h3 className="font-semibold text-lg">Basic Info</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="LeetCode Number *" type="number" value={form.leetcodeNumber} onChange={(e) => setForm({ ...form, leetcodeNumber: e.target.value })} required />
            <Input label="Problem Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          {form.title && (
            <a href={buildLeetcodeUrl(form.title)} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline">
              {buildLeetcodeUrl(form.title)}
            </a>
          )}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Difficulty *</label>
            <div className="flex gap-2">
              {DIFFICULTIES.map((d) => (
                <button key={d} type="button" onClick={() => setForm({ ...form, difficulty: d })}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                    form.difficulty === d
                      ? d === 'Easy' ? 'border-green-500 bg-green-500/10 text-green-400'
                      : d === 'Medium' ? 'border-yellow-500 bg-yellow-500/10 text-yellow-400'
                      : 'border-red-500 bg-red-500/10 text-red-400'
                      : 'border-border text-text-secondary'
                  }`}>{d}</button>
              ))}
            </div>
          </div>
        </section>

        <section className="card space-y-4">
          <h3 className="font-semibold text-lg">Classification</h3>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Topics</label>
            <TagInput tags={form.topics} onChange={(topics) => setForm({ ...form, topics })} suggestions={TOPICS} />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Companies</label>
            <TagInput tags={form.companies} onChange={(companies) => setForm({ ...form, companies })} suggestions={COMPANIES} placeholder="Add company..." />
          </div>
        </section>

        <section className="card space-y-4">
          <h3 className="font-semibold text-lg">Solving Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Time Taken (minutes)" type="number" value={form.timeTaken} onChange={(e) => setForm({ ...form, timeTaken: e.target.value })} />
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Mistake Type</label>
              <select value={form.mistakeType} onChange={(e) => setForm({ ...form, mistakeType: e.target.value })} className="input-field">
                {MISTAKE_TYPES.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Confidence Rating</label>
            <StarRating value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Language</label>
            <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className="input-field">
              {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </section>

        <section className="card space-y-4">
          <h3 className="font-semibold text-lg">Notes</h3>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Key Points / Intuition</label>
            <ReactQuill theme="snow" value={form.keyPoints} onChange={(v) => setForm({ ...form, keyPoints: v })} placeholder="Write your intuition, approach, key insight..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Code Snippet</label>
            <textarea value={form.codeSnippet} onChange={(e) => setForm({ ...form, codeSnippet: e.target.value })}
              className="input-field font-mono text-sm h-40 resize-y" placeholder="// Your solution code..." />
          </div>
          <Input label="Mistake Note" value={form.mistakeNote} onChange={(e) => setForm({ ...form, mistakeNote: e.target.value })} placeholder="What went wrong?" />
        </section>

        <section className="card space-y-4">
          <h3 className="font-semibold text-lg">Revision Schedule</h3>
          <RevisionTimeline firstSolvedAt={new Date()} revisionsDone={[]} />
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-4">
            {scheduleDates.map((s) => (
              <div key={s.day} className="text-center p-2 bg-secondary rounded-lg">
                <p className="text-xs text-text-secondary">Day {s.day}</p>
                <p className="text-sm font-medium">{s.date}</p>
              </div>
            ))}
          </div>
        </section>

        <Button type="submit" loading={mutation.isPending} className="w-full sm:w-auto">
          Add Problem & Schedule Revisions
        </Button>
      </form>
    </PageWrapper>
  );
}
