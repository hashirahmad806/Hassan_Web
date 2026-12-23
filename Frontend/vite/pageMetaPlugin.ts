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

const sitemap = () =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pageMeta.map((page) => `  <url><loc>${siteUrl}${page.path}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');

/**
 * LinkedIn and WhatsApp read a page without running it, so each page gets its own HTML file with its
 * title and preview. The app inside is the same.
 */
export function pageMetaPlugin(): Plugin {
  let outDir = 'dist';
  const marker = '<!-- page-meta -->';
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
      if (!template.includes(marker)) this.error(`index.html has no ${marker}`);
      for (const page of pageMeta) {
        const folder = path.join(outDir, page.path);
        await mkdir(folder, { recursive: true });
        await writeFile(path.join(folder, 'index.html'), template.replace(marker, metaTags(page)));
      }
      await writeFile(path.join(outDir, 'sitemap.xml'), sitemap());
      await writeFile(
        path.join(outDir, 'robots.txt'),
        `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      );
    },
  };
}
