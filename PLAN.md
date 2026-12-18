# The Vanity Edit Roadmap

## Next

### 1. Real shade colors
- **Problem:** Swatches are generated from the product name, so they don't show the real shade.
- **Limits:** Published shade datasets won't cover every product, and each has its own license.
- **Rules:** Never present a generated color as a real one. The data updater must not overwrite a real color.
- **Done:** Every product with a reliable match shows its published color, and the rest are identifiable as estimates.
- **Open questions:** Which datasets allow this use, and how many products do they cover?

### 2. Skin and wear tracking
- **Problem:** Undertone match, oxidation, blemish coverage, wear, skin reaction and mixing details are only in free-text notes, if recorded at all.
- **Limits:** Existing products have little of this information, and it can't be inferred.
- **Rules:** Every new field is optional. Missing information reads as not recorded, never as a bad result.
- **Done:** Each of these can be recorded, seen and filtered for any product.
- **Open questions:** What values should each field allow? Which existing notes are clear enough to convert?

### 3. Sorting
- **Problem:** Products are only listed A to Z by brand, so the best ones are hard to find.
- **Limits:** Light to deep and cool to warm are only meaningful with real shade colors (item 1).
- **Rules:** Sorting works together with search and filters.
- **Done:** Products can be ordered by best first, light to deep, and cool to warm.
- **Open questions:** Where do estimated colors go in the two shade orders? What is the default order?

### 4. Clearer, lasting filters
- **Problem:** Active filters are easy to lose track of and reset on refresh. Search skips notes.
- **Rules:** Works by keyboard and screen reader.
- **Done:** It is clear which filters are on, each can be removed on its own, they survive a refresh, and search covers notes.
- **Open questions:** Should a filtered list be shareable as a link?

### 5. Add and edit products in the app
- **Problem:** Adding a product means editing the data file by hand, which is slow and easy to get wrong.
- **Limits:** The app is static, with no backend to save to.
- **Rules:** Uses the same validation as the data updater. No entry is ever lost silently.
- **Done:** A product can be added or edited without opening the data file, and the change is kept.
- **Open questions:** Where do changes save?

### 6. Visual polish
- **Problem:** Holy Grails don't stand out from Passes, and product tiles look repetitive.
- **Rules:** Keep the pure white page and sans type. Status never relies on color alone.
- **Done:** The best products are noticeable at a glance, and the catalog feels like a well-edited shop.

### 7. Seasonal match
- **Problem:** Skin tone shifts between winter and summer, so a shade that matches in one season can be wrong in the other.
- **Rules:** Optional, and reads as not recorded when blank. Fits with skin and wear tracking (item 2).
- **Done:** A product can be recorded as a winter match, a summer match or both, and found by season.

### 8. What I own
- **Problem:** Nothing shows which products are still on hand, which leads to rebuying and to keeping old products too long.
- **Limits:** Opening dates for existing products may be unknown.
- **Rules:** Ownership is separate from status: a Pass can still be owned, and a Holy Grail can be finished.
- **Done:** Products can be recorded as owned, finished or given away, with an optional opened date.
- **Open questions:** Should old products be flagged, and after how long for each product type?

### 9. Display fixes
- **Problem:** The brand filter shows "L'OréAl", and product text is inserted as raw HTML, so a `<` in a note can break a card.
- **Done:** Names keep their original casing, and any text in the data displays exactly as written.

### 10. Automatic data checks on GitHub
- **Problem:** The commit hook only runs on computers where it is switched on.
- **Done:** A pull request with invalid or unsorted data fails a check.

### 11. Data script tests
- **Problem:** The updater edits the data automatically, with nothing to catch a regression.
- **Done:** Sorting, numbering, blank colors and invalid entries are covered by tests that need no new dependencies.

### 12. Move the old archive files
- **Problem:** `notes.html` and `Images/` are archives from an older site. The app doesn't use them.
- **Rules:** Nothing is deleted until a complete copy is confirmed in its new home.
- **Done:** The archive is safely kept elsewhere, and the repo holds only what the app uses.
- **Open questions:** Where should the archive live?

## Later

### Compare shades
- **Problem:** There is no way to judge a new shade against one that already matches.
- **Limits:** Only meaningful with real shade colors (item 1).
- **Done:** A few products can be viewed together with their shade, status and tracked details.

### Dark mode
- **Problem:** The app only has a light theme.
- **Limits:** Surrounding color changes how a swatch is perceived.
- **Rules:** Light stays the default. All colors come from tokens, and both themes meet WCAG 2.2 AA.
- **Done:** The whole app works in a dark theme, and the choice is remembered.
- **Open questions:** Should it follow the device setting or be opt-in only?

## Maybe

### Use it on a phone
- **Problem:** The catalog can't be checked while shopping.
- **Limits:** Putting the app online would make it public unless private hosting is used.
- **Rules:** Nothing goes online without a clear decision to do so.
- **Open questions:** Is it worth it, and would it need to be private?
