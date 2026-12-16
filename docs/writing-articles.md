# Writing a MetaWiki article

Articles are Markdown files in `content/articles/`. The file name is the page address:
`content/articles/plotinus.md` becomes `/wiki/plotinus`. Use lowercase words joined by dashes.

The quickest way to start is to copy an existing article and change it.

## 1. Frontmatter

The block between the `---` lines describes the article. Every field is checked when the site builds, and
the build stops with a clear message if something is wrong.

```yaml
---
title: Plotinus                    # shown as the page heading
type: person                       # concept | tradition | science | person | text | practice | symbol
summary: One or two sentences (40–360 characters) shown on cards, in search and in previews.
traditions: [Neoplatonism, Platonism]   # names must be listed in content/traditions.yaml
era: c. 204/5–270 CE               # optional
aliases: [Plotinos]                # other names people might link or search for
related: [neoplatonism, theory-of-forms]  # file names of other articles, shown under "Read next"
facts:                             # optional rows for the infobox
  - label: Born
    value: c. 204/5 CE, probably in Egypt
featured: false                    # true marks it as a featured entry
wikipedia: "Plotinus"              # optional: the English Wikipedia article on the same topic; its picture becomes the thumbnail
image: "File:Plotinos.jpg"         # optional: a Wikimedia Commons file to use instead of Wikipedia's picture
spectrum: 600                      # optional: thematic placement on the Map of Consciousness (20–1000), see below
spectrumNote: Placed at Peace, …   # optional: one line explaining the placement
status: draft                      # draft until an editor reviews it, then: reviewed
reviewedBy: Jane Doe               # the editor, once reviewed
updated: 2026-12-16
sources:                           # at least three
  - author: Lloyd Gerson
    title: Plotinus
    publisher: Stanford Encyclopedia of Philosophy
    url: https://plato.stanford.edu/entries/plotinus/
  - author: Pierre Hadot
    title: Plotinus or The Simplicity of Vision
    publisher: University of Chicago Press
    year: 1993
---
```

If a value contains a colon followed by a space, wrap it in quotes: `title: "Taoism: Growth of a Religion"`.

## 2. Reading levels

The body is split into up to three levels with top-level `#` headings, in this order:

```markdown
# Introduction
The essentials, in plain language. Required.

# Deeper
Ideas, history and practice in more depth. Use ## headings for sections.

# Scholarly
Debates, sources, dating and open questions.
```

`##` headings inside each level become that level's "On this page" list.

## 3. Claim labels

Start a paragraph (or a list item) with one of these tags:

| Tag | Shown as | Use it for |
| --- | --- | --- |
| `[history]` | Historical record | Dates, people, texts and events historians broadly agree on |
| `[evidence]` | Research finding | What controlled studies or careful observation found. Say how strong the evidence is |
| `[teaching]` | Teaching | What a tradition, teacher or school of thought holds, reported without endorsing or dismissing it |
| `[interpretation]` | Interpretation | How scholars or later thinkers read the material |
| `[speculative]` | Speculative | Contested, fringe or untestable claims |

```markdown
[teaching] Advaita teaches that the self is identical with Brahman.

- [history] **Porphyry** (c. 234–305) edited the Enneads.
```

## 4. The spectrum placement

`spectrum` places the article on David R. Hawkins' Map of Consciousness, which MetaWiki uses as its colour
system and as a thematic lens. Pick the level the subject is mostly *about*, not how true or good it is:
a tradition of devotional love sits at Love (500), a theory of the mind at Reason (400). Always add a
`spectrumNote` when the choice is not obvious, and leave `spectrum` out for people and for anything where a
placement would read as a judgement. See the [content guide](content-guide.md#the-spectrum-lens).

## 5. Links

- Link to another article or a glossary term with double brackets: `[[Plotinus]]`, `[[Advaita Vedānta]]`.
- Change the visible text with a bar: `[[theory-of-forms|Plato's Forms]]`.
- Targets match an article's file name, title or aliases, or a glossary term's id, term or aliases. Accents,
  capitals and apostrophes don't matter.
- A link that matches nothing fails the tests, so typos are caught before publishing.
- Ordinary web links use normal Markdown: `[Stanford Encyclopedia](https://plato.stanford.edu/)`.

## 6. Glossary terms

Add terms to `content/glossary.yaml`. Each needs an `id` (lowercase-with-dashes), a `term` and a short
`definition`, and can point to a full article with `see`.

## 7. Check your work

```bash
npm test        # checks frontmatter, sources, links and labels in every article
npm run dev     # preview at http://localhost:3000
```

Then open a pull request. An editor reviews it against the sources before it is merged, and changes
`status` to `reviewed`.

## Images

Article images are not set up yet. When they are, use only images with a clear license (for example
public-domain or Creative Commons images from Wikimedia Commons), with the credit and license recorded.

## Pictures

Name the matching English Wikipedia article in `wikipedia:` and the picture takes care of itself. When you push
your branch, the **Wikipedia images** GitHub Action asks Wikipedia for that page's lead image (or, if it has
none, the first picture on the page), checks that its licence allows reuse (public domain, CC0, CC BY or
CC BY-SA), saves a copy in `public/images/wiki/` and records the author and licence in `content/images.json`.
The article then shows the picture with its credit, and it appears on the [image credits](/credits) page.

To pick a different picture, set `image:` to any file on Wikimedia Commons. If no free picture exists, the
entry keeps a drawn emblem in its spectrum colour. You can run the same step yourself with `npm run images`.

