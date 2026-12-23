/**
 * Cover photo of a public video, for videos that the doctor added without one:
 * /api/video-cover?link=https://www.instagram.com/reel/abc/
 *
 * Browsers may not read these pictures from Instagram or TikTok directly, so the website's own
 * server fetches them. Vercel keeps each picture for a month. Runs on Vercel, not in the browser.
 */
const MAX_BYTES = 4_000_000;
const MONTH = 60 * 60 * 24 * 30;
const pictureHosts =
  /(^|\.)(cdninstagram\.com|fbcdn\.net|tiktokcdn(-\w+)?\.com)$/;

const load = (url: string) =>
  fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; ClinicWebsite/1.0)" },
    signal: AbortSignal.timeout(8000),
  });

/** Address to ask for the cover. Built from the video's number only, never from the raw link. */
export function coverSource(link: string | null) {
  const instagram = link?.match(
    /^https?:\/\/(?:www\.|m\.)?instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]+)/i,
  );
  if (instagram)
    return {
      picture: `https://www.instagram.com/p/${instagram[1]}/media/?size=l`,
    };
  const tiktok = link?.match(
    /^https?:\/\/(?:www\.|m\.)?tiktok\.com\/(@[\w.-]+)\/video\/(\d+)/i,
  );
  if (tiktok)
    return {
      details: `https://www.tiktok.com/oembed?url=https://www.tiktok.com/${tiktok[1]}/video/${tiktok[2]}`,
    };
  return undefined;
}

const isPictureHost = (url: string) => {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && pictureHosts.test(hostname);
  } catch {
    return false;
  }
};

const none = () =>
  new Response("No cover found", {
    status: 404,
    headers: { "Cache-Control": "public, max-age=600, s-maxage=3600" },
  });

export async function GET(request: Request): Promise<Response> {
  const source = coverSource(
    new URL(request.url, "https://localhost").searchParams.get("link"),
  );
  if (!source) return none();
  try {
    let address = source.picture;
    if (source.details) {
      const details = (await (await load(source.details)).json()) as {
        thumbnail_url?: string;
      };
      if (!details.thumbnail_url || !isPictureHost(details.thumbnail_url))
        return none();
      address = details.thumbnail_url;
    }
    const picture = await load(address!);
    const type = picture.headers.get("content-type") ?? "";
    // A private or deleted post answers with a sign-in page instead of a picture
    if (
      !picture.ok ||
      !/^image\/(jpeg|png|webp)/.test(type) ||
      !isPictureHost(picture.url)
    )
      return none();
    const bytes = await picture.arrayBuffer();
    if (bytes.byteLength > MAX_BYTES) return none();
    return new Response(bytes, {
      headers: {
        "Content-Type": type,
        "Cache-Control": `public, max-age=86400, s-maxage=${MONTH}, stale-while-revalidate=${MONTH}`,
      },
    });
  } catch {
    return none();
  }
}
