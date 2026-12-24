/**
 * What Google, WhatsApp and AI assistants read about the doctor's articles. Runs on Vercel.
 *
 * /journal/some-article    the website's page, with the article's own title, preview and text
 * /sitemap-articles.xml    the list of published articles
 *
 * Asked fresh from Sanity, so a new article is listed without publishing the website again.
 */
const siteUrl = 'https://www.hassanbds.info';
const sanityUrl = 'https://eqhpsuo3.apicdn.sanity.io/v2024-03-01/data/query/production';

interface Block {
  _type: string;
  style?: string;
  children?: { text?: string }[];
}
interface Article {
  title: string;
  slug: string;
  excerpt?: string;
  publishedAt: string;
  updatedAt: string;
  author?: string;
  picture?: string;
  body?: Block[];
}

const published =
  '_type == "post" && defined(slug.current) && defined(title) && publishedAt <= now()';
const fields = 'title, "slug": slug.current, publishedAt, "updatedAt": _updatedAt';

async function ask<T>(query: string, slug?: string): Promise<T> {
  const url = new URL(sanityUrl);
  url.searchParams.set('query', query);
  if (slug) url.searchParams.set('$slug', JSON.stringify(slug));
  const reply = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!reply.ok) throw new Error(`Sanity answered ${reply.status}`);
  return ((await reply.json()) as { result: T }).result;
}

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const addressOf = (slug: string) => `${siteUrl}/journal/${encodeURIComponent(slug)}`;

function articleHead(article: Article) {
  const url = addressOf(article.slug);
  const title = escape(`${article.title} | Dr. Hassan`);
  const description = escape(article.excerpt ?? '');
  const picture = article.picture
    ? `${article.picture}?w=1200&h=630&fit=crop`
    : `${siteUrl}/link-preview.jpg`;
  const details = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    image: picture,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { '@type': 'Person', name: article.author ?? 'Dr. Hassan', url: `${siteUrl}/about` },
    mainEntityOfPage: url,
  };
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="article" />',
    '<meta property="og:site_name" content="Dr. Hassan" />',
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${escape(picture)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<script type="application/ld+json">${JSON.stringify(details).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

/** The article as plain text, for readers that do not run the website's code. */
function articleText({ title, excerpt, body }: Article) {
  const blocks = (body ?? [])
    .filter((block) => block._type === 'block')
    .map((block) => {
      const text = escape((block.children ?? []).map((child) => child.text ?? '').join(''));
      const tag = /^h[2-4]$/.test(block.style ?? '') ? block.style : 'p';
      return text.trim() && `<${tag}>${text}</${tag}>`;
    });
  return `<noscript><article><h1>${escape(title)}</h1><p>${escape(excerpt ?? '')}</p>${blocks.join('')}</article></noscript>`;
}

const page = (html: string, status: number, seconds: number) =>
  new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': seconds
        ? `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=${seconds}`
        : 'no-store',
    },
  });

async function articlePage(slug: string, origin: string) {
  // The "not found" page holds the whole website, so it also works for unpublished articles
  const template = await (
    await fetch(`${origin}/404.html`, { signal: AbortSignal.timeout(6000) })
  ).text();
  const fill = (head: string, text = '') =>
    // Functions, because an article may contain "$&", which has a meaning in replacement text
    template
      .replace(/<!-- head -->[\s\S]*?<!-- \/head -->/, () => head)
      .replace(/<!-- text -->[\s\S]*?<!-- \/text -->/, () => text);
  let article: Article | null;
  try {
    article = await ask<Article | null>(
      `*[${published} && slug.current == $slug][0] {
        ${fields}, excerpt, body, "author": author->name, "picture": coverImage.asset->url
      }`,
      slug,
    );
  } catch {
    // The website itself shows "could not be loaded" with a button to try again. Google returns later.
    return page(fill('<title>Dr. Hassan</title>'), 503, 0);
  }
  if (!article) return page(template, 404, 60);
  return page(fill(articleHead(article), articleText(article)), 200, 300);
}

async function articleList() {
  try {
    const articles = await ask<Article[]>(
      `*[${published}] | order(publishedAt desc) { ${fields} }`,
    );
    const urls = articles.map(
      ({ slug, updatedAt }) =>
        `  <url><loc>${escape(addressOf(slug))}</loc><lastmod>${updatedAt}</lastmod></url>\n`,
    );
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('')}</urlset>\n`,
      {
        headers: {
          'Content-Type': 'application/xml',
          'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=300',
        },
      },
    );
  } catch {
    return new Response('Try again later', { status: 503 });
  }
}

export async function GET(request: Request): Promise<Response> {
  const { origin, searchParams } = new URL(request.url, siteUrl);
  const slug = searchParams.get('slug');
  return slug ? articlePage(slug, origin) : articleList();
}
