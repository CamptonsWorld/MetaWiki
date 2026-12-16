import type { Metadata } from 'next';
import FeedbackForm from '@/components/FeedbackForm';

export const metadata: Metadata = { title: 'Suggestion box', description: 'Suggest an article, a feature or an improvement to MetaWiki.' };

export default function SuggestPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <p className="eyebrow">Help build it</p>
      <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">Suggestion box</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">Missing an article, a tradition, a study or a tool? Tell us. Good ideas become part of the roadmap.</p>
      <div className="mt-10">
        <FeedbackForm
          kind="suggestion"
          label="Suggestion box"
          titleField="title"
          fields={[
            { id: 'type', label: 'What kind of suggestion?', kind: 'select', options: ['New article', 'Improve an article', 'New feature or widget', 'Learning path or practice', 'Design', 'Something else'] },
            { id: 'title', label: 'Your idea in a few words', kind: 'text', required: true, placeholder: 'e.g. An article on the Abhidharma' },
            { id: 'details', label: 'Tell us more', kind: 'textarea', required: true, rows: 6, placeholder: 'What should it cover, and why would it help readers?' },
            { id: 'sources', label: 'Sources or links (optional)', kind: 'textarea', rows: 3, placeholder: 'Books, papers or pages an editor could start from' },
          ]}
        />
      </div>
    </div>
  );
}
