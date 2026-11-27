---
name: Scuderia Del Vecchio
description: A used-car dealer's site built like its own premises — the dark band opens onto the photo of the place with the name on it in the lettering of the sign over the door, then a white wall, the cars seen through openings in it, and the yellow and red of Catanzaro as a trim and as the tag on every car.
colors:
  wall-white: "#ffffff"
  fascia-charcoal: "#2a2b2d"
  fascia-deep: "#17181a"
  forecourt-concrete: "#e8e6e1"
  magnolia-green: "#2f5d46"
  magnolia-green-deep: "#234735"
  on-wall-secondary: "#55575a"
  on-concrete-secondary: "#54524c"
  on-fascia-secondary: "#cbcac6"
  wall-hairline: "#d6d4cf"
  concrete-hairline: "#c7c4bc"
  fascia-hairline: "#505256"
  catanzaro-yellow: "#f3c11b"
  catanzaro-red: "#c8232c"
typography:
  masthead:
    fontFamily: "Cabin, Gill Sans, Gill Sans MT, Trebuchet MS, Segoe UI, sans-serif"
    fontSize: "min(calc((100cqw - 32px) / 8.8), 5.25rem)"
    fontWeight: 700
    lineHeight: 0.96
    letterSpacing: "-0.018em"
  display:
    fontFamily: "Cabin, Gill Sans, Gill Sans MT, Trebuchet MS, Segoe UI, sans-serif"
    fontSize: "clamp(2.1875rem, 1.25rem + 4.1vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.012em"
  headline:
    fontFamily: "Cabin, Gill Sans, Gill Sans MT, Trebuchet MS, Segoe UI, sans-serif"
    fontSize: "clamp(1.75rem, 1.4rem + 1.5vw, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.008em"
  figure:
    fontFamily: "Cabin, Gill Sans, Gill Sans MT, Trebuchet MS, Segoe UI, sans-serif"
    fontSize: "clamp(2rem, 1.6rem + 1.8vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.1
  subhead:
    fontFamily: "Cabin, Gill Sans, Gill Sans MT, Trebuchet MS, Segoe UI, sans-serif"
    fontSize: "clamp(1.25rem, 1.12rem + 0.6vw, 1.625rem)"
    fontWeight: 600
    lineHeight: 1.2
  title:
    fontFamily: "Cabin, Gill Sans, Gill Sans MT, Trebuchet MS, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.2
  lead:
    fontFamily: "Cabin, Gill Sans, Gill Sans MT, Trebuchet MS, Segoe UI, sans-serif"
    fontSize: "clamp(1.0625rem, 0.98rem + 0.4vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.35
  body:
    fontFamily: "Cabin, Gill Sans, Gill Sans MT, Trebuchet MS, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Cabin, Gill Sans, Gill Sans MT, Trebuchet MS, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.02em"
  small:
    fontFamily: "Cabin, Gill Sans, Gill Sans MT, Trebuchet MS, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  micro:
    fontFamily: "Cabin, Gill Sans, Gill Sans MT, Trebuchet MS, Segoe UI, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  none: "0px"
spacing:
  hairline: "1px"
  opening-rule: "2px"
  trim-line-phone: "4px"
  trim-line: "5px"
  gutter-phone: "16px"
  gutter-tablet: "28px"
  gutter-desktop: "40px"
  measure: "1240px"
  section: "clamp(56px, 8vw, 112px)"
  fixed-bar: "64px"
