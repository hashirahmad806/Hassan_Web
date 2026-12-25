import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Plugin } from 'vite';
import { heroPhotoUrl } from '../src/lib/sanity/heroPhotoUrl';
import { papersQuery, siteContentQuery } from '../src/lib/sanity/siteContentQuery';
import { toSiteContent, type SavedContent } from '../src/content/mergeContent';
import { plainText, type SavedPaper } from '../src/content/plainText';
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

function sanity(env: Record<string, string>, host: 'api' | 'apicdn', groq = siteContentQuery) {
  const project = env.VITE_SANITY_PROJECT_ID || 'eqhpsuo3';
  const dataset = env.VITE_SANITY_DATASET || 'production';
  const version = env.VITE_SANITY_API_VERSION || '2024-03-01';
  const query = encodeURIComponent(groq);
  const url = `https://${project}.${host}.sanity.io/v${version}/data/query/${dataset}?query=${query}`;
  return { project, dataset, url };
}

interface Saved {
  content: SavedContent;
  papers: SavedPaper[];
}

/**
 * The client's content as it is now. Vercel builds the website again after every change in the
 * dashboard, so there a failure stops the build: the previous website then stays online, instead of
 * one with the older built-in content.
 */
async function savedContent(env: Record<string, string>): Promise<Saved | null> {
  const groq = `{ "content": ${siteContentQuery}, "papers": ${papersQuery} }`;
  const attempts = 3;
  for (let attempt = 1; ; attempt += 1) {
    try {
      const reply = await fetch(sanity(env, 'api', groq).url, {
        signal: AbortSignal.timeout(10_000),
      });
      if (!reply.ok) throw new Error(`Sanity answered ${reply.status}`);
      return ((await reply.json()) as { result: Saved }).result;
    } catch (error) {
      if (attempt === attempts) {
        if (process.env.VERCEL) throw error;
        console.warn('The pages for AI assistants use the built-in content:', error);
        return null;
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}

/**
 * Asks for the client's text at once, instead of after all code has been downloaded, and then for
 * the photo at the top of the homepage. Plain JavaScript, because it is written into the page.
 */
function earlyContent(env: Record<string, string>) {
  const { project, dataset, url } = sanity(env, 'apicdn');
  const folder = `https://cdn.sanity.io/images/${project}/${dataset}`;
  return `
window.earlyContent = fetch(${JSON.stringify(url)})
  .then(function (reply) { if (!reply.ok) throw Error(reply.status); return reply.json(); })
  .then(function (reply) { return reply.result; });
window.earlyContent.then(function (content) {
  if (location.pathname !== '/' || !content.home) return;
  var address = (${heroPhotoUrl.toString()})(${JSON.stringify(folder)}, content.home.heroPhoto);
  if (address) { window.earlyPhoto = new Image(); window.earlyPhoto.fetchPriority = 'high'; window.earlyPhoto.src = address; }
}).catch(function () { /* The website's own code asks again */ });
`;
}

/**
 * LinkedIn and WhatsApp read a page without running it, so each page gets its own HTML file with its
 * title and preview. The app inside is the same.
 */
export function pageMetaPlugin(): Plugin {
  let outDir = 'dist';
  let env: Record<string, string> = {};
  const marker = '<!-- page-meta -->';
  const textMarker = '<!-- page-text -->';
  return {
    name: 'page-meta',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      env = config.env;
    },
    transformIndexHtml: {
      order: 'pre',
      handler: (html, context) => {
        // Before the styles, which would hold it back, but after the encoding, which must come first
        const early = html.replace(
          '<meta charset="UTF-8" />',
          (encoding) => `${encoding}\n    <script>${earlyContent(env)}</script>`,
        );
        // The built file keeps the marker until every page has its copy
        return context.server ? early.replace(marker, metaTags(pageMeta[0])) : early;
      },
    },
    async closeBundle() {
      const indexFile = path.join(outDir, 'index.html');
      const template = await readFile(indexFile, 'utf8').catch(() => null);
      if (!template) return;
      for (const text of [marker, textMarker])
        if (!template.includes(text)) this.error(`index.html has no ${text}`);
      const saved = await savedContent(env);
      const content = toSiteContent(saved?.content ?? null);
      for (const page of pageMeta) {
        const folder = path.join(outDir, page.path);
        await mkdir(folder, { recursive: true });
        const html = template
          .replace(marker, () => metaTags(page))
          // A function, because "$&" in the client's text would have a meaning
          .replace(textMarker, () => plainText(page.path, content, saved?.papers));
        await writeFile(path.join(folder, 'index.html'), html);
      }
      // Vercel sends this for every unknown address. api/journal.ts fills the marked parts for articles.
      const head = `<title>Page not found | Dr. Hassan</title>\n    <meta name="robots" content="noindex" />`;
      await writeFile(
        path.join(outDir, '404.html'),
        template
          .replace(marker, `<!-- head -->${head}<!-- /head -->`)
          .replace(textMarker, () => `<!-- text -->${plainText('', content)}<!-- /text -->`),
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
