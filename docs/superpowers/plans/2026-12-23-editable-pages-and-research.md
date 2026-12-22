# Editable pages and a real Research page

> **For agentic workers:** use superpowers:executing-plans.

**Goal:** the client edits every page by clicking on it, and Research shows only real work he adds himself.
**Architecture:** extends the homepage system (`docs/superpowers/specs/2026-12-23-click-to-edit-dashboard-design.md`):
one Sanity document per page, merged over built-in content; lists of publications, posts and awards are ordinary documents.
**Approved by the user:** 2026-12-23 ("Yes, build it"). Alternatives dropped: one long form per page without a preview
(the user chose click-to-edit), and copying LinkedIn posts automatically (LinkedIn does not allow it).

## Global constraints
- Nothing unproven is built in: five papers with false DOIs, the awards, and About's timeline, training, distinctions and
  memberships are removed. Empty sections are hidden from visitors; the editor shows a hint in their place.
- No key on the website; drafts only inside the trusted dashboard. Links must be http(s).
- Labels in plain English. Built-in text stays when a box is empty.

## Review focus
- Paper with no topic, abstract, PDF or date: still shows, without empty labels.
- 25 authors: shortened, the doctor's name always visible.
- DOI not in the registry, or offline: says so and lets him type.
- All publications deleted: built-in ones do not come back. Sanity unreachable: built-in ones show.
- Treatment group added or removed: footer links to other groups still work (`_key` is the anchor).

## Tasks
1. Take down false content; publish.
2. `content/pageContent.ts` (built-in text for `about`, `services`, `research`, `gallery`, `journal`, `contactPage`),
   `usePage(name)`, `editPage(name, path)`, `<WhenContentReady>` in the router.
3. Research: `lib/research.ts` (`shortAuthors`, `toCitation`), schemas `scholarlyWork`, `researchPost`, `academicHonor`,
   `studio/lib/paperDetails.ts` + Fill in details button, redesigned page.
4. About and Services from `usePage`; add, remove, reorder lists.
5. Gallery, Journal and Contact headings.
6. Studio menu, Home, locations; prefill documents; test as the client; blog end to end; deploy; guide.
