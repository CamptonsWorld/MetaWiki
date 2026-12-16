import type { Metadata } from 'next';
import BreathPacer from '@/components/widgets/BreathPacer';
import Constellation from '@/components/widgets/Constellation';
import DailyTeaching from '@/components/widgets/DailyTeaching';
import DimensionViewer from '@/components/widgets/DimensionViewer';
import SpectrumExplorer from '@/components/widgets/SpectrumExplorer';
import TodayPractice from '@/components/widgets/TodayPractice';
import { getArticles, toMeta } from '@/lib/content';
import { getPractices, getTeachings } from '@/lib/content/extras';
import { buildGraph } from '@/lib/graph';

export const metadata: Metadata = {
  title: 'Widgets',
  description: 'Interactive tools for exploring consciousness: the Dimension Viewer, the spectrum explorer, a breath pacer, daily teachings and a map of how ideas connect.',
};

function Section({ id, title, blurb, children }: { id: string; title: string; blurb: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-16 scroll-mt-24" id={`w-${id}`}>
      <h2 id={id} className="font-heading text-2xl font-bold sm:text-3xl">{title}</h2>
      <p className="mt-1 max-w-2xl text-muted">{blurb}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default function WidgetsPage() {
  const articles = getArticles().map(toMeta);
  const placed = articles.filter((a) => a.spectrum).map((a) => ({ slug: a.slug, title: a.title, spectrum: a.spectrum! }));
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      <p className="eyebrow">Interactive</p>
      <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">Widgets</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Small tools for exploring the mind: travel through dimensions, walk the spectrum of consciousness, breathe at a steady pace and
        see how the library’s ideas connect.
      </p>
      <nav aria-label="Widgets on this page" className="mt-6 flex flex-wrap gap-2 text-sm">
        {[
          ['dimension', 'Dimension Viewer'],
          ['spectrum', 'Spectrum explorer'],
          ['daily', 'Daily teaching and practice'],
          ['breath', 'Breath pacer'],
          ['constellation', 'Concept constellation'],
        ].map(([id, label]) => (
          <a key={id} href={`#w-${id}`} className="rounded-full border border-line px-3 py-1 text-muted hover:border-line-strong hover:text-ink">{label}</a>
        ))}
      </nav>

      <Section id="dimension" title="Dimension Viewer" blurb="Campton’s interactive journey from infinity and the singularity through the vector, the plane and beyond.">
        <DimensionViewer height={560} />
      </Section>

      <Section id="spectrum" title="Spectrum explorer" blurb="Step through the seventeen levels of Hawkins’ Map of Consciousness and see which entries are placed at each.">
        <SpectrumExplorer articles={placed} />
      </Section>

      <Section id="daily" title="Daily teaching and practice" blurb="A new teaching and a new short practice every day, the same for everyone. Mark a practice done to build a streak.">
        <div className="grid gap-6 lg:grid-cols-2">
          <DailyTeaching teachings={getTeachings()} />
          <TodayPractice practices={getPractices()} showSteps />
        </div>
      </Section>

      <Section id="breath" title="Breath pacer" blurb="Follow the circle: it grows as you breathe in and shrinks as you breathe out.">
        <div className="grid gap-6 md:grid-cols-[minmax(0,380px)_1fr]">
          <BreathPacer />
          <div className="glass rounded-2xl p-6 text-sm leading-relaxed text-muted">
            <h3 className="font-heading text-lg font-bold text-ink">About slow breathing</h3>
            <p className="mt-2">
              Breathing slowly, around five to six breaths a minute, increases heart-rate variability and is studied as a way to reduce
              stress. Yogic traditions have taught breath control (prāṇāyāma) for well over a thousand years.
            </p>
            <p className="mt-2">Stop if you feel light-headed. People with heart or lung conditions should check with a clinician first.</p>
          </div>
        </div>
      </Section>

      <Section id="constellation" title="Concept constellation" blurb="Every article is a star, coloured by its place on the spectrum and joined to the entries it links to. Hover to trace a thread; click to read.">
        <Constellation graph={buildGraph(articles)} />
      </Section>
    </div>
  );
}
