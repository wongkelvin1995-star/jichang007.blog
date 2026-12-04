import { SITE, AUTHOR, abs } from './site.ts';

export const faqSchema = (items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const itemList = (name: string, items: { name: string; path: string }[]) => ({
  '@type': 'ItemList', name,
  itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, ...(SITE.url ? { url: abs(x.path) } : {}) })),
});

export const articleSchema = (a: { title: string; description: string; published: string; modified: string; author: string; path: string }) => ({
  '@type': 'Article', headline: a.title, description: a.description, datePublished: a.published, dateModified: a.modified, inLanguage: 'zh-CN',
  author: { '@type': 'Person', name: a.author, ...(SITE.url ? { url: abs(AUTHOR.path) } : {}) }, publisher: { '@type': 'Organization', name: SITE.name },
  ...(SITE.url ? { mainEntityOfPage: abs(a.path) } : {}),
});
