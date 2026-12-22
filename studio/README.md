# Dr. Hassan BDS - Sanity Studio (v3)

A bespoke, production-grade Sanity v3 Content Management Studio tailored for **Dr. Hassan Salman (BDS, RDS)** dental surgery and clinic website (`hassanbds.info`).

## What the doctor can manage

The Studio opens on **Home**, with a button for each kind of content and a short guide to publishing.

| Menu | Appears on | Notes |
| --- | --- | --- |
| Blog Articles | `/journal` and `/journal/<web address>` | Author is optional. A future publication date hides the article until then. |
| Instagram Reels | `/gallery` | Paste a reel link; uploading the MP4 is optional. The newest six are shown. |
| Before & After Cases | `/gallery` | Both photos are required. |
| Patient Reviews | `/gallery` | |
| Research & Awards | `/research` | |

The website's built-in videos, cases and reviews each stay until the first item of that kind is published, then
they are replaced. Published changes can take up to two minutes to appear.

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
