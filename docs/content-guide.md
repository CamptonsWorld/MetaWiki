# MetaWiki content guide

How MetaWiki decides what to publish, how to write it, and how to keep science and spirituality side by side
without passing one off as the other. Read this before writing or reviewing an entry. The mechanics of the file
format are in [writing-articles.md](writing-articles.md); the rules every article must meet are in the
[editorial standards](../content/pages/standards.md).

## 1. What MetaWiki is for

MetaWiki aims to be the best place on the web to learn about consciousness from both directions at once:

- **From the inside**, through the world's contemplative, mystical and philosophical traditions, reported
  fairly and on their own terms.
- **From the outside**, through neuroscience, psychology and the philosophy of mind, reported with the strength
  of the evidence made clear.

The site earns trust by never blurring the two. A reader should always be able to tell whose voice they are
hearing and what supports it. That is the job of the claim labels.

## 2. The five claim labels

| Tag | Label | Use it when | Example |
| --- | --- | --- | --- |
| `[history]` | Historical record | Dates, people, texts and events that historians broadly agree on | Ramana Maharshi lived at Arunachala from 1896 to 1950. |
| `[evidence]` | Research finding | A study or body of research found something. Name the study or review and say how strong it is | A 2014 review of 47 trials found moderate evidence that mindfulness programmes reduce anxiety. |
| `[teaching]` | Teaching | A tradition, teacher or scientific theory holds something to be true | Global workspace theory holds that consciousness is information broadcast across the brain. |
| `[interpretation]` | Interpretation | Scholars or later thinkers read the material a certain way and others disagree | Some writers see the default mode network as a neural signature of the ego. |
| `[speculative]` | Speculative | The claim is contested, fringe, untestable or a modern synthesis | Claims that quantum physics proves non-duality. |

Rules of thumb:

- One label per paragraph. If a paragraph needs two, split it.
- A theory's claims are `[teaching]`; the experiments that test it are `[evidence]`.
- Never label a teaching as evidence because it is old, popular or beautiful. Never label a finding as a
  teaching because it is inconvenient.
- When a tradition and a study seem to agree, say so in an `[interpretation]` paragraph, not by relabelling
  either one.

## 3. Sources, in order of strength

1. **Primary texts** in reputable translations (for what a tradition teaches).
2. **Systematic reviews and meta-analyses** (for scientific findings).
3. **Peer-reviewed studies**, preferably pre-registered, adequately powered and replicated.
4. **Academic books and reference works**, such as university presses and the Stanford Encyclopedia of Philosophy.
5. **Popular and devotional books**, only for what an author or movement *says*, never as evidence.

Red flags to avoid or label `[speculative]`: "quantum" used as a metaphor for consciousness; single small
studies presented as settled; predatory or pay-to-publish journals; claims that a practice "raises your
vibration" or "calibrates" at a number; any health claim without a clinical source.

For every scientific claim, say how strong the support is in plain words: *one small study*, *several studies*,
*a large review*, *contested*, *failed to replicate*.

## 4. What each kind of entry should cover

| Type | Introduction | Deeper | Scholarly |
| --- | --- | --- | --- |
| Concept | The idea in plain words, and why it matters | Its forms in different traditions or theories | Debates and how scholars disagree |
| Tradition | Who, where, when and the core teaching | Key ideas, practices, texts and branches | History of scholarship, contested origins |
| Science | The question, the main idea and the best evidence | Key studies, methods, rival views | Open problems, replication, critiques |
| Person | Who they were and why they matter | Life and main ideas | Influence and criticism |
| Text | What it is, when and who | Structure and key passages | Dating, authorship, translation issues |
| Practice | What it is and a safe way to begin | Variants, difficulties, what research says | History and adverse effects |
| Symbol | What it shows and where it comes from | Meanings across traditions | How meanings changed over time |

**Bridges.** Where it helps, tradition entries can end with a short *What research says* section (labelled
`[evidence]`), and science entries with *Echoes in the traditions* (labelled `[interpretation]`). These bridges
are the heart of MetaWiki. Keep them honest and short.

## 5. The spectrum lens

MetaWiki's colours come from David R. Hawkins' Map of Consciousness: seventeen levels from Shame (20) to
Enlightenment (700+). The site uses it in two limited ways:

