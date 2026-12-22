# Click-to-edit Dashboard Implementation Plan

> Executed natively in one session, test-first. Steps use checkbox (`- [ ]`) syntax.

**Goal:** the client clicks part of the real website inside the dashboard, edits it and publishes.

**Architecture:** one `SiteContentProvider` loads the `homePage` and `clinicContact` documents and merges them over the
built-in content. Editable elements carry `data-sanity` attributes only inside the dashboard. A lazily loaded module
starts the overlays and swaps queries to live results sent by the signed-in Studio.

**Spec:** `docs/superpowers/specs/2026-12-23-click-to-edit-dashboard-design.md`

## Global constraints
React 18, Sanity v3. No token on the website. Visitors never download the click-to-edit code. Built-in content stays
as the fallback for every field.

## Review focus
1. Sanity down or slow: page appears with built-in content within 1.5 seconds.
2. Field emptied or only spaces: built-in value is shown.
3. Phone typed with spaces, dashes or brackets: call and WhatsApp links still work.
4. Unusual photo shape: fills the frame, respecting the chosen focus point.
5. Site framed by another website: no unpublished content is available.

## Tasks
### 1. Site content
- [ ] Tests: `SiteContent.test.tsx`: Sanity values shown in Hero; blank keeps built-in; failure and timeout fall back; contact
  number changes header and WhatsApp links.
- [ ] `src/content/SiteContentProvider.tsx`: `useHomeContent()`, `useContact()`, `useSiteContentReady()`.
- [ ] Use them in Hero, AuraStandard, About, Journey, CTA, Header, Footer, contact and gallery sections.
### 2. Click-to-edit on the website
- [ ] Tests: `editable()` returns nothing for visitors and a `data-sanity` value in the dashboard.
- [ ] `src/lib/sanity/editable.ts`, `src/lib/sanity/liveQuery.ts`, `src/visualEditing.ts` (lazy).
### 3. Dashboard
- [ ] Schemas `homePage`, `clinicContact` (single documents: no create, duplicate, delete or unpublish).
- [ ] `presentationTool` titled "Edit my website"; Home screen rewritten; menus updated.
### 4. Fill in current content, test, guide, release
- [ ] Create both documents with today's website content.
- [ ] Change text and photo by clicking, check drafts stay private, publish, check, restore.
- [ ] Client guide; full tests, type checks and builds; deploy website, then Studio.
