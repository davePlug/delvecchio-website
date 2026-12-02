---
name: Scuderia Del Vecchio
description: A used-car dealer's site set as a specimen sheet — squared paper that everything snaps to, the numbers that matter set large in the heaviest Archivo, ink for the rest, the logo's blue for two planes, and one yellow stamp.
colors:
  paper: "#ffffff"
  ink: "#0e0e10"
  azure: "#0071bc"
  yellow: "#ffd60a"
  grid-line: "#e2edf8"
  cell-tint: "#e9f2fa"
  ink-secondary: "#4a4d55"
  on-ink-secondary: "#c2c5cc"
typography:
  headline:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.022em"
  subhead:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.32
    letterSpacing: "-0.018em"
  name:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.012em"
  lead:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.46
  body:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.46
  small:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.32
  micro:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.32
rounded:
  none: "0px"
spacing:
  hairline: "1px"
  quarter-cell: "3.75px"
  half-cell: "7.5px"
  cell: "15px"
  cell-max: "22px"
  margin: "30px"
  control: "45px"
  section-gap: "90px"
  fixed-bar: "75px"
components:
  button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.none}"
    padding: "0 22.5px"
    height: "45px"
  button-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.small}"
    rounded: "{rounded.none}"
    padding: "0 22.5px"
    height: "45px"
  button-ink-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  button-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.none}"
    padding: "0 22.5px"
    height: "45px"
  class-filter:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.none}"
    padding: "0 15px"
    height: "45px"
  class-filter-hover:
    backgroundColor: "{colors.cell-tint}"
    textColor: "{colors.ink}"
  class-filter-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  order-control:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.none}"
    padding: "0 30px 0 15px"
    height: "45px"
  entry-write:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.micro}"
    rounded: "{rounded.none}"
    padding: "0 4px"
    height: "45px"
  entry-open:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.micro}"
    rounded: "{rounded.none}"
    padding: "0 4px"
    height: "45px"
  bar-call:
    backgroundColor: "{colors.azure}"
    textColor: "{colors.paper}"
    typography: "{typography.small}"
    rounded: "{rounded.none}"
    height: "75px"
  bar-whatsapp:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.none}"
    height: "75px"
  plane:
    backgroundColor: "{colors.azure}"
    textColor: "{colors.paper}"
    padding: "30px"
  plane-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding: "30px"
  service-cell:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.none}"
    padding: "0 7.5px"
    height: "45px"
  foot:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink-secondary}"
    typography: "{typography.small}"
    padding: "30px 30px 45px"
---

# Design System: Scuderia Del Vecchio

## Overview

**Creative North Star: "La Griglia"**

The lot is set as a specimen sheet. The whole page is squared paper, white ruled in pale blue, and one square cell is the unit of everything on it: a page is always a whole number of cells wide, margins and gaps are counted in cells, and every photograph, control, table row and coloured plane starts and ends on a line. The grid is not a pattern laid behind a layout. It is the layout, left showing.

On that paper two things are written. The numbers that matter to someone choosing a car (what each car costs, and the number to call) are set large, in Archivo 800. Until 2026-12-02 they were drawings, house numerals built from the two elements of the firm's logo; the owner found them odd ("the fonts that you're using look weird; maybe you're kind of drawing them on the fly") and asked that every drawn digit be plain type. Words are set in the same Archivo and never grow taller than two cells. Hierarchy is the distance between those two sizes: on the first car's plane a price three and a half cells tall, and above it a sentence at thirty pixels.

The palette is the logo's: near-black ink, white paper, and its blue. The blue is kept for two planes, cut on a shallow diagonal that runs from one grid crossing to another (one carries the first car of the list, the other the phone number), for the Call cell of the bar fixed to the foot of a phone screen (the owner, 2026-11-28: the buttons at the bottom "need to be more inviting and visible"), and for the small triangle, the logo's own, that says the dealer is open. Ink, besides writing and ruling everything, lays one plane of its own on the same diagonal, under the three things a buyer may ask for before deciding, and closes every page as its foot. The owner asked on 2026-11-27 for a redesign "more creative and artistic", with nothing of the previous look to survive and no look ruled out "as long as people still trust the dealer"; this direction was picked from a hand of three. Seeing it built, the owner asked the same day to "tone down the header with the number of cars available that shouldn't be so prominent" and to "focus more on communicating the price worthiness of the business": the count, until then drawn across the top of the home page, became a line of type, and the large figures moved to the prices. Trust is carried by plain facts in plain order: every price drawn where it cannot be missed, the count and the prices it runs between with the time they were checked, real photographs unframed, the people named, the hours as a table.