components:
  fascia:
    backgroundColor: "{colors.fascia-charcoal}"
    textColor: "{colors.wall-white}"
    typography: "{typography.micro}"
    height: "44px"
  masthead:
    backgroundColor: "{colors.fascia-charcoal}"
    textColor: "{colors.wall-white}"
    typography: "{typography.masthead}"
    padding: "96px 16px 14px"
  button:
    backgroundColor: "{colors.wall-white}"
    textColor: "{colors.fascia-charcoal}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 18px"
    height: "44px"
  button-hover:
    backgroundColor: "{colors.fascia-charcoal}"
    textColor: "{colors.wall-white}"
  button-go:
    backgroundColor: "{colors.magnolia-green}"
    textColor: "{colors.wall-white}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 18px"
    height: "44px"
  button-go-hover:
    backgroundColor: "{colors.magnolia-green-deep}"
    textColor: "{colors.wall-white}"
  button-call:
    backgroundColor: "{colors.fascia-charcoal}"
    textColor: "{colors.wall-white}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 8px"
    height: "44px"
  button-call-hover:
    backgroundColor: "{colors.fascia-deep}"
    textColor: "{colors.wall-white}"
  class-filter:
    backgroundColor: "{colors.wall-white}"
    textColor: "{colors.fascia-charcoal}"
    typography: "{typography.micro}"
    rounded: "{rounded.none}"
    padding: "0 11px"
    height: "34px"
  class-filter-hover:
    backgroundColor: "{colors.forecourt-concrete}"
    textColor: "{colors.fascia-charcoal}"
  class-filter-pressed:
    backgroundColor: "{colors.fascia-charcoal}"
    textColor: "{colors.wall-white}"
  number-tag:
    backgroundColor: "{colors.catanzaro-yellow}"
    textColor: "{colors.fascia-deep}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 11px 4px"
  price-tag:
    backgroundColor: "{colors.fascia-charcoal}"
    textColor: "{colors.wall-white}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "6px 12px 5px"
  foot:
    backgroundColor: "{colors.fascia-charcoal}"
    textColor: "{colors.on-fascia-secondary}"
    typography: "{typography.small}"
    padding: "32px 40px 36px"
  promise-field:
    backgroundColor: "{colors.fascia-charcoal}"
    textColor: "{colors.wall-white}"
    typography: "{typography.display}"
    padding: "120px 40px 88px"
---

# Design System: Scuderia Del Vecchio

## Overview

**Creative North Star: "Il Viale"**

The site is the building you will walk up to. The dealer's premises on Viale De Filippis have a white plastered wall, a dark band along the top, a plain sign that reads "Del Vecchio", and the cars lined up on a concrete forecourt. The page is laid out the same way, top to bottom: the dark band opens onto the real photograph of the place, which fills the first screen and carries the name in the sign's lettering on its foot; then a white wall, and the cars seen through openings in it.

The colours are the building's own, the one typeface is chosen to match the sign's lettering, and the green of the magnolia by the door is kept for what is live: writing on WhatsApp, the line that says the dealer is open now, today's row in the hours. Four things are allowed to be bold, each added at the owner's request. The first is the giallorosso, the yellow and red Catanzaro wears: a trim of two lines wherever a charcoal field meets the wall, and a yellow tag edged in red that carries each car's number. The second is one charcoal field in the middle of the page where the buying promises are set in white, large. The third is the top of the home page: the photo of the place, edge to edge and most of a screen tall, with the menu over its upper edge and the name over its lower one. The fourth is depth: every photograph stands behind the wall and moves a little slower than the page, while what is written on the glass in front of it (a car's number and its price) stays put.

