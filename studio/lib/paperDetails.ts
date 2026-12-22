/** Details that the public registry of papers (Crossref) holds about one paper. */
export interface PaperDetails {
  title?: string
  authors?: string[]
  journal?: string
  year?: number
  abstract?: string
  citation?: string
}

interface RegistryEntry {
  title?: string[]
  author?: { given?: string; family?: string; name?: string }[]
  'container-title'?: string[]
  published?: { 'date-parts'?: number[][] }
  abstract?: string
}

/** The paper's number (DOI) inside a link or text, for example 10.1016/j.identj.2025.109286. */
export function findDoi(text: string): string | null {
  let decoded = text
  try {
    decoded = decodeURIComponent(text)
  } catch {
    // Not an encoded address; use it as typed
  }
  return decoded.match(/10\.\d+\/[^\s?#"<>]+/)?.[0].replace(/[.,;]+$/, '') ?? null
}

/** Registry text can contain markup, codes such as &amp; and line breaks. */
const toPlainText = (html = '') =>
  (new DOMParser().parseFromString(html.replace(/<\/jats:(title|p|sec)>/g, ' '), 'text/html').body.textContent ?? '')
    .replace(/\s+/g, ' ')
    .trim()

const withoutEmpty = (details: PaperDetails): PaperDetails =>
  Object.fromEntries(Object.entries(details).filter(([, value]) => (Array.isArray(value) ? value.length > 0 : value)))

/** Returns null when the paper is not in the registry, and throws when the registry cannot be reached. */
export async function loadPaperDetails(doi: string, request: typeof fetch = fetch): Promise<PaperDetails | null> {
  const address = `https://api.crossref.org/works/${encodeURIComponent(doi)}`
  const response = await request(address)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Registry answered ${response.status}`)
  const { message } = (await response.json()) as { message: RegistryEntry }

  // The formatted citation is an extra; the other details are useful without it
  const citation = await request(`${address}/transform/text/x-bibliography`)
    .then((reply) => (reply.ok ? reply.text() : ''))
    .catch(() => '')

  return withoutEmpty({
    title: toPlainText(message.title?.[0]),
    authors: (message.author ?? [])
      .map(({ given, family, name }) => toPlainText([given, family].filter(Boolean).join(' ') || name))
      .filter(Boolean),
    journal: toPlainText(message['container-title']?.[0]),
    year: message.published?.['date-parts']?.[0]?.[0],
    abstract: toPlainText(message.abstract).replace(/^abstract[\s:]+/i, ''),
    citation: toPlainText(citation),
  })
}
