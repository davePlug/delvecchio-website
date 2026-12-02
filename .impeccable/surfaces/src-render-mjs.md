---
version: 1
slug: "src-render-mjs"
primary_target: "src/render.mjs"
related_targets: ["src/static/site.css","src/static/app.js"]
---

# Home page — Scuderia Del Vecchio

Scope: the whole public home page (`dist/index.html`, rendered by `src/render.mjs`), plus the privacy and 404 pages that inherit it. Visitor mode: Persuade.

Audience and job: people around Catanzaro choosing a used car on a phone. They need to see what is on the lot now, at what price, and reach the sellers. Action: call or WhatsApp; secondary, open a car's AutoScout24 listing. Proof: the live list itself, the real photo of the premises, the dealer's own latest deliveries on Instagram, and the dealer's own promise that any car can be checked by the buyer's mechanic. Constraints: Italian only, no third-party embeds, cars listed without JavaScript, every business fact from `content/site.json`.

Redesign of 2026-11-27, at the owner's request ("redesign the whole website to be more creative and artistic"). It replaces the previous world ("Il Viale": white wall, charcoal fascia, giallorosso trim, parallax on photos), whose history is in git. The owner's answers before the round: nothing of the previous look must survive (facts, content and functions stay); no look is ruled out, as long as people still trust the dealer; the art leads the first screen and the car list starts by the second. During the round the owner supplied the firm's logo (two linked loops and a blue triangle), which every direction then carried.

The hand shown: Affissioni (the assigned direction, a wall of street posters), Buona Strada (the author's own top-ranked candidate, road signs), La Griglia (a catalogue challenger judged competitive), the category standard, and five declined challengers. The owner picked La Griglia. With the owner's approval one typeface was downloaded (Archivo, SIL Open Font License, two files) and the old one removed.

What the choice cost: the Instagram posts no longer stand before the cars, as the owner had asked earlier the same day. In the first build they followed the whole car list; the finish review put their place to the owner as an open question, and on 2026-11-27 the owner chose "after first car": the posts stand after the first car and before the others, so the car list is in two pieces (one car, the posts, the other nineteen about two screens further down). Yellow, red, green and charcoal left the palette. The parallax on photos left with the old world.

Memorable moment: what the first car costs, drawn three and a half cells tall in the stroke of the firm's own logo, white on the azure plane, building itself as the page opens. (Until the owner's second word of 2026-11-27, see the last section, it was the count of cars drawn a quarter of a phone tall.)

Unresolved: P.IVA; the logo file is a redraw from the image the owner pasted, to be confirmed or replaced by the original; more photos of the place and people; morning opening time; social addresses.

## Direction contract

THESIS (amended 2026-11-27 at the owner's request; until then the drawn numbers were the count of cars and each car's own number): The lot is a specimen sheet. The whole page is graph paper whose cells every element snaps to, and the numbers that matter (what each car costs, the phone) are drawn large in the stroke of the firm's logo. Refused: a photo hero with the name on a gradient, rounded cards with price badges, a second accent colour, anything that floats off the grid, a slogan that grades the prices.

OWN-WORLD (amended after the finish review of 2026-11-27, which found the page below the list too plain: ink gained one plane): White paper ruled in square cells with pale azure hairlines; near-black ink for type, rules and numerals, for one plane (the three statements of "Prima di comprare") and for the foot that closes every page; the logo's azure for planes only (one carrying the first car, one carrying the phone number) and for the small triangle that marks what is open now. House numerals 0 to 9 built from the logo's two elements, the pill and the diagonal, at one stroke weight. Archivo for everything written, never taller than two cells. Square corners; controls are ink-outlined cells that fill with ink when chosen; lists are ruled on grid lines; photos stand unframed in whole-cell rectangles; a plane, azure or ink, is cut on one shallow diagonal that runs from grid crossing to grid crossing.

