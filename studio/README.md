# Dr. Hassan BDS - Sanity Studio (v3)

A bespoke, production-grade Sanity v3 Content Management Studio tailored for **Dr. Hassan (BDS, RDS)** dental surgery and clinic website (`hassanbds.info`).

## What the doctor can manage

The Studio opens on **Home**. **Edit my website** shows the real website; clicking anything with a blue outline
opens its box beside it. Changes show in the preview at once and reach visitors after **Publish**.

| Form | Changes | Notes |
| --- | --- | --- |
| Homepage | Photos, headings, text, buttons, services and numbers on `/`, and the invitation above the footer | An empty box shows the website's built-in content. |
| About, Services, Gallery, Research, Journal, Contact | Headings, text and photos of that page; career years, degrees and treatments can be added, removed and moved | Empty lists are hidden from visitors. |
| Contact details | Phone, WhatsApp, address, hours and social links on every page | Numbers start with `+` and the country code. |

**Add a section** (Homepage, About, Services, Gallery, Contact): the client can add text with a photo, a row of
photos, questions and answers, cards, a video or an announcement, choose its place and background, hide it and
reorder it. The Homepage form can also hide the website's own sections. The kinds are defined in
`schemas/addedSections.ts` and drawn by `Frontend/src/components/sections/AddedSections.tsx`; tests check that the
two match.

| Menu | Appears on | Notes |
| --- | --- | --- |
| Blog Articles | `/journal` and `/journal/<web address>` | Author is optional. A future publication date hides the article until then. |
| Videos | `/gallery` | Paste an Instagram, YouTube, TikTok or Facebook link, or upload an MP4. Links from other websites open there. The newest is first, and visitors can open the rest with "Show more". A cover photo is optional: the best frame of an MP4 is picked in the dashboard (`components/AutoCoverInput.tsx`), and covers of links come from the platform (`Frontend/api/video-cover.ts`). |
| Before & After Cases | `/gallery` | Both photos are required. |
| Patient Reviews | `/gallery` | Hidden until the first review is published. |
| Research | `/research` | Publications, posts/talks/news, and degrees and awards. **Fill in details** reads a paper's DOI from Crossref. |

The website's built-in videos stay after the client's own ones. They can be switched off in Gallery, under Videos. Cases and
reviews have no built-in examples: each section stays hidden until the first real one is published. Published changes can take up to two minutes to appear.

### How click-to-edit works

- `editWebsite.ts` sets up the editor (Sanity's Presentation tool) and which form belongs to which page.
- The website marks editable parts with `editHome`, `editPage`, `editContact` and `editable` (`Frontend/src/content/editFields.ts`,
  `Frontend/src/lib/sanity/dashboard.ts`). The marks and the editor code load only inside the Studio, never for visitors.
- To make another homepage text editable, add it to `schemas/homePage.ts` and to `builtInHome` in
  `Frontend/src/content/SiteContentProvider.tsx`; a test checks that the two match.
- For the other pages, add it to `schemas/pages.ts` and to `builtInPages` in `Frontend/src/content/pageContent.ts`.
- Local editing needs the website running on port 5173.

`siteSettings` and `service` are in the schema but hidden from the menus (`HIDDEN_TYPES` in `deskStructure.ts`)
because the website does not read them yet.

---

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
cd studio
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your Sanity project ID:
```env
SANITY_STUDIO_PROJECT_ID=your_sanity_project_id
SANITY_STUDIO_DATASET=production
```

*(Note: You can create a free project at [sanity.io/manage](https://www.sanity.io/manage)).*

### 3. Launch the Studio
```bash
npm run dev
```
The Studio will start at `http://localhost:3333`.

---

## Deploying to Production

To host the studio on Sanity's global edge network (`https://hassanbds.sanity.studio`):
```bash
npx sanity deploy
```
The hostname is set in `sanity.cli.ts`.