**Key Characteristics:**
- Squared paper as the ground of every page: square cells (15px on a 390px phone, never over 22px) ruled with 1px pale-blue lines. A sheet is 26 cells wide on a phone, 50 on a tablet, 74 on a desk.
- Everything with an edge sits on the grid: photographs, controls, table rows, planes. Blocks of free height are rounded up to whole cells so that what follows starts on a line.
- Large figures in Archivo 800, all digits one width, each number in a box of grid cells exactly as tall as its digits. They show what each car costs, the phone number, the Google score and the 404. How many cars there are is a line of type, and a car's own number is set small ("N. 7").
- One typeface for everything written: Archivo, 400 for text, 500 to 600 for controls, 700 for names and headings. Nothing set in it is taller than two cells.
- Three colours and one stamp: paper, ink, and the logo's azure, with yellow on the Google score stamp and nowhere else. Azure is two planes, the Call cell of the fixed bar and one triangle; it is never a text colour, a border or any other button. Ink is everything written and ruled, one plane, and the foot.
- Square corners, 1px ink rules on grid lines, no shadows, no gradients, no cards.
- Movement of one kind: the cars change places when the list is sorted or filtered (the one that takes the first place rises into it with its plane, the others slide to their new cells). The large figures stand whole from the first frame (the owner, 2026-11-27: "remove all the text animation effects"). Nothing fades in; photographs do not move.

## Colors

The palette is read off the logo: its black, its blue, and the white it stands on.

### Primary
- **Ink** (`ink`): all type on paper, the large figures, the 1px rules of lists and tables, the outline of every control, the fill of a chosen or primary control (Call, "Scrivi su WhatsApp" under a car, the chosen class), the plane under "Prima di comprare", the foot of every page.

### Secondary
- **Azure** (`azure`): the logo's blue. Two planes on the home page, each cut on a diagonal: under the first car of the list, and under the phone number at the foot. The Call cell of the bar fixed to the bottom of a phone or tablet. One mark: the small downward triangle before "Aperto fino alle…" and before today's row in the hours, while the dealer is open. Also the caret, text selection on paper, and the triangle inside the logo itself.