STORY (amended 2026-11-27): The visitor reads the mark and the name, reads one sentence (the price first, then your own mechanic), sees in a line of type how many cars are on sale, between which prices and when the list was checked, meets the first car on the blue plane with what it costs drawn large, its number and two facts (year and fuel), learns from one line that every car has a number to quote (beside the opening lines on a desk, under that car on a phone), sees the firm's own latest deliveries from Instagram, scans the other cars as entries each led by its price, reads on the ink plane that a mechanic may check any car, sees the place and the names of the people who sell there, and calls or writes on WhatsApp quoting a number.

FIRST VIEWPORT (amended 2026-11-27): Phone: a menu row; the logo with the name beside it and, under them, two lines (where the firm is, who you meet there); the business's own sentence in bold, three lines; under it a line of type with the count and the prices it runs between, and the line saying when the list was checked and whether the dealer is open; then, with nothing between, the azure plane, rising to the right on its diagonal, with the first car's name and number, its price in white numerals three and a half cells tall, its photograph across the whole measure and its facts under it (the line about the numbers, the order and the classes stand under that car). Fixed at the bottom, two cells: Call in ink with the number (the primary action) and WhatsApp in paper with an ink outline. Desk: the same sheet 74 cells wide; a header row with logo, name, menu and the two actions; the sentence, the line that counts and the status at the left, with the line about the numbers and the controls as a table of equal cells beside them; the plane with the first car large, its price drawn beside the photograph.

SIGNATURE (amended 2026-11-27): Numbers are built, not set. On load what the first car costs draws itself along its stroke in unit-sized steps; the phone number does the same as its plane arrives on scroll. Choosing a class or an order changes the cars' places: the one that now stands first rises into the first place from its foot, its plane with it (the place is a window; no car crosses the posts), and the others slide to their new cells (one that leaves the screen goes as far as its edge, one that arrives comes in from it). Motion grammar: stepped construction for numerals, exponential ease-out travel for entries; nothing fades in, floats or scales. A switch in the foot hides and shows the grid.

FORM: La Griglia: the catalogue challenger crouwel-grid-specimen fused with the firm's own logo, chosen by the owner on the decision page over the assigned candidate 4 of the 7 on the grounded list; seed:268824ce5b56a4ec.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Build and review record

Built in code on 2026-11-27 (no comp). The only shipping rasters are the business's own photograph of the premises and the site's copies of the Instagram photos; nothing was generated. The logo is a vector redraw, on the list of things for the owner to confirm.

Finish review, 2026-11-27, by a fresh general-purpose agent running the skill's degraded reviewer brief (the skill's own reviewer agent is not registered on this machine). Disposition: fix, eight material points. Kept by the reviewer: the phone's first screen as one poster, and the rule that azure appears twice and nowhere else.

Fix batch applied the same day:
1. Posts and people after the twentieth car: left as an open question for the owner (see above); the line about who you meet now shows on phones; PRODUCT.md corrected.
2. Engines: the first-entry rules written flat with one selector; the script moved to the head; Firefox 123 and WebKit (Playwright build 2248, macOS port) captured at phone, tablet and desktop, with no block off the grid in either. The Firefox frame the review compared had been shot at 04:49, before later changes to the stylesheet; the reshoot agrees with Chrome on all three points. Not done: a real iPhone. Measured in WebKit and filed in `.impeccable/review/webkit-checks.json`: the script that rounds blocks to whole cells adds 8px above the plane on a phone's first screen and 8px more inside the first car, and nothing on a desktop's first screen; that is the size of a jump on load, if first paint comes before the script.
3. The numeral 1 has its own width (2.5 units) and a solid flag; counts of 19, 11, 7 and 1 captured from the real templates.
4. A line above the list says what the numbers are for; "N." stands before each car's numeral.
5. Phone: the first entry opens with photograph and number side by side (whole above the bar at 390 by 844; 22px of the photograph at 375 by 667; none at 320 by 568). From 640px the classes and the order are one table of equal cells.
6. Two authored moves, not one per section: "Prima di comprare" on a plane of ink cut on the house diagonal, and the photograph of the place across the full measure with the names ruled under it. Posts, services and hours keep their plain form.
7. A rule of paper along the bar's upper edge.
8. A dot never opens or closes a line of facts; the tablet plane has the ruled facts table and full-measure actions; today's triangle follows the open state.

