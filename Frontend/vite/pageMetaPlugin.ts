import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Plugin } from 'vite';
import { pageMeta, previewImage, siteUrl, type PageMeta } from '../src/content/pageMeta';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function metaTags({ path: page, title, description }: PageMeta): string {
  const url = `${siteUrl}${page}`;
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Dr. Hassan" />',
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:image" content="${previewImage}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="Dr. Hassan in his dental clinic in Peshawar" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join('\n    ');
}

const xml = (tag: string, lines: string[]) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<${tag} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...lines,
    `</${tag}>`,
    '',
  ].join('\n');

const pageList = () =>
  xml(
    'urlset',
    pageMeta.map((page) => `  <url><loc>${siteUrl}${page.path}</loc></url>`),
  );

/** The one address given to Google. The articles are listed by api/journal.ts. */
const sitemap = () =>
  xml(
    'sitemapindex',
    ['sitemap-pages.xml', 'sitemap-articles.xml'].map(
      (file) => `  <sitemap><loc>${siteUrl}/${file}</loc></sitemap>`,
    ),
  );

/** What the page is about, for readers that do not run the website's code, such as some AI assistants. */
export const pageText = ({ title, description }: Pick<PageMeta, 'title' | 'description'>) =>
  `<noscript><h1>${escape(title)}</h1><p>${escape(description)}</p><ul>${pageMeta
    .map((page) => `<li><a href="${page.path}">${escape(page.title)}</a></li>`)
    .join('')}</ul></noscript>`;

const notFound = {
  title: 'Page not found | Dr. Hassan',
  description: 'This page does not exist or has moved.',
};

/**
 * LinkedIn and WhatsApp read a page without running it, so each page gets its own HTML file with its
 * title and preview. The app inside is the same.
 */
export function pageMetaPlugin(): Plugin {
  let outDir = 'dist';
  const marker = '<!-- page-meta -->';
  const textMarker = '<!-- page-text -->';
  return {
    name: 'page-meta',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: {
      order: 'pre',
      handler: (html, context) =>
        // The built file keeps the marker until every page has its copy
        context.server ? html.replace(marker, metaTags(pageMeta[0])) : html,
    },
    async closeBundle() {
      const indexFile = path.join(outDir, 'index.html');
      const template = await readFile(indexFile, 'utf8').catch(() => null);
      if (!template) return;
      for (const text of [marker, textMarker])
        if (!template.includes(text)) this.error(`index.html has no ${text}`);
      for (const page of pageMeta) {
        const folder = path.join(outDir, page.path);
        await mkdir(folder, { recursive: true });
        const html = template.replace(marker, metaTags(page)).replace(textMarker, pageText(page));
        await writeFile(path.join(folder, 'index.html'), html);
      }
      // Vercel sends this for every unknown address. api/journal.ts fills the marked parts for articles.
      const head = `<title>${notFound.title}</title>\n    <meta name="robots" content="noindex" />`;
      await writeFile(
        path.join(outDir, '404.html'),
        template
          .replace(marker, `<!-- head -->${head}<!-- /head -->`)
          .replace(textMarker, `<!-- text -->${pageText(notFound)}<!-- /text -->`),
      );
      await writeFile(path.join(outDir, 'sitemap-pages.xml'), pageList());
      await writeFile(path.join(outDir, 'sitemap.xml'), sitemap());
      await writeFile(
        path.join(outDir, 'robots.txt'),
        `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      );
    },
  };
}
