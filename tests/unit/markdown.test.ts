import { describe, expect, it } from 'vitest';
import { expandWikiLinks, normaliseTarget, renderLevels, renderPage, type LinkResolver } from '@/lib/content/markdown';

const resolve: LinkResolver = (target) => {
  const key = normaliseTarget(target);
  if (key === 'gnosis') return { href: '/glossary#gnosis', key: 'g:gnosis', title: 'Gnosis' };
  if (key === 'plotinus') return { href: '/wiki/plotinus', key: 'a:plotinus', title: 'Plotinus' };
  return null;
};

describe('wiki links', () => {
  it('expands [[Target]] and [[Target|label]]', () => {
    expect(expandWikiLinks('See [[Plotinus]] and [[gnosis|saving knowledge]].')).toBe(
      'See [Plotinus](wiki:Plotinus) and [saving knowledge](wiki:gnosis).',
    );
  });

  it('normalises accents, apostrophes and spacing', () => {
    expect(normaliseTarget("Plato's Theory of Forms")).toBe('platos-theory-of-forms');
    expect(normaliseTarget('ātman')).toBe('atman');
    expect(normaliseTarget('fanāʾ')).toBe('fana');
  });

  it('resolves known targets and reports unknown ones', () => {
    const body = renderPage('[[Plotinus]] knew [[gnosis]] but not [[Nowhere]].', resolve);
    expect(body.html).toContain('href="/wiki/plotinus"');
    expect(body.html).toContain('data-preview="g:gnosis"');
    expect(body.html).toContain('class="wiki-link-missing"');
    expect(body.problems.brokenLinks).toEqual(['Nowhere']);
  });
});

describe('claim labels', () => {
  it('labels paragraphs and tight list items', () => {
    const { html, problems } = renderPage('[history] A dated fact.\n\n- [teaching] **Point.** A teaching.\n- Plain item.', resolve);
    expect(html).toContain('<p class="claim claim-history" data-claim="history"><span class="claim-tag"');
    expect(html).toContain('<li class="claim claim-teaching" data-claim="teaching">');
    expect(html).not.toContain('[history]');
    expect(problems.claimCount.history).toBe(1);
    expect(problems.claimCount.teaching).toBe(1);
  });

  it('leaves unlabelled paragraphs alone', () => {
    expect(renderPage('Just a paragraph.', resolve).html).toBe('<p>Just a paragraph.</p>');
  });
});

describe('reading levels', () => {
  it('splits the body by level headings and builds a table of contents per level', () => {
    const md = '# Introduction\n\nIntro text.\n\n## Key ideas\n\nMore.\n\n# Deeper\n\n## Key ideas\n\nDeeper text.';
    const { levels } = renderLevels(md, resolve);
    expect(levels.map((l) => l.id)).toEqual(['intro', 'deeper']);
    expect(levels[0].toc).toEqual([{ id: 'intro-key-ideas', text: 'Key ideas' }]);
    expect(levels[1].toc).toEqual([{ id: 'deeper-key-ideas', text: 'Key ideas' }]);
    expect(levels[0].wordCount).toBe(5);
  });

  it('requires an Introduction and rejects unknown levels', () => {
    expect(() => renderLevels('# Deeper\n\nText', resolve)).toThrow(/Introduction/);
    expect(() => renderLevels('Text before any level', resolve)).toThrow(/Introduction/);
    expect(() => renderLevels('# Introduction\n\nA\n\n# Advanced\n\nB', resolve)).toThrow(/Unknown reading level/);
  });
});