Found while recapturing, fixed in the same batch: on a full re-sort the list stood blank for about 200ms before entries slid in (an entry now leaves as far as the edge of the screen and arrives from it); the order control cut its longest label with an ellipsis on a phone and at 1024px (it is now as many cells wide as the label needs); the phone number in the empty-list message broke over two lines.

Verdict pass, same reviewer, 2026-11-27: five resolved (3, 4, 6, 7, 8), three partial (1, 2, 5), disposition still fix. The motion strips were judged enough to score the SIGNATURE, and it holds. What it left open, and what was done once in answer:
- Fix 1 waits on the owner: where the Instagram posts stand.
- Fix 2: one WebKit capture at 768 by 1024 showed the 0 of the count with the last 0.67 unit of its stroke undrawn, three seconds after load. Not reproduced: the page reported both animations finished with no offset, and seven other captures at that size (six of them taken to test it) drew the 0 whole. Cause not established. As a safeguard a number that has finished building is now marked by the script (`data-built`) and loses its dashes, so its finished state no longer depends on the build. No iPhone was at hand.
- Fix 5, short phones: not solved. At 375 by 667 and 320 by 568 the first car starts at the fold, and so it does on a 390 by 844 iPhone once Safari's bars are counted. The order control, the class filters and the line about the numbers stand between the count and the car; moving them under the first car is the way to bring the car back onto the first screen, and it is one piece of work with fix 1, to be put to the owner.
- Names: the "N." now hangs in the gap at the left of the figure and takes no width from the name; on a 390px phone one name of twenty still takes two lines ("Mercedes-Benz GLC 300"), where two did.
- Choosing a class no longer moves the table: from 640px the line that counts the class hangs under it, out of the flow.
- Re-sort: the first entry lies over the others and a leaving entry passes under the arriving ones, so no ink crosses the photograph coming in. The first frame still shows bare paper where the old plane stood.
No second verdict was asked for after this batch.

Evidence (local, never committed): `.impeccable/review/`, reshot in Chrome, Firefox 123 and WebKit from the build that passed `npm run verify` (62 tests) after the last change. Motion as strips of eight or nine frames: `motion-count-strip.png`, `motion-call-strip.png`, `motion-repark-strip.png`, `motion-repark-mobile-strip.png`, `motion-filter-strip.png`. WebKit measurements: `webkit-report.json`, `webkit-checks.json`.

## The owner's choice and the split list

On 2026-11-27, asked where the Instagram posts should stand, the owner answered "after first car". Built the same day:

- The car list is two lists. The first car of the list has a place to itself under the count, on the plane; the posts follow; the other cars follow under a heading of their own ("Le altre auto"). With no posts the two lists stand together and there is no heading. One car alone has no second list and nothing to sort or filter.
- Phone: the line about the numbers, the order and the classes left the space between the count and the first car and stand under that car. They are written twice in the page and shown once (beside the count from 640px), each in the order it is seen in; the small script keeps the two sets the same.
- Movement: the first place is a window cut at its foot. The car that takes it rises into it from there with its plane; no car travels across the posts. Among the others the entries slide as before. With the posts between the lists the others are seldom on screen with the controls, so what a visitor sees of this movement is the first place changing. The first frame still shows bare paper where the old plane stood.
- The heading of the other cars reads "L'altra auto" when one is shown and is put away when a chosen class leaves none.

Measured in Chrome (WebKit gives the same figures): on a 390 by 844 screen the first car's photograph, number, price, name and facts are whole above the bar (the photograph starts at 510px; it started at 600px). On 390 by 664, an iPhone with Safari's bars, 93px of the photograph and of the number show; the price is under the bar. At 375 by 667 the number and 106px of the photograph; at 320 by 568, 63px of both. Tablet and desk first screens are as they were. The other cars started at 1890px on a 390px phone (1815px on a tablet, 2394px on a 1440px desk); with the links added after the second verdict they start at 1995px, 1905px and 2470px.

