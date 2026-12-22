# Click-to-edit dashboard

**Why:** the client is not technical and must be able to run the website without calling the developer. Today the
homepage picture, its text and the contact details are fixed in the code, so the dashboard cannot change them.

**Goal:** the client opens the dashboard, sees the real website, clicks the part to change, edits it and publishes.

**Not included:** background video, treatments list, other pages' fixed text, layout and colours.

**Failure would be:** the client can break the layout, visitors can see unpublished changes, or the site goes blank
when Sanity is unreachable.

## Approaches
1. Simple forms: quick to build, but the client must match a form to a part of the page. (Developer's suggestion.)
2. **Click on the website itself: chosen by the user.** More to build, and tighter on a phone, but nothing to work out.

## What the client gets
- A dashboard Home that asks "What do you want to change?", with large buttons.
- "Edit my website": the real website, where each editable part is outlined and opens its form when clicked.
- Editable: homepage photo and text, numbers bar, philosophy, About section, patient journey, final banner,
  and phone, WhatsApp, email, address and social links across the whole site. Articles, reels, cases and reviews open too.
- Every form already holds the current website content. An empty box keeps the built-in text or photo.
- A one-page picture guide to give to the client.

## Rules for the build
- React stays at 18 and Sanity at v3. Click-to-edit code loads only inside the dashboard.
- No token on the website. Unpublished content comes from the signed-in Studio only.
- Two single documents: `homePage` and `clinicContact`. The old `siteSettings` document is left untouched and hidden.
- Editable parts are marked with `data-sanity` attributes, not invisible characters in the text.
- The page waits briefly for saved content so an old photo does not flash first, then falls back to built-in content.
