export const SITE = {
  name: 'MetaWiki',
  tagline: 'The open encyclopedia of metaphysics, mysticism and consciousness',
  description:
    'MetaWiki is a sourced, teaching-first encyclopedia of metaphysics, comparative religion, mysticism and consciousness studies, with clear labels for history, teaching and interpretation.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://meta-wiki.vercel.app').replace(/\/$/, ''),
  repo: process.env.NEXT_PUBLIC_GITHUB_REPO || 'CamptonsWorld/MetaWiki',
  discord: 'https://discord.gg/sZwwXgR5vf',
};

export function editUrl(sourcePath: string): string {
  return `https://github.com/${SITE.repo}/edit/main/${sourcePath}`;
}

export function historyUrl(sourcePath: string): string {
  return `https://github.com/${SITE.repo}/commits/main/${sourcePath}`;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