- **Design.** The seventeen colours form the gradient line under the header, the thumbnails and the accents.
- **Thematic placement.** An article may carry `spectrum:` (the level its subject is mostly *about*) and a
  `spectrumNote:` explaining the choice.

Placement rules:

- Place by theme, never by truth or worth. A theory of mind sits at Reason (400) whether it is right or wrong.
  A devotional path sits at Love (500). Non-dual teachings sit at Enlightenment (700).
- Do not place people. Do not place anything where a number would read as a verdict on a living community.
- Every placement links to the [Map explainer](/map), which states plainly that the numbers came from muscle
  testing and are not measurements.

## 6. Voice and style

- Plain English, short sentences, sentence-case headings. Explain every technical term or link it to the glossary.
- Neutral and warm. No hype words (*revolutionary*, *proves*, *ancient secret*), no sneering.
- Say who holds a view: *Advaita teaches*, *Dehaene argues*, *critics reply*.
- Use the tradition's own terms with a translation the first time: *ātma-vicāra* ("inquiry into the self").
- British or American spelling is fine, but keep one per article.

## 7. Practices and safety

Daily practices live in `content/practices.yaml`; longer practice entries are articles of type `practice`.

- Each practice gives its origin, a `toward` level (the state the tradition says it cultivates) and an
  `evidence` grade: `studied`, `emerging` or `traditional`.
- Write steps anyone can follow in under ten minutes. No breath holds longer than eight seconds in daily practices.
- Mention adverse effects where they are known, and point to the article's safety section.
- Never promise outcomes. Say *traditionally said to cultivate*, not *raises your consciousness*.

## 8. Quotes, teachings and media

- Daily teachings (`content/teachings.yaml`) should come from public-domain translations where possible.
  Always give the translator and year. Short quotations from modern authors are fine with a full source.
- Images must have a clear license (public domain, Creative Commons with credit) recorded next to them.
  Do not reuse art from the original site unless its license is known.
- Thumbnails are the picture Wikipedia shows for the same topic, fetched with its author and licence by the
  *Wikipedia images* GitHub Action (see [Writing articles](writing-articles.md#pictures)). Only public domain,
  CC0, CC BY and CC BY-SA files are used, every one is credited on the article and on `/credits`, and an
  entry with no free picture keeps a drawn emblem in its spectrum colour.

## 9. AI-assisted drafting

AI tools may help draft or summarise, but a person checks every claim against its cited source before the
article is marked reviewed. Never cite a source you have not opened. AI must not be used to invent quotations,
studies or page numbers.

## 10. Coverage plan

The library grows in four pillars. These are the next entries, roughly in priority order. Suggestions from the
[suggestion box](/suggest) are added here by the editors.

**Consciousness science:** predictive processing; higher-order theories; recurrent processing theory;
psychedelic research; sleep and dreaming; anaesthesia; split-brain studies; free will and the Libet experiments;
near-death experience research; animal consciousness; machine consciousness; the placebo effect.

**Traditions and schools:** Buddhism; Zen; Tibetan Buddhism and Dzogchen; Yoga and the Yoga Sutras; Kashmir
Shaivism; Christian mysticism; Stoicism; Pythagoreanism; alchemy; Theosophy; Indigenous and shamanic traditions
(written with and reviewed by members of those communities).

**People and texts:** William James; Ramana Maharshi; Meister Eckhart; Rumi; Ibn ʿArabī; Śaṅkara; Nāgārjuna;
David Chalmers; the Upanishads; the Bhagavad Gītā; the Dhammapada; the Corpus Hermeticum; the Enneads;
*The Varieties of Religious Experience*; *The Cloud of Unknowing*.

**Practices and symbols:** vipassanā; zazen; lectio divina; japa; yoga nidrā; the mandala; Om; yin and yang;
the ouroboros; the flower of life.

## 11. Review checklist

Before an editor changes `status` to `reviewed`:

- [ ] Every factual claim is supported by a cited source the editor has checked.
- [ ] Every paragraph has the right claim label.
- [ ] Scientific claims say how strong the evidence is.
- [ ] Traditions are described as their own practitioners would recognise.
- [ ] Critics and dissenting scholars are represented where they exist.
- [ ] The spectrum placement (if any) follows section 5 and has a note.
- [ ] Practices include safety notes where relevant.
- [ ] Links resolve, the summary is 40–360 characters, and `npm test` passes.
