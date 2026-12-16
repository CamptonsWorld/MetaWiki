import type { Metadata } from 'next';
import FeedbackForm from '@/components/FeedbackForm';

export const metadata: Metadata = { title: 'Report a bug', description: 'Report something broken on MetaWiki: a page, a widget, a link or a factual error.' };

export default function ReportBugPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <p className="eyebrow">Help build it</p>
      <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">Report a bug</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Something broken, slow or wrong? A factual error counts too. The more precise you are, the faster it gets fixed.
      </p>
      <div className="mt-10">
        <FeedbackForm
          kind="bug"
          label="Bug box"
          titleField="title"
          intro="Your browser details are added automatically so we can reproduce the problem."
          fields={[
            { id: 'area', label: 'Where is the problem?', kind: 'select', options: ['An article', 'Search', 'A widget', 'Learn or practice', 'Forum', 'Layout or design', 'A factual error', 'Something else'] },
            { id: 'title', label: 'Summary', kind: 'text', required: true, placeholder: 'e.g. The breath pacer does not stop on mobile' },
            { id: 'page', label: 'Page address (optional)', kind: 'text', placeholder: 'https://…' },
            { id: 'steps', label: 'What happened, and what did you expect?', kind: 'textarea', required: true, rows: 6, placeholder: '1. I went to…\n2. I clicked…\n3. I expected… but saw…' },
          ]}
        />
      </div>
    </div>
  );
}