### Neutral
- **Paper** (`paper`): the ground of every page; the fill of controls at rest; type, figures and rules on a plane and on the foot.
- **Yellow** (`yellow`): the Google score stamp, and nothing else. The owner's word of 2026-12-02 ("the review score needs to be yellow"); asked how much of it, he chose the whole stamp. Ink on it stands at about 14 to 1.
- **Grid Line** (`grid-line`): the 1px ruling of the paper. Nothing else is this colour.
- **Cell Tint** (`cell-tint`): a control under the pointer; the rectangle of a photograph that has not loaded.
- **Ink Secondary** (`ink-secondary`): secondary text on paper (a car's facts and version, section openers, the status line, roles), and the triangle when the dealer is closed.
- **On Ink Secondary** (`on-ink-secondary`): secondary text on the ink plane and on the foot.

### Named Rules
**The Two Planes Rule.** Azure fills two planes on the home page (the first car, the phone number) and none on the others. A third azure plane, an azure button (the Call cell of the fixed bar is the one exception, the owner's choice of 2026-11-28), azure text or an azure border turns the accent into decoration. On an azure plane, type is paper and nothing is dimmed: white on azure is 5.1:1, and a greyed white would fall under 4.5.

**The Two Ink Planes Rule.** Ink lays two planes on the home page, cut on the same diagonal as the azure ones, and they never stand next to each other: the Instagram posts, between the first car and the others, and the three statements of "Prima di comprare", after the whole list. On both, type and rules are paper and second lines are on-ink secondary. The posts took their plane on 2026-11-27, when the owner found them on paper "not contrast enough" with "too much white space". A third ink plane, or two in a row, would turn the sheet into alternating bands; with no car or one car on sale the two do meet, and that is accepted. The plane of the posts is laid over the foot of the first car's azure plane: the two meet on the diagonal with no paper between (the owner, 2026-11-28).

**The Triangle Is Live Rule.** The logo's triangle, drawn small, marks what is true now: it stands before the open line and before today's row in the hours. It is azure only while the dealer is open; closed, the same triangle is grey in both places. It never bullets a list or decorates a heading.

**The Paper Shows Rule.** Nothing hides the grid except a photograph, a plane and the foot. Controls at rest are paper with an ink outline; the services table and the hours have no fill at all. The grid is always there: nothing puts it away (the owner removed the switch from the foot on 2026-11-28).

## Typography

**Display voice:** Archivo 800 at figure sizes, for numbers only; the markup comes from `src/lib/numerals.mjs`.
**Text Font:** Archivo (variable, weight 100 to 900, normal width, upright; self-hosted in two subsets), with Helvetica Neue, Helvetica and Arial as fallback.

**Character:** Archivo is a sturdy neutral grotesque, close in bearing to the Helvetica of the sketch the owner picked. It says things plainly and leaves the drama to size: the same face, at its heaviest but one, for the numbers a buyer is looking for.

### Hierarchy
Every size is a custom property; nothing is set outside these steps. Line heights are rounded to a whole number of quarter cells, so the values below are the targets.

- **Figures** (Archivo 800, tracking -0.02em, lining and tabular; the size is ten units of type on a line of seven, a unit being a seventh of the figure's height, so the digits, which are 0.7 of their size tall, fill the line from head to foot): what a car costs at a quarter of a cell to the unit (the figure is 1.75 cells tall and, with the quarter cell above it, makes two cells); what the first car costs at half a cell (3.5 cells; four with the half cell above it); the digits of a price in groups of three, a space between groups; a price of seven figures keeps to the quarter where the half would not fit (below 1024px), and one of six does beside the photograph on a tablet; the phone number at half a cell, and 1 cell from 1024px; the Google score at 0.35 of a cell (0.5 from 1280px, 0.16 under 360px); the 404 at 1 cell, 2 from 640px. They take the colour of the text around them.
- **Headline** (700, 1.875rem; 2.125rem from 640px, 2.25rem from 1024px; line-height about 1.12, tracking -0.022em): section headings, the sentence that opens the car list (with none, the line that counts the cars), the street name, the title of an inner page, the euro sign after the first car's price, and the first car's name from 1024px.
- **Subhead** (700, 1.5rem, tracking -0.018em): a promise; the business name on a tablet.
- **Name** (1.375rem, or 1.45 cells where that is smaller, so the name fits beside the logo on any phone; tracking -0.015em): the business name, the words on the real sign at 700 and the word before them at 400.
- **Title** (700, 1.25rem, line-height about 1.12, tracking -0.012em): a car's name, the euro sign after an entry's price, a price that comes in words ("Prezzo su richiesta"), the people's names, the headings inside the privacy page.
- **Lead** (400, 1.0625rem, ink secondary, at most 46ch): the sentence that opens a section.
- **Body** (400, 1rem, line-height about 1.46, at most 58 to 68ch): paragraphs, the hours, the facts of the first car from 640px.
- **Small** (0.875rem; 400 for facts, captions and the foot, 500 to 600 for controls): a car's two facts and version, a car's own number ("N. 7", 600), class filters, the order, buttons, the bar, services, and from 640px the line that counts the cars (600).
- **Micro** (0.8125rem; 400 to 600): the menu on a phone, the line that counts the cars on a phone (600), the status line, the two lines under the logo, the line about the cars' numbers on a phone, the two cells under a car on a phone.
- **Numerals in text**: lining everywhere; tabular for prices, the phone number in the bar, hours and counts.

### Named Rules
**The Large Price Rule.** What a car costs and the number to call are set as large figures, hidden from screen readers, and the same number stands beside each as text with the words it needs ("Prezzo € 36.900", "Chiama il…"). The euro sign is set in Archivo after the figure, on the line the figure stands on, and takes no height of its own. How many cars there are is never a large figure: it is a line of type. A car's own number is set small at the end of the line that names the car ("N. 7"), and a line at the head of the list says what it is for: a number to quote, not a rank or a count. The figure sizes are for numbers only: never words, never initials, never decoration, never a number that is not real; a car with no price says so in words.

**The Two Cells Rule.** No word is taller than two cells (the headline step); only the large figures are. If a line of words seems to need more size, it is asking to be shorter.

**The One Face Rule.** Archivo, upright, normal width. No italic, no second family, no monospace, no tracked capitals.

## Layout

The page is a sheet of squared paper, and the cell is its only unit.

- **The cell.** The largest whole number of pixels that lets the sheet's cells fit across the page, never over 22px: 26 cells across below 640px, 50 from 640px, 74 from 1024px. What is left over is shared between the two edges. The ruling is drawn from that same edge, so a thing placed on a whole cell sits on a line. The page measures itself (container units), so a scrollbar never breaks the count; a browser too old for that counts the cells across the screen instead.
- **Margins.** Two cells on each side; the content is 22, 46 or 70 cells wide. A plane and the foot run to the edges of the screen; their contents keep the margin.
- **Whole cells.** Photographs, controls, table rows and the gaps between blocks are whole cells. A block of free height (a heading with its sentence, a car's facts) carries `data-snap` and is rounded up to whole cells: in CSS where the browser can (`calc-size`), by the small script elsewhere. Sub-cell space lives inside such a block as padding, never between blocks as margin. A car's name (with its number) and its price are two such blocks; in the price the figure and the sub-cell space above it make whole cells by themselves (a quarter of a cell and 1.75; half a cell and 3.5).
- **Controls.** A control is the smallest whole number of cells that is at least 40px tall: 45px on a 390px phone. It is as many cells wide as its longest label needs: no label is cut short.
- **The top.** Phone and tablet: a row of menu links, then the logo (3 cells tall) with the name beside it, and under them, across the whole measure, two lines: where the firm is, and who you meet there. Desk: the same two lines as one line of words that scrolls away (the first at the left, the second at the right), then a row 4 cells tall that stays at the top with the logo, the name, the menu and Call and WhatsApp, closed by a 1px ink line.
- **Call and WhatsApp.** Below 1024px a bar fixed to the bottom of the screen, 5 cells of its own measure tall (75px at most on a phone; 72px on a tablet), with a 1px rule of paper along its upper edge so that it is still a bar over a plane or the foot: Call in azure with the number, WhatsApp in paper with a 2px ink outline, the two of the same width (the owner, 2026-11-28; see Fixed bar under Components). From 1024px the same two cells stand in the row that stays.
- **The opening lines.** Phone: the business's own sentence at the headline step (three lines on a 390px phone), under it the line that counts the cars and names the lowest and the highest price ("20 auto in vendita, da € 2.800 a € 59.900"), then the status line, and nothing more: the first car follows at once. With no sentence, the line that counts is the opening line, at the headline step. From 640px these lines stand at the left, 22 cells wide (24 on a desk); beside them, from the top, the line that says what the cars' numbers are for, and the classes and the order as one table of equal cells, 11 cells each: two across on a tablet, four on a desk. On a desk this second column starts at cell 27, as the second column of every section below it does.
- **The cars, in two lists.** The first car of the list, in whatever order it stands, has a place to itself straight under the opening lines: the whole width, on the azure plane. On a phone it reads as any entry does, top to bottom: its name with its number, its price at twice the size of the others', its photograph across the whole measure (22 cells by 16), its facts and two cells. From 640px its photograph stands at the left (26 cells by 20; 40 by 30 from 1024px) and its words in one column at the right: name and number, price, the two facts as a ruled table, the version; its two cells run under both on a tablet and stand at the foot of that column on a desk. The other cars are entries in a list of their own: one across on a phone, two from 640px, three from 1024px (22 cells each, 2 between), 3 cells between rows. When the Instagram posts stand between the two lists, the top car is fixed: it is the newest car and stays put whatever the list is sorted or filtered by, and it stands again in the list after the posts, which holds every car (the owner, 2026-11-28: far from the others, a car shown only at the top confused). A link under it, on its plane, leads to the list and says how many cars it holds ("Vedi tutte le 20 auto"); the ink plane of the posts is laid over the foot of that azure plane, with no paper between. The list opens under a heading that says the same ("Tutte le 20 auto"), with the order and the classes straight under it. The copy at the top has no address of its own (`#auto-N` is the list's) and the list's copy fetches its photo only when reached. With no posts they follow the first car as the next row would, with no link and no heading.
- **Under the first car, on a phone.** What stands beside the opening lines from 640px stands here instead, two cells under the plane: the line about the numbers, then the table of classes and order, two cells across, then the line that counts a class when one is chosen. With the posts in the page none of these stand here (they stand over the list after the posts): under the first car there is only the link to that list, at every width, on the plane. Above the car they would push it off the first screen. These things are written twice in the page and shown once; in both the order is the cell after the last class.
- **Order of the home page.** The top; the opening lines and the first car; the Instagram posts on their ink plane when there are any; the other cars; "Prima di comprare" on its ink plane; who we are (a few lines, the photograph of the place across the whole measure, the people ruled under it); the services; hours and address; the plane with the phone number; the foot. Six cells of paper between sections, eight from 1024px. The posts are the exception: their plane is laid over the foot of the first car's plane and stands two cells over the list that follows. The place of the posts is the owner's choice of 2026-11-27 ("after first car"), who had first asked for them "very prominent, before the listing".
- **First screen** (measured in Chrome on 2026-12-02, after the planes were brought closer and the figures set in type; taken again the same day when a car's facts went from four to two; the bar is 76px tall on a 390px phone, 73px on a tablet). On a phone the first car reads name, price, the two facts, then the photograph. At 390 by 844 the stamp, the sentence, the line that counts, the status and the first car's name, price and facts are whole above the bar, with 138px of the photograph. At 360 by 740 the same, with 76px of the photograph. At 375 by 667 the name and the price (36px to spare), not the facts. With a phone's own bars taken off (390 by 664: an iPhone in Safari) the name and the price, the price whole by 33px. At 320 by 568 the name and the price, the price whole by 39px: under 360px the stamp is one line two cells tall, the sentence one step smaller and the first car's name 1.125rem. At 768 by 1024 the whole first car is in view. At 1440 by 900 its name, price, facts and 368px of its photograph. From 360px to 1279px the stamp sets everything under it 75px lower (under 360px, 36px); from 1280px it stands beside the sentence and moves nothing. The list of all the cars opens about two screens further down: its heading at 1680px on a 390px phone, 1650px on a tablet and 2166px on a 1440px desk, its first car at 2040px, 1935px and 2508px (taken again the same day with the cell that leads to the list: on a phone its four cells are paid for by the smaller first post, on a tablet they are not; and again when the facts went to two, which on a phone brings the list 45px up and on a tablet or a desk moves nothing).

### Named Rules
**The On The Line Rule.** Anything with an edge starts on a grid line and is a whole number of cells tall. Write sizes and spaces in cells (`var(--u)`), never in loose pixels; give a new block of free height `data-snap`.

**The Price First Rule.** The home page opens on one sentence of the business's own and on the first car, and the first large figure a visitor meets is what that car costs: on a phone it is whole above the bar on the first screen, with nothing between the opening lines and the car. How many cars there are is a line of type under the sentence, never a large figure (the owner, 2026-11-27: the count "shouldn't be so prominent"). The sentence restates something the business has itself promised; it never grades the prices ("i migliori", "onesti") unless the business gives that claim. Between the name and the sentence stand only the two lines that say where the firm is and who you meet there, and, on a phone, a tablet and a desk under 1280px, the stamp of the Google score (the owner, 2026-12-02): no banner, no photograph of the place. The Instagram posts come after the first car and before the others (the owner's choice of 2026-11-27).

## Elevation & Depth

The sheet is flat. There is no shadow, blur, gradient or texture anywhere; the only layers are paper, what is printed on it, and the planes and the foot laid over it edge to edge. Separation comes from cells of empty paper, a 1px ink rule on a grid line, or a change of ground.

### Movement
- **Numbers stand whole.** What a car costs, the phone number and the 404 are complete from the first frame, with or without the script, in print and on screen. Until 2026-11-27 they were drawings that built themselves along their own stroke; the owner asked that day to "remove all the text animation effects", and on 2026-12-02 for plain type in their place.
- **Cars changing places.** Choosing a class or an order moves the cars in 460ms plus up to 260ms by distance, with `cubic-bezier(0.16, 1, 0.3, 1)`. The first place is a window, cut at its foot: the car that takes it rises into it from that foot, its plane with it, and the car that gives it up is gone from it at once. No car travels across what stands between the two lists. Among the others each entry slides from its old cells to its new ones; only the stretch that crosses the screen is travelled (an entry that leaves goes as far as the edge of the screen, one that arrives comes in from that edge, one that is off the screen at both ends stays put), an entry on its way out passes under the ones arriving, and one that was hidden, or has just given up the first place, rises 30px. With the posts between the two lists the top place is fixed and nothing rises into it: the order and the classes move only the list they stand over.
- **Controls.** Fill and colour change in 140ms. Nothing else moves.

### Named Rules
**The Flat Sheet Rule.** If an element seems to need a shadow or a tint to stand apart, give it a rule on a grid line or another cell of paper.

**The Still Type Rule.** The only motion is an entry travelling to new cells. Nothing written animates: no number builds, no text fades or slides in; nothing floats, scales or follows the scroll, and photographs stand still.

## Shapes

Square corners on everything: controls, cells, photographs, planes. Lines are 1px: pale blue for the ruling, ink for the rules of lists, tables and outlines, paper for rules on a plane. The fixed bar's WhatsApp cell alone has a 2px ink outline, so it holds against the page scrolling under it.

One diagonal exists. A plane's upper edge rises a whole number of cells across the full width of the screen (2 on a phone, 3 on a tablet, 4 on a desk), from one grid crossing to another; the two azure planes and the two ink ones share it. Until 2026-12-02 it rose 4, 5 and 8 cells; the owner found the planes too far apart ("the spacing between these sections, the white and blue, and the blue and black, is too much") and chose to halve the rise. The space between the opening lines and the first car is that rise plus two cells (60px on a 390px phone, 114px on a 1440px desk), and between the first car's two cells and the heading of the posts that rise plus four (90px and 152px).

### Named Rules
**The Square Cell Rule.** No radius on anything but the curves of the letters and of the logo. A rounded card or a pill-shaped control is not of this sheet.

**The Unframed Photograph Rule.** A photograph is a rectangle of whole cells with its own colours: no border, mask, tint, overlay or caption on it. A car's number and price stand beside or above its photograph, never on it.

## Components

### Top
The menu in Archivo 500 (micro on a phone, small from 640px), underlined 2px under the pointer. The logo at 3 cells tall (2.5 on a desk) in a box 6.5 cells wide, so the name beside it starts on a line. The name at the name step. Under them, across the whole measure, the tagline and the line about who you meet; on a desk the two stand in ink secondary in the line that scrolls away. On an inner page the logo and the name lead back to the home page.

### Fixed bar
Below 1024px. Two cells of the same width (the owner, 2026-11-28: "buttons at the bottom should be same size"), 5 cells of the bar's own measure tall (75px at most on a phone, 72px on a tablet), under a 1px rule of paper. Each is a drawn sign and two lines, what to do small (small step, 500) over with what large (title step, 700): Call is azure with a handset, "Chiama" over the number; WhatsApp is paper with a 2px ink outline and a square speech balloon, "Scrivici su" over "WhatsApp". The signs are 24px, one 2px stroke in the colour of the words, and give their room to the words below 360px, where the large line steps down to 1.125rem. Under a pointer Call turns ink and WhatsApp fills with ink. Room is left for the phone's safe area. (The owner, 2026-11-28, asked for these buttons to be "more inviting and visible" and chose this from three.)

### Buttons
- **Shape:** square, 1px ink outline, one control tall, 1.5 cells of padding, small step at 600.
- **Default:** paper with ink text; under the pointer it fills with ink.
- **Ink:** filled ink with paper text; under the pointer it empties to paper. One per view at most.
- **Paper** (on a plane): paper with ink text and no outline to draw; under the pointer it fills with ink.
- **Focus:** a 2px ink outline, offset 2px; paper on a plane and on the foot.

### Class filter and order
They stand beside the opening lines from 640px and under the first car on a phone; the two sets are kept the same by the small script. At every width one table of equal cells that share their rules, 11 cells each: each class with its count at the far end of its cell, the order (the only field, a cell with a drawn chevron) in the cell after the last class. On a phone the table is two cells across, so every class is on screen and nothing slides (the owner, 2026-11-28, did not want the classes cut at the edge of the screen); under 360px the words keep half a cell from the rules, so "Prezzo più basso" still stands whole. The chosen class is filled ink; under the pointer a cell takes the tint. One class is always chosen; choosing one prints how many cars it holds under the controls. From 640px that line hangs under the table, out of the flow: choosing a class moves nothing above the list, least of all the cell that was just clicked.

### Opening lines
What the car list opens on. First the business's own sentence (`texts.lotTitle` in the content file), at the headline step and balanced over its lines (under 360px at the subhead step, and the first car's name at 1.125rem, so that the price stays on the first screen): it is a paragraph, not a heading. Then the heading of the list, a line of type at 600 (micro on a phone, small from 640px): how many cars are for sale and, when the list holds more than one price, the lowest and the highest ("20 auto in vendita, da € 2.800 a € 59.900"). The lowest price is a link: with the script it puts the cheapest car first and shows the first place, without it it leads to that car. Then the status line in ink secondary (when the list was checked; whether the dealer is open). With no sentence the heading takes its place at the headline step; an empty list is headed "Auto in vendita" and never opens on the sentence. From 640px one line in 600 beside them says what the cars' numbers are for; on a phone that line stands under the first car.

### Google score stamp
Asked for by the owner on 2026-12-02 ("a review score at the top, on the right of the sentence, on the top on mobile, slightly crooked and stylish"). A link to the reviews on Google, pressed on the sheet like a rubber stamp: a box of whole cells (four tall; six from 1280px) with a 2px ink rule and a 1px ink rule 3px inside it, yellow within (the owner, the same day: "the review score needs to be yellow"; of whole stamp, stars only, or the stamp laid over the azure, he chose the whole stamp), turned -3° (-4° from 1280px) about its centre. It is the one thing on the page that stands off the lines, and the only turned element: nothing else may borrow the angle. Inside, at the left, the score as a large figure, comma and all (0.35 of a cell to the unit on a phone, half a cell from 1280px). At the right, five stars in ink (square corners, outline for what is not reached, filled as far as the score goes) over "49 recensioni su Google" in 600. Everything on the yellow is ink: no Google colours, no logo; what the score does not reach of the fifth star shows yellow inside its ink outline. In print the stamp is paper. Placement: above the sentence at the right of the measure on a phone, a tablet and a desk under 1280px; from 1280px, in the field the sentence leaves at the right, two cells under its top, out of the flow. Under 360px it folds into one line two cells tall, turned -2°: the score at 0.16 of a cell to the unit, the stars, the count, side by side (the owner, 2026-12-02: "shrink it on small phones"), so that the first car's price still stands on the first screen. The score, the count, the address and the day it was read are in `reviews` in the content file, copied by hand from Google; with no score there is no stamp. It never goes into the structured data: a firm's own review score there breaks Google's rules for self-served reviews.

### Entry (a car)
In the list of the others each car is one box: a 1px ink outline with paper inside, so the ruling of the sheet stops at its edge and each car reads as one thing (the owner, 2026-11-27: "not easy to understand which car is which"). Inside, from the top, in the order the owner set the same day: its name at the title step and, at the end of the same line, its own number in small 600 ("N. 7", read out as "Numero 7"); straight under the name the version, in small ink secondary; the photograph across the whole box, 22 cells by 16; the two facts (year, fuel) as a ruled table of one row, two cells side by side, 3 cells tall, whose lines run to the outline, each with what it is called in micro ink secondary and what it is in bold beneath (no second box inside the box); then what it costs, in the house numerals at a quarter of a cell to the unit, with the euro sign at the title step after the figure; and, as the foot of the box, two cells side by side, "Scrivi su WhatsApp" filled ink and "Scheda su AutoScout24" paper. Name, version and price stand one cell in from the outline. The spare height of a row goes under the version, so photographs, facts, prices and cells stand level from box to box. Two cells between boxes, both ways. Under the pointer, or holding the keyboard, a box takes a 2px ink outline: the car being looked at. A car with no price says "Prezzo su richiesta" in words, at the title step. A compound name such as "Mercedes-Benz" never breaks at its hyphen. In the page's source the price still follows the name, which is the order a screen reader gives. The first car keeps its own order (name, price, facts, photograph) and has no outline: its plane is its box.

### First car
The first car of the list, alone in its place, on the azure plane: words, figures and rules in paper, the write cell paper and the open cell outlined in paper. Its price is set at half a cell to the unit, twice the size of the others', with the euro sign at the headline step. Phone: the name and number, the price, the facts, the photograph across the whole measure (22 cells by 16), the version and the two cells. From 640px: the photograph at the left (24 cells wide on a tablet, so the column of words is 20 and a price of five figures stands in it with its euro sign); at the right, in one column, the name and number, the price, the two facts as a table with their labels (rows 2 cells tall ruled in paper) and the version; the two cells across the full measure. From 1024px: the name at the headline step, the two cells at the foot of the column. The place is a window, cut at its foot: when the order or the class changes, the car that takes it rises into it from there. With the posts between the two lists the place is fixed and no longer a window: its plane runs on down under the ink plane of the posts, which is laid over it on the same diagonal, so what shows of the azure ends on that diagonal, two cells under the cell that leads to the list at the right edge of the screen (on a desk, two cells under the car) and the plane's cut deeper at the left.

### Heading of the other cars
"Tutte le 20 auto" at the headline step (the number is every car, the one at the top included; it does not change with the class, which the line under the table counts): six cells under the posts (eight from 1024px), two cells over the first row. Under it, at the lead step in ink secondary, the order and the class in force ("Ordine: Più recenti. Classe: tutte.") and, in ink 600, the way back to change them ("Cambia ordine o classe"): it lands on the controls that show (beside the opening lines, or under the first car) and puts the keyboard there. From 1024px this line stands beside the heading from cell 27, as the table stands beside the opening lines. It is shown by the small script, which is what makes order and class changeable. Since 2026-11-28 the list holds every car, so a class never leaves it empty and the heading stays. With no posts between the two lists none of this is in the page.

### Link to the other cars
Under the first car, where the posts stand between the two lists: "Vedi tutte le 20 auto" as a cell of paper on the azure plane (`btn btn--paper`: ink words in small 600, filled ink under the pointer), a cell under the car. Until 2026-12-02 it was a line of small underlined type; the critique of that day found that a visitor who missed it met one car, three posts and a table before a second car, and the owner chose that point first. On a phone it is the whole measure; from 640px as wide as its words, at the left, where the azure runs deepest before the ink plane cuts it. On a phone and a tablet it is in the flow, and the ink plane of the posts begins two cells under it at the right edge of the screen; on a desk it is held out of the flow, under the photograph, so the two planes stay as close as they were (where a control is four cells tall, under 1070px, the car keeps three cells under it and not two). It says how many cars the list holds and does not change with the class. The count in the opening lines ("20 auto in vendita") leads to the same heading. Both are in the page without the script too.

### Order and classes, with the posts in the page
With the Instagram posts between the first car and the others (the page as it is today), the order and the classes stand once, over the other cars, straight under their heading: the owner's choice of 2026-11-27 ("move the listing filters after the instagram box"). The heading ("Tutte le 20 auto") is the loud line of the lower page: 2.5rem on a phone, 3.5rem on a tablet, 4.5rem on a desk. Under it the line about the cars' numbers, then the table of classes with the order in the cell after the last class: one table across the whole measure (four cells across on a tablet, five of 14 on a desk); on a phone two cells across, four rows for today's seven classes and the order. The line that counts a class keeps its place while empty, so choosing a class moves no car. The opening lines then have the whole width, and the sentence takes it: 3rem on a tablet, 4rem on a desk, 22 characters to the line at most. With no posts the order and the classes stand as before, beside the opening lines or under the first car on a phone. The three promises are no longer repeated under the first car (the owner removed that strip the same day): they stand once, in "Prima di comprare".

### Plane
Azure from edge to edge of the screen, its upper edge cut on the diagonal, its contents on the margin. Paper type only.

### Ink plane
The same shape in ink, under "Prima di comprare": heading and promises in paper, their sentences and the small print in on-ink secondary, rules in paper.

### Instagram post
The posts stand on a plane of ink, heading in paper and its line in on-ink secondary. Each is a photograph in a 4:5 rectangle of whole cells that links to the post, with nothing on it; from 640px the newest is the largest (16 by 20; 24 by 30 on a desk) and the other two stand smaller beside it on the same foot (12 by 15; 20 by 25 on a desk), three cells apart; in the sliding row of a phone the three are one size (12 by 15), which brings the list of cars five cells nearer (2026-12-02). Beneath each: the day in small on-ink secondary ("Video, " before it for a video) and nothing else. What the business wrote under the post is not shown (the owner, 2026-11-27: "text underneath the post is horrible"); it is the name of the link for screen readers. Phone: one row sliding sideways, cut at the edge of the screen. Under the row, the way to the profile: a cell of paper three cells tall, "Seguici su Instagram" in bold and the profile's name beside it, the whole measure on a phone. The photographs are the site's own copies. The plane is laid over the foot of the first car's azure plane, on the same diagonal: at the right edge of the screen its upper edge stands two cells under the cell that leads to the list (on a desk, under the car's two cells), and no paper parts the two planes (the owner, 2026-11-28: "remove the white part"). Two cells of paper part it from the list after it (the owner asked twice, on 2026-11-27, for less white around the posts).

### Promise row
On the ink plane: a 1px paper rule, the promise at the subhead step, its sentence in on-ink secondary; from 640px the promise at the left (18 cells; 24 on a desk) and the sentence at the right.

### Place photograph
The photograph of the premises, across the whole measure of "Chi siamo": 14 cells tall on a phone, 20 on a tablet, 30 on a desk. The screen cuts it around the point named in `focus`.

### People row
Under the photograph of the place, three cells tall, ruled in ink: the name at the title step, the role in small ink secondary at the right; two side by side from 640px. With no photograph the rows stand under the words.

### Services table
A table whose rules are the lines of the grid: cells 3 cells tall with a 1px ink outline, shared between neighbours, no fill; two across on a phone and a tablet, five on a desk. Small step at 600.

### Hours table
Seven rows, each 3 cells tall, ruled in ink: the day at the left, the hours at the right in tabular figures. Today's row is 700 with the triangle before the day: azure while the dealer is open, grey when the door is shut.

### Open line
In the status line under the line that counts the cars. Before the script runs it prints the week's hours; with it, "Aperto fino alle…" in ink at 600 with the azure triangle, or "Chiuso. Apre…" in ink secondary with a grey one.

### Call plane
The second azure plane: the phone number as large figures (its groups of digits break onto a second line on a phone; one line at 1 cell to the unit on a desk), one link to the phone; then a paper button to WhatsApp and the links to the social profiles.

### Foot
Ink from edge to edge: the company name in paper at 700, the legal lines in on-ink secondary, and the links. A legal datum the business has not supplied shows inside a 1px outline ("P.IVA non ancora inserita"), never as a silent gap.

### Selection and caret
Selected text is paper on azure; on a plane, paper on ink. The caret is azure.

## Do's and Don'ts

### Do:
- **Do** start every page on the squared paper and close it with the ink foot.
- **Do** write every size and space in cells (`var(--u)`), and give a block of free height `data-snap`, so that whatever has an edge starts on a line.
- **Do** set what a car costs and the number to call as large figures in Archivo 800, keep the same number beside each as text for screen readers, set the euro sign in Archivo after the figure, and write a car's own number small, as "N. 7".
- **Do** open the car list on a sentence the business has itself promised, kept to three lines on a phone, with the count and the prices it runs between in a line of type under it.
- **Do** set everything written in Archivo, at one of the eight steps, never taller than two cells.
- **Do** keep azure to the two planes, the Call cell of the fixed bar and the triangle, and ink to one plane and the foot; type on a plane is paper.
- **Do** show photographs unframed in rectangles of whole cells, with nothing on them.
- **Do** rule lists and tables with 1px ink lines on grid lines; let controls share their rules, and make a control as many cells wide as its longest label needs.
- **Do** state year and fuel for every car, in that order, and nothing else among the facts (the owner, 2026-12-02: no kilometres, no gearbox), and count the cars as "in vendita" beside the time of the last check, never as "oggi".
- **Do** keep movement to the cars changing places, and respect reduced motion.
- **Do** keep the first car straight under the opening lines on a phone, its price whole on the first screen: what goes with the head of the list stands under that car there.
- **Do** bridge whatever stands between the controls and the cars they govern: a link from the first car to the others, and at the others the order and the class in force with the way back.
- **Do** self-host every font and asset; the only third-party request is a car photo.

### Don't:
- **Don't** add a radius, shadow, blur, gradient or texture to anything, or box content into cards.
- **Don't** add a colour: no green for WhatsApp, no red, no second accent, and no yellow anywhere but the Google score stamp (the owner's word, 2026-12-02). Don't use azure for text, borders, buttons or a third plane, and don't lay a second plane of ink.
- **Don't** set words larger than the headline step, or set words, initials or invented numbers at the figure sizes. Don't bring back drawn digits.
- **Don't** set how many cars there are as a large figure, or give that count more than a line of type; and don't grade the prices in the page's own voice ("i migliori prezzi", "prezzi onesti"): show each price, and say what the business has promised.
- **Don't** introduce a second typeface, an italic, a monospace or tracked capitals.
- **Don't** place anything off the grid: no loose pixel margins between blocks, no control that is not a whole number of cells tall. The Google score stamp is the one thing turned off the lines, at the owner's word; nothing else borrows its angle.
- **Don't** put a number, a price, a label or a logo on a photograph, or frame, tint or move a photograph.
- **Don't** fade things in, tie movement to the scroll, leave the list blank while the cars change places, or animate a number or any text.
- **Don't** send a car across the posts when the list changes: with the posts between, the top car is fixed and only the list moves; with none, the first place is a window, and the car that takes it rises from its foot.
- **Don't** put anything between the top and the opening lines of the car list (the two lines under the name, and the Google score stamp, are all that stands there), nor, on a phone, between the opening lines and the first car.
- **Don't** show state as a badge or a pill; print it as a sentence, with the triangle when it is live.
- **Don't** cut a label short with an ellipsis, or break a phone number over two lines.
- **Don't** embed anything from a third party (fonts, maps, analytics, social widgets), load a photo from Instagram, or dress the Instagram posts as Instagram.
