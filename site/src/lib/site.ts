import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// The release this site describes: the repository's VERSION file, read at build time (run from site/).
export const VERSION = readFileSync(resolve(process.cwd(), '../VERSION'), 'utf8').trim();

export const REPO = 'https://github.com/avinav-b/stuntcam';
export const NPM = 'https://www.npmjs.com/package/stuntcam';
export const blob = (path: string) => `${REPO}/blob/main/${path}`;

// The docs, in sidebar order. Each slug is a file in src/content/docs.
export const DOCS: { group: string; pages: { slug: string; label: string }[] }[] = [
  {
    group: 'Guide',
    pages: [
      { slug: 'index', label: 'Quick start' },
      { slug: 'picture-sources', label: 'Picture sources' },
      { slug: 'ci', label: 'Tests and CI' },
      { slug: 'agents', label: 'AI coding agents' },
    ],
  },
  {
    group: 'Reference',
    pages: [
      { slug: 'commands', label: 'Commands' },
      { slug: 'troubleshooting', label: 'Troubleshooting' },
      { slug: 'support', label: 'What’s tested' },
      { slug: 'how-it-works', label: 'How it works' },
      { slug: 'upgrading', label: 'Upgrading' },
    ],
  },
];

export const docHref = (slug: string) => (slug === 'index' ? '/docs/' : `/docs/${slug}/`);