The owner asked for elegant and classy, and warned against too luxury, too plain and still sporty; later, four times, for bolder, and at last for more modern, finding the page too bland. The answer keeps the exact detail (one face, square corners, ruled lines, the building's own colours) and spends the boldness on what is real: the place shown large, the cars shown large, the count and the promises set large. Photographs keep their own colours; the only things laid on one are labels on solid grounds and, on the premises photo alone, the name on a shade of the fascia's own charcoal. The first belief the page must earn is "people I can trust", so it shows the place as it is and names who you will meet there.

The top of the page was reworked three times at the owner's request, most visitors being on a phone: first for a better header with a parallax on the real photo, then to make that header bolder (a deep charcoal masthead with the name very large), then, on 2026-11-27, because the name was too big on a phone and the page too bland while the parallax was liked. The photo now is the header: it fills the first screen, the name runs across its foot on one line, and the sense of depth the owner liked at the top is carried down the whole page.

**Key Characteristics:**
- A charcoal fascia across the top of every page, closed by the same charcoal in the foot, each edged with the giallorosso trim. On the home page the fascia opens onto the photo of the place: the menu lies over the photo's upper edge, the name over its lower one, and the trim closes it.
- One charcoal field in the middle of the home page, opened by the same trim: "Prima di comprare" at the display step, the three promises as ruled statements in white at the headline step.
- The name in the sign's lettering, in white on the foot of the premises photo: the words that stand on the real sign at weight 700, the rest of the name at 400, mixed case. On a phone the whole name runs the width of the screen on one line.
- The real photo of the premises as the masthead: edge to edge at every width, most of the first screen tall, cut around its focus point so the real sign stays in view, with the tagline and one line about who you meet under the name.
- Cars as large photographs seen through openings in the wall, with two things on the glass: the yellow number tag edged in red in one corner and the price in charcoal in the opposite one. The name, four facts and the version stand beneath. The count of cars is set like the name, at the display step.
- The business's three latest Instagram posts first on the wall, before the cars, when there are any: photographs through 4:5 openings with the day and the words written under them, never on them. They are the site's own copies; nothing is loaded from Instagram.
- Green only for what is live. Yellow and red only as the trim and the tag. Everything else is charcoal, white or concrete.
- Square corners, ruled lines, no shadows, no cards. One gradient only: the charcoal shade that carries type over the premises photo.
- Movement of two kinds. On an action, the cars re-park when the list is filtered or sorted. On scroll, every photograph has depth behind the wall (the place holds back and comes a little nearer; each car slips inside its opening, a little slower than the page), and the two lines of the trim cross where a charcoal field arrives: once on load under the photo, then with the scroll on top of the promises.

## Colors

The palette is read off the building and its city: plaster, the fascia, the forecourt, the tree by the door, and the two colours Catanzaro wears.

### Primary
- **Fascia Charcoal** (`fascia-charcoal`): the band across the top, the promises field, the foot, all text on light grounds, the 2px rules that open a list, outlined controls, the filled Call button and the price tag on a car's photo. **Fascia Deep** (`fascia-deep`) is a filled charcoal button under the pointer, the ink on yellow and, at part strength, the shade that carries the menu and the name over the premises photo.

### Secondary
- **Magnolia Green** (`magnolia-green`): what is live. Every WhatsApp action, the "open now" line, the mark on today's row in the hours, the focus ring, form accents. **Magnolia Green Deep** (`magnolia-green-deep`) is its hover.

### Tertiary
- **Catanzaro Yellow** (`catanzaro-yellow`) and **Catanzaro Red** (`catanzaro-red`): the giallorosso of the city and its football club. They appear in two forms. The trim: two lines of equal thickness (4px each on phones, 5px from 640px), yellow against the charcoal and red against what lies beyond it, under the fascia (on the home page, under its masthead), on top of the promises field and on top of the foot; the favicon carries it too. The tag: each car's number on a yellow ground with a 3px red lower edge. Text the visitor selects turns yellow as well.

### Neutral
- **Wall White** (`wall-white`): the ground of the page, buttons at rest, the fixed bar on a phone.
- **Forecourt Concrete** (`forecourt-concrete`): one full-width field in the middle of the page (Chi siamo and Assistenza), the ground behind a photo that has not loaded, a control under the pointer.
- **Hairlines**: `wall-hairline` between items on white, `concrete-hairline` on concrete, `fascia-hairline` between the promises on charcoal. Solid tints of their ground, never transparency.
- **Secondary text**: `on-wall-secondary` on white, `on-concrete-secondary` on concrete (tinted from it), `on-fascia-secondary` on charcoal.

### Named Rules
**The Live Is Green Rule.** Green marks what is happening now or starts a conversation. It is never a heading colour, a decoration or a neutral link.

**The Three Charcoal Fields Rule.** Charcoal owns three full-width fields: the fascia on top (on the home page it opens onto the photo of the place and shades its upper and lower edges), the promises field in the middle of the home page, and the foot. Nowhere else is it a ground; in between it is type, rules, filled buttons and the price tag.

**The Trim And Tag Rule.** Yellow and red appear in two forms only. The trim is two lines, always together, yellow against charcoal and red against the wall, wherever a charcoal field meets the wall. The tag is a car's number on yellow with a red lower edge. They are never type, a button, a state or the ground of a section, and never come with the club's crest, name or any claim of a tie to it.

**The One Concrete Field Rule.** Concrete appears once as a field. A second grey band turns the wall into stripes.

## Typography

**Display, body and label font:** Cabin (variable file covering weight 400–700, upright; the system sets 400, 600 and 700), self-hosted, with Gill Sans, Trebuchet MS and Segoe UI as fallback.

**Character:** Cabin is a humanist sans in the line of Gill and Johnston, the same family of letter as the dealer's own sign. One face does everything, the way one sign-writer lettered the whole front: weight and size make the hierarchy, never a second family.

### Hierarchy
The ramp has eleven steps, each a custom property in the stylesheet. Nothing is set outside them.

- **Masthead** (below 1024px the width of the band less its two gutters, divided by 8.8, never over 5.25rem: about 40px on a 390px phone; `clamp(4.25rem, 6.6vw, 6rem)` from 1024px; line-height 0.96, tracking -0.018em): the business name on the home page, and nothing else. The words on the real sign are 700 and the word before them 400. Below 1024px the size is cut so that the whole name runs the width of the screen on one line (the name is 8.57 times its size wide); a longer name needs a larger divisor. The sign words never break apart, and the name is pulled 0.05em to the left so the round of its first letter sits on the line the menu and the tagline share. Until Cabin arrives the masthead alone falls back to a narrower face (Avenir Next Condensed, the condensed system sans, Arial Narrow): the usual stand-ins are up to a sixth wider and would break the line. The name stands on the photo, so nothing under it moves when Cabin arrives.
- **Display** (700, `clamp(2.1875rem, 1.25rem + 4.1vw, 4.5rem)`, line-height 1 to 1.05, tracking -0.012em to -0.014em): the title of an inner page, the heading of the charcoal promises field, and the count of cars, which is set like the name: the number and its noun at 700, the rest at 400. From 1024px the count is held to 3.5rem, so the first row of cars shows on a 768px-tall screen.
- **Figure** (600, `clamp(2rem, 1.6rem + 1.8vw, 3rem)`, line-height 1.1, tabular): the phone number in the address block, and nothing else.
- **Headline** (600, `clamp(1.75rem, 1.4rem + 1.5vw, 2.5rem)`, line-height 1.1, tracking -0.008em): section headings and the three buying promises. Its phone floor of 28px keeps it clear of the 20px car names.
- **Subhead** (600, `clamp(1.25rem, 1.12rem + 0.6vw, 1.625rem)`, line-height 1.2): the street name.
- **Title** (600, 1.25rem, line-height 1.2): a car's name, the people's names and each service of the workshop (two lists of equal strength), headings in text pages; at 700, the price on a car's photo.
- **Lead** (400, `clamp(1.0625rem, 0.98rem + 0.4vw, 1.25rem)`, line-height 1.3 to 1.4): the tagline, in white on the photo, with the line naming who you meet under it at the same size from 1024px; and each section's opening sentence in secondary ink, capped at 44–52ch.
- **Body** (400, 1.0625rem, line-height 1.5): paragraphs, the hours. Capped at 58–68ch.
- **Label** (600, 0.9375rem, tracking 0.02em): buttons and the plain actions under a car; at 700, the number tag.
- **Small** (400, 0.875rem, line-height 1.4): a car's four facts and its version, the line under the tagline naming who you meet below 1024px (in white), fine print, the foot.
- **Micro** (400, 0.8125rem): the fascia menu, the class filters and the order control, the status line under the count of cars.
- **Numerals**: lining everywhere; tabular for prices, phone numbers, hours, counts and number tags.

### Named Rules
**The One Face Rule.** Cabin, upright. 400 for text, 600 for headings, names and actions, 700 only at the masthead and display steps and on the two tags of a car (its number and its price). No italic, no second family, no monospace.

**The Capitals Stay On The Fascia Rule.** Tracked capitals (0.1em) appear in the fascia menu and nowhere else. Headings, buttons and labels are mixed case.

**The Status Is A Sentence Rule.** State is printed as a sentence ("Aperto fino alle 19:30", "8 auto nella classe SUV e pick-up"), at most preceded by an 8px square. Never a badge or a pill.

## Layout

The page is the frontage, read top to bottom: the menu over the photo of the place with the name on its foot, the trim, the latest Instagram posts when there are any, the forecourt of cars, the trim and the charcoal field of promises, the concrete field of people and services directly under it, hours and address, the trim and the foot.

Content sits in a 1240px measure with gutters of 16px on phones, 28px from 640px and 40px from 1024px. The photo of the premises is the one thing that leaves the measure: it runs edge to edge at every width, and the name on it returns to the measure. Sections are separated by `clamp(56px, 8vw, 112px)` of wall, with a 2px charcoal rule opening the car list and each list inside a section.

- **Fascia**: 44px on phones, with the four menu links spread across it. From 640px the links gather on the left; from 1024px the fascia is 60px, stays fixed to the top while the page scrolls, and carries Call and WhatsApp on the right. The trim under it (8px on phones, 10px from 640px) is part of the fascia and travels with it. On the home page the trim sits under the photo instead. Below 1024px the home page's menu is not a band at all: it lies over the top of the photo on a shade of deep charcoal that fades out under it, and scrolls away with the photo. From 1024px it is the solid fixed band, with a hairline on its lower edge because the photo and the name pass under it, and the trim rises with the page and docks under it, so a scrolled home page shows the same slim band as every other page.
- **Masthead** (home page only): the photo of the premises with the name on its foot. The name, the tagline and the line about who you meet stand at the bottom of the photo, all three in white, on a shade of deep charcoal that deepens towards the trim (0 at its top, 95% at its foot). Below 1024px they are stacked, the name on one line across the width; from 1024px the name is on the left and the two lines on the right, together, the lower one on the name's baseline, and the shade is lower and lighter (84px of fade above the name, 92% at the foot, still 62% where the top of the name stands) so the cars on the forecourt stay in daylight. With no photo the masthead is a plain charcoal band with the same lines. Inner pages have no masthead: their title stands on the wall at the display step.
- **Photo of the premises**: on phones its height is the first screen less what must show under it (the trim, the count of cars with the line under it, 100px, and the fixed bar), never under 300px or over 128% of the screen's width. (A browser without small-viewport units gets 128% of the width.) From 640px, 60% of the width, never under 340px or over 64% of the screen's height; from 1024px, 58% of the screen's height, never under 360px or over 660px, so the count of cars, the filters and the top of the first row of cars reach the fold on a 768px-tall screen. The photo is cut around its focus point, set per photo in the content file (`focus`, top centre when absent): a phone shows a tall cut of it, a desk a wide one. Charcoal shows behind it until it loads, so the name is readable from the first paint.
- **Instagram posts** (home page, only when the sync has stored posts): the first section on the wall. A 2px charcoal rule, the heading at the headline step with one sentence at the lead step, the three latest posts, and a default button to the profile. On phones the posts stand in one row that slides sideways, each 66% of the screen wide (never over 280px), cut at the screen edge like the class filters, with two lines of caption. From 640px they stand three across with three lines of caption. From 1024px the heading, its sentence and the button take 4/12 on the left and the posts 8/12 on the right, under one continuous rule, the way the tagline stands beside the name. The section closes with `clamp(36px, 5vw, 64px)` of wall before the rule of the car list.
- **Head of the car list**: a 2px charcoal rule, the count of cars at the display step, the status (the time of the last check at the left end, the open-now sentence at the right end, so they read as two facts; on the narrowest phones they take a line each), then one row of controls. The sentence that explains the car numbers closes the list, above the small print.
- **Cars**: one column on phones, two from 640px, three from 1024px. Photos at 16:10 at every width.
- **Controls**: on phones the order control stays at the left and the class filters slide sideways beside it, cut at the screen edge so it is plain there is more; from 640px the filters wrap on the left and the order control sits at the right with the word "Ordina" before it.
- **Call and WhatsApp**: a fixed white bar at the bottom of the screen below 1024px (the number alone below 360px), part of the fascia from 1024px.
- **Promises field**: full-bleed charcoal, opened by the trim (red against the wall above it, yellow against the charcoal). The heading is set at the display step with the section's sentence under it; from 1024px the sentence moves to the right of the heading on the same baseline, the way the tagline sits beside the name. The promises are stacked on phones; from 760px each title sits in a 5/12 column and its sentence in 7/12.
- **The concrete field**: "Chi siamo" first, with the people listed under it, then "Assistenza"; both are headlines of equal rank. The people's names and the services are both set at the title step, as plain strong words, the services in two columns, three from 760px. From 1024px "Chi siamo" takes 5/12 and "Assistenza" 7/12.
- **Hours and address**: stacked, side by side from 860px.

The first screen always shows the menu, the photo of the premises with the name on it, and Call and WhatsApp. On a phone the trim, the count of cars and the line under it follow at every size measured (320 by 568, 360 by 640, 390 by 664, 412 by 780, a phone browser with its bars showing); a taller screen adds the filters and the top of the first car's photo with its number (136px of it at 390 by 844). On a desktop the count, the filters and the top of the first row of cars reach the fold from 768px of height (59px of the cars there, 115px at 1440 by 900). Putting the name on the photo gave back what the charcoal masthead had cost: the name no longer takes room of its own.

With Instagram posts on the page (since 2026-11-27) the paragraph above describes the page without them. With them, the first screen shows, under the trim, the heading of the Instagram section and the top of its photos instead of the count of cars: 149px of the first photo at 390 by 844 (above the fixed bar), 264px of all three at 1440 by 900. The count of cars starts 615px lower on that phone (at 1142px instead of 527) and 513px lower on that desk (at 1143px instead of 630): no part of the car list is on the first screen at either size, and it takes most of one more screen to reach it. This is the cost of the owner's request to put the posts before the listing; the menu's "Auto" link and the skip link still land on the list.

A link to the car list lands with the list's own top edge at the top of the screen (under the fascia from 1024px), never on the last strip of the photo. A link to the promises lands with the charcoal field's own edge there: its trim at the top of a phone's screen, and behind the docked trim on a desk, so two trims never rest one under the other.

### Named Rules
**The Building Order Rule.** The place with the name on it, then the people (what the business itself shows on Instagram: its latest deliveries), then the cars. Rewritten on 2026-11-27 at the owner's request ("very prominent, before the listing, consolidating the family vibe of the business"); until then the rule was the place, then the cars. Nothing else may stand between the name and the cars: no slogan, search box or banner. The Instagram section is held to one row (sliding on a phone, beside its heading on a desk), and when there are no posts it is not there and the cars follow the name as before.

**The Four Facts Rule.** Every car states year, km, fuel and gearbox, in that order, wherever it appears.

**The Rule Opens, The Hairline Divides Rule.** A 2px rule opens a list or the car section (charcoal on light grounds, white on the promises field); 1px hairlines separate the items inside it. The only other lines are the two lines of the trim and the red edge of a number tag.

## Elevation & Depth

No shadow, blur or texture exists anywhere, and one gradient only: the shade of deep charcoal over the upper and lower edges of the premises photo, which is the fascia thinned out so that the menu and the name can be read on the place itself. Everywhere else separation comes from white space, a rule, or a change of ground. The other overlaps each sit on a solid ground of their own: the number tag and the price tag on opposite corners of a car's photo, and the fixed bar over the page on a phone.

Depth belongs to photographs, and is shown by movement alone: every photo stands behind the wall, seen through an opening, and what is on the glass or the wall in front of it moves at the speed of the page.

### Movement
Movement is of two kinds: one answers an action, the other is tied to the scroll by the browser itself (CSS view timelines, no script).

- **Re-park** (on an action): choosing a class or an order slides every car from its old place to its new one, on both axes, in 460ms plus up to 260ms by distance, with `cubic-bezier(0.16, 1, 0.3, 1)`; a car that was hidden rises 14px with a fade in 420ms. Each car keeps its number.
- **The trim crosses** (twice, home page): the two lines of the trim cross and close together, yellow from one side and red from the other. Under the premises photo it happens once on load, 640ms each with `cubic-bezier(0.22, 0.61, 0.36, 1)`. On top of the promises field it is tied to the scroll, on the same curve: the lines start once the field's edge has risen clear of the fixed bar (12% of the way up the screen) and have closed by 42%. From one side only, a line growing reads as something loading; so does a line that cannot finish, which is why the trim of the foot does not move: the foot is too low on the page for a crossing to complete. Every other trim is simply there.
- **Behind the wall** (on scroll, home page). The place: from the first movement of the page (from the moment the photo's top reaches the top of the screen) the photo holds back, gently at first, and by the time its frame has left it has slipped 46% of its own height and come a tenth nearer, while the foot of the frame (the name on its shade), the trim and the wall with the list of cars ride up over it at page speed. It never falls back faster than the page moves: that would open a gap above it. The cars: a listing photo is 4:3 and its opening 16:10, so the photo is a sixth taller than what shows. Nothing is enlarged: the whole photo is laid out, and as the opening rises across the screen the photo slips down inside it by 12% of its own height (about 32px on a phone), so it travels a little slower than the page, behind its number and its price, which stay put on the glass. Under a pointer a car's photo comes 3.5% nearer in 520ms. Nothing fades or blurs, and type never moves at a speed other than the page's. In a browser without scroll-driven animations, and for anyone who asks for reduced motion, everything simply scrolls, each opening shows the middle of its photo, and every trim is simply there.

- **Instagram posts.** A post has the shape of its opening (4:5) and stands still. One that is taller, the cover of a video, has spare height: from 640px it slips inside its opening as a car does, 6% of its own height either side of the middle, slower than the page (36px over a screen for a 9:16 cover at desk width). Not in the sliding row of a phone, which is a scroller of its own. Under a pointer a post comes 3.5% nearer in 520ms, like a car.

### Named Rules
**The Flat Wall Rule.** Surfaces are flat colour; the one shade lies on the premises photo. If an element seems to need a shadow, give it a rule or more room.

**The Behind The Wall Rule.** Only photographs have depth, and behind means slower: a photo may hold back or slip down inside its opening, never run ahead of the page. Type, tags, rules and controls always travel at the speed of the page, and nothing fades in as it arrives. The premises photo never starts to hold back before its top touches the top of the screen: earlier would open a gap above it.

## Shapes

Square corners everywhere: buttons, filters, the select, the number tag, photos, the fixed bar. Hairlines are 1px, opening rules 2px, a line of the trim 4px on phones and 5px from 640px. The only mark is an 8px square: green before "open now" and before today's row in the hours, grey before "closed".

### Named Rules
**The Square Corner Rule.** No radius on anything. A rounded card or a pill breaks the building.

**The Unframed Photo Rule.** Photographs are shown at their own colours and at their own size: no border, shaped mask, tint, shadow or enlargement to make room for an effect. On a car's photo the only things are two labels on solid grounds, on opposite corners: the yellow number tag and the charcoal price tag; never bare type. The premises photo alone carries bare type: the menu and the name, each on the charcoal shade, and nothing else.

## Components

### Fascia
A charcoal band with the menu in tracked capitals at the micro size, white on charcoal, underlined 1px on hover. From 1024px it also holds Call (white outline, fills white on hover) and WhatsApp (green). Its lower edge is the trim: a line of yellow, then a line of red. On the home page that edge is left open: below 1024px the band becomes a shade over the top of the premises photo (86% deep charcoal at the top edge, gone 36px under the menu); from 1024px it stays solid, with a `fascia-hairline` under it.

### Masthead
The photo of the premises with the name on it (home page). The name in white at the masthead step (the sign words at 700, the word before them at 400), the tagline in white at the lead step, the line about who you meet in white at the small step (at the lead step from 1024px). They stand at the foot of the photo on a shade of deep charcoal: padding 96px above the name on phones, 120px from 640px, and 84px from 1024px, where the shade is also lighter; that padding is the height over which the shade fades out. The frame clips the photo, so the photo can hold back and come nearer inside it on scroll, and it measures its own width so the name can be sized from it. The trim closes it. With no photo it is a plain charcoal band.

### Trim
Two lines of equal thickness, 4px each on phones and 5px from 640px, the full width of the page. Yellow lies against the charcoal and red against what lies beyond it (with one exception at rest: when a link lands on the promises field on a desk, the docked trim's red rests on that field's charcoal), so the pair reads yellow-then-red under the fascia and its masthead and red-then-yellow on top of the promises field and the foot. Under the masthead the trim is an element of its own, so that from 1024px it can follow the menu up the screen and dock under it. It is never used between two light grounds or as a divider inside a section.

### Premises photo
The first photo in the content file, described by its `alt`. It fills the masthead around its focus point (`focus` in the content file, two percentages from the left and from the top; top centre when absent), which is also the point it grows from when it comes nearer. Charcoal shows behind it until it loads. On scroll it holds back behind the wall (see Movement).

### Price tag
A charcoal tag on the lower-right corner of a car's photo, flush with both edges, opposite the number: the price in white at the title step, weight 700, tabular, padding 6px 12px 5px. In the page it is read after the car's name; it is only shown on the photo. Clicks pass through it to the photo's link. It is never yellow or red, never a ribbon, and never announces an offer. In print it falls back to white.

### Buttons
- **Shape:** square, 1px border, minimum height 44px, padding 0 18px.
- **Type:** label step, mixed case, tracking 0.02em.
- **Default:** white with charcoal border and text; hover fills charcoal.
- **Go:** green ground and border, white text; hover deepens the green. Every WhatsApp action that is a button.
- **Call:** filled charcoal with white text in the fixed bar; hover deepens it.
- **Focus:** a 2px green outline offset 3px; white on the three charcoal fields.

### Class filter
Outlined rectangles, 34px high on phones and 36px from 640px, micro size, each a class name and its count. The chosen one is filled charcoal with white text; hover tints concrete. One is always chosen.

### Sort select
The only field in the system: square, 1px charcoal border, micro size, a drawn chevron, the same height as the filters beside it. The word "Ordina" shows before it from 640px and is left to screen readers on phones.

### Number tag
A yellow tag with a 3px red lower edge on the top-left corner of a car's photo: "N. 7" at the label size, weight 700, in deep charcoal, tabular. It is that car's own number for as long as it is for sale, and what a customer quotes on the phone. In print it falls back to white.

### Car
A photograph that links to the listing, seen through a 16:10 opening that clips it, with the number tag on its upper-left corner and the price tag on its lower-right one; then the name at the title step, the four facts and then the version at the small step in secondary ink, a hairline, and two plain actions: "Scrivi su WhatsApp" in green on the left, "Scheda su AutoScout24" on the right. No box around it. The photo is never enlarged: it slips inside its opening on scroll and comes 3.5% nearer under a pointer (see Movement). On filter or sort each car slides to its new place and keeps its number.

### Instagram post
A photograph that links to the post on Instagram, seen through a 4:5 opening that clips it, with nothing on the glass: no number, no price, no logo, no count of likes. Beneath it the day in secondary ink at the small step ("Video, " before it when the post is a video), then the caption as the business wrote it, at the small step in charcoal, cut after two lines on phones and three from 640px; the caption is the link, underlined 1px under the pointer, with its focus ring drawn inside the cut lines. A post with no caption reads "Guarda il post". No box around it. The photo is the site's own copy, stored by the sync; concrete shows behind it until it loads.

### Promise line
A ruled line, not a card, on the charcoal field: a 2px white rule opens the list, the promise is a headline in white, its sentence beside or beneath it in secondary ink, a `fascia-hairline` under each.

### Hours table
Day on the left, hours on the right in tabular figures, a 2px charcoal rule on top and a hairline under each row. Today's row is weight 600 with a green square before the day.

### Open line
One sentence in the status line under the count of cars, beside the time of the last check. Before the script runs it prints the week's hours; with it, "Aperto fino alle…" in green at weight 600 with a green square, or "Chiuso. Apre…" in secondary ink with a grey one.

### Fixed bar
Below 1024px, a white bar with a hairline on top holding Call (charcoal, with the number) and WhatsApp (green), 44px high, with room for the phone's safe area.

### Foot
Charcoal, opened by the trim mirrored (red against the wall, then yellow against the charcoal), small step: the company name in white at the label step, then the legal lines in secondary ink, and two links. A legal datum the business has not supplied shows inside a 1px outline ("P.IVA non ancora inserita"), never as a silent gap.

### Selection
Text the visitor selects is set on yellow in deep charcoal, on every ground.

## Do's and Don'ts

### Do:
- **Do** start every page with the charcoal fascia and close it with the charcoal foot, each with its giallorosso trim.
- **Do** run the trim wherever a charcoal field meets the wall, yellow on the charcoal side and red on the wall side.
- **Do** set headings in Cabin 600, mixed case; keep 700 for the masthead, the display step and the two tags of a car, and in the name and the count give it only to the words that carry them.
- **Do** keep green for WhatsApp, "open now", today's row and focus.
- **Do** show photographs unframed, at their own colours, with the premises photo cut around its focus point so the real sign stays in view at phone and desk widths.
- **Do** open a list with a 2px rule and divide it with hairlines.
- **Do** keep every size on the eleven-step ramp and every figure that can be compared tabular.
- **Do** state year, km, fuel and gearbox for every car, in that order, and count the cars as "in vendita" beside the time of the last check, never as "oggi".
- **Do** keep movement to its two kinds: the cars re-parking on an action, with `cubic-bezier(0.16, 1, 0.3, 1)`; and, on scroll, photographs holding back or slipping behind the wall, and the trim of the promises field crossing as it arrives. Respect reduced motion in all of it, and make sure any scroll-tied line can finish where it stands on the page.
- **Do** self-host every font and asset; the only third-party request is a car photo.

### Don't:
- **Don't** add a radius, shadow, blur or texture to anything, or a gradient other than the charcoal shade on the premises photo.
- **Don't** box content into cards, or turn the price into a coloured badge, a ribbon or an offer flash: it is a plain charcoal tag on the corner of the photo.
- **Don't** introduce a second typeface, an italic, or tracked capitals outside the fascia menu.
- **Don't** use green for decoration, headings or neutral links.
- **Don't** add a second concrete field or a fourth charcoal field.
- **Don't** use the yellow or the red for type, buttons, states, prices or the ground of a section: they are the trim and the number tag. Never add the club's crest or name.
- **Don't** put yellow and red on a price or an offer: on a tag they number a car, they never announce a discount.
- **Don't** set bare type over a car's photograph (its number and its price stand on tags), and lay nothing on the premises photo but the menu, the name and its two lines: no slogan, no search box, no button.
- **Don't** move type, tags or controls at a speed other than the page's, let a photo run ahead of the page, enlarge a photo to make room for an effect, fade things in as they arrive, or blur anything: depth belongs to photographs behind the wall.
- **Don't** set the name in yellow or red, or give an inner page a masthead: the photo with the name on it belongs to the home page.
- **Don't** place a small label above a heading.
- **Don't** show state as a badge or pill; print it as a sentence.
- **Don't** reach for gold, black-and-gold, script lettering or racing devices: the look is trust, not luxury or sport.
- **Don't** embed anything from a third party (fonts, maps, analytics, social widgets).
- **Don't** load a photo from Instagram, or dress the Instagram posts as Instagram (its logo, hearts, like counts, a follow badge, a gradient ring): they are the business's photographs with a day and its own words, from the site's own copies.
- **Don't** let the Instagram section grow past one row or put anything else before the cars.
