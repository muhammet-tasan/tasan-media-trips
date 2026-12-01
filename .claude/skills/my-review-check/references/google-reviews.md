# Google reviews — browser procedure (tested on NaturOparC, 2026-12-01/02)

Read-only, in the user's own Chrome via Claude in Chrome (load the `anthropic-skills:chrome-browser` skill first; one ToolSearch for tabs_context, tabs_create, navigate, computer, find, get_page_text, javascript_tool). Work in a new tab, close it at the end.

1. Open `https://www.google.com/maps/search/<Name+Ort>?hl=de` (German UI: the helper script relies on German labels). Direct place URLs sometimes lose the place → use search, then click the tab whose aria-label starts with "Rezensionen".
2. Verify the entry: name, address, website link, no duplicate entry. Read rating, count and star distribution (`find` "Rezensionen" → img labels "5 Sterne, N Rezensionen"; the counts must add up to the total). Note the date.
3. Paste `scripts/review-check/maps-reviews.js` into `javascript_tool` (again after every page load). Then:
   - `await __rc.sort('Neueste')`, repeated `await __rc.scroll('newest', 22)` (one call ≤ 45 s, otherwise CDP timeout) until `__rc.lastDates()` shows "vor einem Jahr".
   - Coverage proof: convert relative dates to months for the loaded list in DOM order → 0 order violations; index of the first ≥ 12-month entry = number of reviews in the last 12 months. Report "loaded / with text / read".
   - Read **all** text reviews of the last 12 months with `__rc.dump(filter, from, to, 700)` in chunks of ~50 (array output; one long string gets truncated by the tool).
   - Older years: `'Relevanteste'` (~240) and `'Niedrigste Bewertung'` (stops after ~180, not strictly sorted after ~60) as samples.
   - Keyword counts (`__rc.find`, own regex) only as orders of magnitude — texts are Google translations.
4. Originals: for each selected review find its element by a text snippet, click the button "Original ansehen", read `.wiI7pd`. **Never quote Google's translation** (it turned "agréable" into "ideal").
5. Pitfalls: the sort menu only opens when the list is scrolled to the top (`__rc.sort` does that); share links of single reviews are not in the DOM → reference = initials + stars + date + first words; full author names appear in the DOM — store initials only.