Found while reshooting, and fixed: in browsers without `calc-size()` (Safari, Firefox) the script that rounds blocks to whole cells measured a block while the block around it was still held at an older height, so the head of the list stayed 45px too tall on a phone in WebKit. It now lets every block go before measuring any. In the table beside the count the order control was read by the keyboard before the classes, though it is seen after them: it is now written where it is seen.

Not done: a real iPhone. Not solved: on an iPhone with Safari's bars the first car's price is still under the bar. A jump on load is still possible where first paint comes before the script (WebKit, measured: 1.5px above the first car on a phone; under its photograph the facts can move by 8px and the two cells by up to 25px, which on an iPhone with Safari's bars is below the first screen; 9px above the plane on a tablet; nothing on a desk's first screen). The browser script has no automated test.

Evidence for this step (local, never committed; since replaced by the set named in the next section, and kept in `superseded-2026-11-27-before-bridges/`): reshot in Chrome (122 frames), Firefox 123 (13) and WebKit build 2248 (16) from the build that passed `npm run verify` (65 tests) after the last change; three frames with reduced motion asked for (no animation runs). Sheets: `overview-phone.png`, `overview-desktop.png`, `overview-states.png`. Motion strips: `motion-repark-strip.png`, `motion-repark-mobile-strip.png`, `motion-filter-strip.png`, `motion-filter-mobile-strip.png`, `motion-rest-strip.png` (no posts: the others sliding), with the count and call strips as before. WebKit measurements: `webkit-report.json`, `webkit-checks.json`. The frames of the build before the split are in `superseded-2026-11-27-before-split/`. Also filed: three frames of the page with its script taken out (`state-noscript-*.png`: the cars, the posts and the line about the numbers are all there; the order and the classes are not shown). One rule was added after the frames were shot, for print only (a heading is not left alone at the foot of a sheet); it was checked on a printed PDF, and the gate passed again after it.

## Second verdict and the two links across the posts

Second verdict, 2026-11-27, by the same reviewer (resumed), on the split list. Points 1, 2 and 5 of its first verdict: resolved, all three. The SIGNATURE holds. Disposition: fix, for one thing the split broke and one fault in the evidence:

- The order and the classes stood on one side of the posts and most of the cars they govern on the other, with nothing to say so on either side: a visitor who chose a class met the posts next, and one who started from the nineteen cars had no sign that they could be ordered or filtered, nor of the order and class in force. The reviewer asked that the controls stay where they are (at the head of the others they would hide the top result) and that the posts be bridged from both ends.
- The strip of the count showed the number whole in its first three frames. The page was not at fault: winding an animation back into its delay makes the browser announce that it has ended, and the page (rightly) takes that for a finished number. The capture now keeps that announcement from the page.

Done once in answer, the same day:

- Under the first car, a link to the others that says how many they are ("Vai alle altre 19 auto"; "Vai alle altre 6 auto" with a class chosen; gone when a class has one car). It is there without the script too, and at every width.
- At the others, the heading now says how many they are ("Le altre 19 auto"), and under it stand the order and the class in force and the way back ("Ordine: Più recenti. Classe: tutte. Cambia ordine o classe"). The way back lands on the controls that show and puts the keyboard there. From 1024px that line stands beside the heading from cell 27. When a class leaves no other car the line says so.
- The count was shot again frame by frame (empty at 0 and 90ms, whole at 860ms) and, as a second proof, nine fresh loads of the page were each stopped a little later, with no winding of any clock: `motion-count-live-strip.png`.
- Firefox: in its headless mode photographs marked to load late never start, so the first set showed empty boxes. They are now asked for at once before the shot, and they show; what this does not prove is Firefox's own late loading.

Checked by driving the page (Chrome, 390, 768 and 1440 wide): the link to the others lands with their heading two cells under the top of the screen (under the row that stays, on a desk); the way back leaves the controls in view with the keyboard on the order control; in every state of class and order both ends say the same number.

Not done:
- The reviewer's optional point (hold the old car until the new one has risen over it, to take away the bare first frame of a change): left as it is.
- iOS: an attempt to open the page in Safari in the iOS Simulator was declined by the owner at the access prompt. No iPhone, real or simulated, has shown this page.
- No third verdict was asked for.

Evidence (local, never committed): `.impeccable/review/`, reshot in Chrome (124 frames), Firefox 123 (15, photographs fetched) and WebKit build 2248 (18) from the build that passed `npm run verify` (65 tests) after the last change; four frames without the script; three with reduced motion asked for. The frames the second verdict was given on are in `superseded-2026-11-27-before-bridges/`.

## The owner's second word: the count goes small, the price leads

On 2026-11-27, seeing the page built, the owner wrote: "Definitely tone down the header with the number of cars available that shouldn't be so prominent. Focus more on communicating the price worthiness of the business." Built the same day:

- The count is no longer drawn. It is the heading of the list in a line of type, with the lowest and the highest price of the list worked out from the cars ("20 auto in vendita, da € 2.800 a € 59.900").
- The list opens on a sentence from the content file (`texts.lotTitle`): "Prima il prezzo. Poi falla vedere al tuo meccanico." It restates the dealer's own promise of a check by the buyer's mechanic. It is on the list of things to confirm. No claim that the prices are low, fair or the best was given, and none is made.
- What a car costs is now the drawn number: a quarter of a cell to the unit on an entry, half a cell on the first car, the euro sign in type after it. A car's own number is set small ("N. 7"). A car with no price says so in words.
- The build on load moved from the count to the first car's price (480ms a digit, 80ms apart).
- The first car on a phone lost the side-by-side composition of the sketch: name and number, price, then the photograph across the whole measure. Its words are one block in the page, so beside the photograph they are one column.

Measured in Chrome, with WebKit block for block the same at 768 and 1440 (at 390 the two differ by one cell in "Chi siamo", where the lines break differently; not part of this change): first screens as written in DESIGN.md. On 390 by 664 the price is now whole above the bar.

Found and fixed on the way: in browsers without `calc-size()` the script measured a block at the height its row stretched it to, so the first car stood one cell taller on a tablet in WebKit; and Firefox 123 shared out the spare height beside the photograph differently, which the single column removes. Firefox 123 still breaks the line under "Le altre 19 auto" in two on a tablet where Chrome keeps one.

Not done: no reviewer verdict on this step; no iPhone; the browser script still has no automated test. Not explored: AutoScout24's own price rating, which the stored data does not carry.

Evidence (local, never committed): `.impeccable/review/`, from the build that passed `npm run verify` (67 tests): Chrome 133 frames plus four without the script and two with reduced motion, WebKit build 2248 (18), Firefox 123 (6 with measures); `before-after-phone.png`, `before-after-desktop.png`, `overview-*.png`, `motion-price-strip.png`, `motion-price-live-strip.png`. The earlier set is in `superseded-2026-11-27-before-price/`.

## After the critique of 2026-11-27: price read against year and kilometres

A two-reviewer critique (22 of 32; saved in `.impeccable/critique/`) found that the page showed price as size, not as worth. The owner chose that point first. Done: the four facts stand straight under each price, above the photograph, the year and the kilometres in ink at 600; the lowest price in the line that counts the cars is a link that puts the cheapest car first. Not done: what a price includes (the dealer has not said); the other four points of the critique. Checked in Chrome only, at phone and desk width; the first-screen measures in DESIGN.md were not taken again.

Second point of that critique, done the same day at the owner's word: the three promises are named under the first car (`ul.pledges`), each cell a link to "Prima di comprare". Looked at in Chrome at 500, 768 and 1440 wide; a first draft carried a small triangle in each cell, taken out because it read as a menu and broke the rule that keeps the triangle for the open state.

## Polish pass of 2026-11-27 (evening)

Independent pass after the boxed cars and the posts on ink. Measured in Chrome at 390, 768 and 1440 by reading every edged element against the grid. Fixed:
- Every box in the list of the others was a whole number of cells plus one pixel tall (both its rules lie on lines), so each row pushed the next one a pixel off the grid and everything after the list stood 4px off its lines on a phone, 7px on a desk. A box now gives that pixel back (`margin-bottom: -1px`): 210 edged elements on the grid at all three widths.
- The rule meant for a car with no version (`.car__head:last-of-type`) matched every car, so a cell of paper stood between each name and its version. Now `:not(:has(~ .car__version))`: the version stands under the name, each box one cell shorter.
- Today's row of the hours, set bold, pushed its two ranges out of the columns of the other days: each range now has the width of the widest one set bold.
- "Seguici su Instagram" took two lines on a phone in a cell 65px tall: it is four cells there (60px), three from 640px.
- The small print under the list was of free height, so the button under it missed the line on a phone: it now snaps, and the rule above it takes its pixel from the padding.
`npm run verify` passed (68 tests). Not checked: Firefox, WebKit, an iPhone.

## The owner's word of 2026-11-27: no text animation

"remove all the text animation effects. Cleanup the code". Done: the drawn numbers (the first car's price on load, each other price as its box arrives, the phone number as its plane arrives, the 404) no longer build themselves; they stand whole from the first frame. Removed with them: the `build` and `place` keyframes and their rules, the `num--lead` and `num--arrive` classes, the script that set `data-build` / `data-built` and its two IntersectionObservers, and the stroke lengths (`--i`, `--len`, `--steps`) written on every digit. The SIGNATURE's stepped construction is gone; the cars changing places is the one movement left. DESIGN.md, AGENTS.md and the sidecar say so.

## 2026-11-28: the classes as a table on a phone

The owner did not like the class filters cut at the edge of a phone screen ("I don't like this area where the category is outside the screen"). Asked by buttons between a table, an index and two menus, he chose the table. The classes and the order are now one table of equal cells at every width; on a phone it is two cells of 11 across (four rows for today's seven classes and the order), the order in the cell after the last class, as on a tablet and a desk. Nothing slides. Under 360px the cells keep half a cell of padding so "Prezzo più basso" still stands whole (measured at 320px: 107.6px of words in 108px). Checked in Chrome at 320, 390 and 1440: no cell overflows, the page is never wider than the screen, choosing a class prints its line under the table.

## 2026-11-28: no grid switch; a bar that invites

The owner: "Remove the button at the bottom to switch the grid. The grid is always there, and there is no option to disable it. Also, the buttons at the bottom of the screen need to be more inviting and visible." The switch is gone from the foot, the script and the styles; the foot is two columns from 640px. For the fixed bar, asked by buttons between blue with signs, ink and larger, and an all-blue band, he chose blue with signs. The bar is now five cells of its own measure tall (75px at most on a phone, 72px on a tablet). Call is azure: a drawn handset, "Chiama" small over the number large. WhatsApp keeps paper and its 2px ink outline: a square speech balloon, "Scrivici su" small over "WhatsApp" large. Azure is now also this one cell; DESIGN.md's Two Planes Rule names it as the exception. Checked in Chrome at 320, 390 and 768: both cells fit their words (at 320 the signs step aside and the large line is 1.125rem), and the bar does not merge with the first car's plane (the photograph and the paper rule stand between).

## 2026-11-28: the top car stays fixed and stands again in the list

The owner: "Whatever car is displayed at the very top needs to be repeated in the list because otherwise it's very confusing. The 1st element is very far away from the others." By buttons he chose to keep the top car fixed. Spec: `docs/superpowers/specs/2026-11-28-top-car-in-list-design.md`. With the posts between, the top `<ol>` carries `data-fixed` (not `data-first`) and the newest car without an id. The list after the posts holds every car under "Tutte le N auto", with "Vedi tutte le N auto" under the top car, and the order and the classes move only the list. The cheapest-price link sorts the list and lands on its heading. Without posts nothing changed. Checked in Chrome at 390: the top stays N. 7 through "Berlina" and "Prezzo più basso"; the list shows 20, then 7, then sorted by price from € 2.800; each #auto-N exists once; no console errors.

## 2026-11-28: no paper between the first car's plane and the posts'

The owner, on a screenshot of the strip of paper that held "Vedi tutte le 19 auto" between the azure plane and the ink one: "remove the white part, the black diagonal box goes up, and maybe over the black but under the buttons" (read as: over the blue plane, under the car's two cells). With the posts between (`lot--split`), the top `<ol>` is no longer clipped at its foot, the azure plane runs on down, and the ink plane of the posts, painted later, is laid over it on the same diagonal: its upper edge stands two cells under the car at the right edge of the screen, where the azure used to end. The link is held out of the flow (absolute, at the left, where the azure runs deepest): paper on azure, straight under the car's two cells on a phone, a cell under the photograph from 640px. The posts' heading still stands two cells under the plane's upper corner at the left. Checked in Chrome at 320, 390, 768 and 1440: no paper strip, the link clears the diagonal by 18px at 320 and more above, the link still lands on the list; no console errors.

## 2026-12-02: the Google score stamp

The owner, through `/impeccable delight`: "add a review score at the top, on the right of the 'Le auto della famiglia...' and on the top on mobile, slightly crooked and stylish", with the score from Google. Google cannot be reached from the cloud session where this was built, so the owner gave the figures by hand: 4,7 from 49 reviews, read on 2026-12-02. They are in `reviews` in the content file; the validator checks them and warns after 90 days.

Delight thesis: the visitor should feel that other people from Catanzaro have already bought here and were glad of it, said the way this sheet says things: a stamp pressed on the specimen sheet, the score drawn in the firm's own numerals. Built: a link of whole cells with a double ink rule, paper inside, turned -3° (-4° on a wide desk); the score as two drawings with the comma in type; five ink stars filled to the score; "49 recensioni su Google". Above the sentence at the right on phone, tablet and desk under 1280px; from 1280px in the field right of the sentence, out of the flow. At 1024px beside the sentence it ran into "falle vedere", hence the 1280px threshold. No motion; ink only; not in the structured data.

What it cost: on a phone the stamp is five cells above the sentence, so the first car starts 75px lower (measured in Chrome: the first car's price ends at 585px; at 390 by 844 the bar starts at 768px, and at 390 by 664, an iPhone with Safari's bars, at 588px, so the price is still whole above the bar there, by 3px). The Price First Rule and the rule against anything between the top and the opening lines now name the stamp as their exception.

Checked in Chrome at 320, 390, 768, 1024, 1280 and 1440 wide. `npm run verify` passed (76 tests). Not checked: Firefox, WebKit, an iPhone; no reviewer verdict.

Same day, the owner: "shrink it on small phones". Re-measured first: at 320 by 568 the first car's price was 93px short of the bar, and only 60px of that was the stamp (without it the price was still cut). So under 360px three things change together: the stamp folds into one line two cells tall (`--nu: 0.16`, turned -2°), the sentence steps down to the subhead step, and the first car's name to 1.125rem (the step the bar's large line already takes there). Measured in Chrome: the price is whole above the bar at 320 by 568 (15px spare), 340 by 600 (53px) and 359 by 640 (93px); nothing is wider than the screen; from 360px nothing moved. With a first car whose name takes two lines even at 1.125rem, the spare at 320 is 24px less. Not checked: Firefox, WebKit, a real small phone.

## 2026-12-02, later: yellow stamp, digits in type, planes closer

The owner, through `/impeccable`: "The review score needs to be yellow. The phones that you're using look weird; maybe you're kind of drawing them on the fly. Also, the spacing between these sections, the white and blue, and the blue and black, is too much, so reduce it." Three things were asked by buttons before anything was built:

- "Phones" could be the drawn digits (a dictated "fonts") or the handset in the Call cell. Of stamp digits only, all drawn digits, or the handset, he chose **all drawn digits**.
- How much yellow: of whole stamp, stars only, or the stamp laid over the azure on a desk, he chose **the whole stamp** (the recommendation).
- How much closer: of halve, tightest, or a little less, he chose **halve** (the recommendation).

Built:

- The house numerals are gone. `numerals()` now returns a line of type (`<span class="num …" data-digits aria-hidden>`), and `.num` sets it in Archivo 800, tracking -0.02em, tabular: ten units of type on a line of seven. Archivo's digits are 0.70 of their size tall (measured in the page), so a figure fills exactly the box its drawing had and every `--nu` step and `data-digits` rule stayed as it was. Prices, the phone number, the 404 and the score ("4,7" as one figure; the comma no longer needs a rule of its own). This ends the THESIS's "numbers are built, not set" and the SIGNATURE's last trace: the numbers are set. What is left of the world: the squared paper, the planes on one diagonal, the logo's azure, the size of the figures.
- The stamp is yellow (`--yellow: #ffd60a`, ink on it about 14 to 1): the one yellow thing on the page. Paper in print.
- `--cut` 4/5/8 became 2/3/4. Opening lines to first car: 90 to 60px at 390, 190 to 114px at 1440. Car's two cells to the posts' heading: 120 to 90px and 228 to 152px. The ink plane of "Prima di comprare" and the azure plane of the phone number flattened with them: one diagonal.

Found on the way and fixed:

- On a small phone (cell under 13.4px) a control is four cells tall, so "Vedi tutte le 20 auto" sat half a cell lower and came within 5px of the flatter ink edge. Its words now keep their place a cell and a half under the car at every width; the room for the thumb grows downwards. Clear of the ink by 11px at 320, 13px at 360, 18px at 390 (line box to edge).
- On a tablet a price of five figures set in type is half a cell wider than its drawing was and touched the edge of its column (2px to spare at 768, 3px over at 640). The photograph is 24 cells wide there, not 26; the words have 20. Spare now 21px at 640, 32px at 768, 49px at 1023.

Measured in Chrome at 320, 360, 375, 390, 640, 768, 1023, 1024, 1280 and 1440 wide: every figure a whole number of quarter cells tall as before, every `data-snap` block on whole cells, no page wider than its screen; prices of six and seven figures tried in the first place and in the list at 320, 390, 640, 768, 1024 and 1440 (they step down where they did). First-screen measures retaken and written in DESIGN.md. `npm run verify` passed (75 tests: the numerals' six tests became five, since there are no strokes left to check).

Not checked: Firefox, WebKit, an iPhone; no reviewer verdict. Not touched: the handset and the balloon of the bar. Seen and left: at 320 wide "Semiautomatico" is cut with an ellipsis in the first car's facts, which the rules forbid; it was so before this change.

## 2026-12-02, after the critique: the road to the list

A two-agent critique of the build above (25 of 36; saved in `.impeccable/critique/`) put first that the list of cars is far down and reached by a line of small type. Asked by buttons, the owner chose that point alone ("Road to the car list", "Just the first pick") and to keep both of his choices of 2026-11-28 (the top car repeated in the list, the posts between). Built:

- "Vedi tutte le 20 auto" is a cell of paper on the azure, a cell under the car: the whole measure on a phone, as wide as its words from 640px. In the flow on a phone and a tablet; out of it on a desk, under the photograph, so the planes there are as close as before (152px from the car to the posts' heading at 1440).
- "20 auto in vendita" in the opening lines is a link to the same heading (only with the posts between; otherwise the list is right there).
- On a phone the three posts are one size (12 by 15 cells); the first was 16 by 20.

What it cost and what it did not buy: on a 390px phone the list's heading stands at 1725px, 15px higher than before (the cell took 60px, the smaller post gave back 75px); from the car's two cells to the posts' heading is 150px, where the halving had left 90px, now with a control in it and not bare azure. On a tablet the cell adds 60px and nothing gives it back (the heading of the list at 1650px, was 1590px). The list is no nearer in any way that matters: it is easier to reach. The repeat of the top car, which costs a screen, stays by the owner's choice.

Measured in Chrome at 320, 390, 640, 768, 1024, 1280 and 1440: the cell is three cells tall (four where a control is), clear of the ink edge by 26px or more on phones and tablets, 14px at 1024 and 25px at 1440; nothing off the grid, no page wider than its screen. Clicked at 1440: lands with the list's heading under the row that stays. `npm run verify` passed (75 tests). Not checked: Firefox, WebKit, an iPhone; the other four points of the critique are open.
