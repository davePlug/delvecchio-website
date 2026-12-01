# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Confirmed by plan approval (2026-11-22): plain static site, zero dependencies. Node built-ins only; `scripts/build.mjs` pre-renders HTML from `content/site.json` and `data/listings.json` into `dist/`. Hosted on GitHub Pages, deployed by GitHub Actions. No framework, no `npm install`.

## Users

Primary (inferred, not yet confirmed by the business): people in Catanzaro and its province looking for a used car, mostly on a phone, arriving from the dealer's Instagram or Facebook, a Google search for the dealer's name, a WhatsApp share, or an AutoScout24 listing. They want to see what is on the lot right now, at what price, and how to reach the people who sell it.

Secondary: the person who maintains the site. Not a developer. Updates it by asking Claude or ChatGPT.

## Product Purpose

The dealer's own website: a showcase of the business and the list of cars currently for sale, refreshed automatically from the dealer's AutoScout24 page. Success is a visitor who calls, writes on WhatsApp, comes to Viale De Filippis, or opens a car's listing.

## Positioning

From the dealer's own public ads (to be confirmed by the business):

- Every car can be checked by the buyer's own mechanic or body shop before buying.
- Trade-in (permuta) and financing are arranged on site.
- Workshop services sit under the same roof: officina, carrozzeria, gommista, tappezzeria, autolavaggio, controllo, immatricolazione, trasporto, auto sostitutiva.
- A family name on the building: sales are handled by Luigi and Biagio Del Vecchio.

## Operating Context

- Cars are published by the dealer on AutoScout24; that page is the source of truth for stock. The site reads it on a schedule and keeps the last good copy.
- A car card links out to its AutoScout24 listing. There are no on-site car pages.
- The dealer posts on Instagram (mostly deliveries: a customer beside the car, named in the caption). The home page repeats the three latest posts after the first car of the list and before the other cars. On 2026-11-27 the owner first asked for them before the listing ("very prominent, before the listing, consolidating the family vibe of the business"), then, for the redesign of the same day, asked that the car list start within one scroll, and the posts moved under the whole list; asked the same day where they should stand, the owner chose "after first car". They are read once a day by an AI agent with a browser on the maintainer's computer, checked by `scripts/sync-instagram.mjs`, and shown from the site's own copies of the photos.
- Contact happens by phone and WhatsApp on one mobile number. No contact form.
- The site is built by a third party on the dealer's behalf (confirmed 2026-11-22).

## Capabilities and Constraints

- Language: Italian only.
- Stock grid: cover photo, make, model, version, price, year, km, fuel, gearbox; sort and light filtering; WhatsApp link pre-filled with the car.
- Every business fact lives in `content/site.json`. Templates hold no business facts.
- No third-party embeds (fonts, maps, analytics, social widgets), so no cookie banner is needed.
- No official AutoScout24 API is used; the sync reads the public dealer page. It may stop working from GitHub's servers or when AutoScout24 changes its page.
- Publishing the site requires the business's explicit approval: their ads warn third parties against reusing their car data and photos.
- No official Instagram API is used either; the reading of the public profile is not an Instagram service, is outside Instagram's terms for automated collection, and may stop working. The agent never logs in and stops when refused. The durable alternative is Meta's API with a Page access token.
- The Instagram posts show customers by first name and in photographs: repeating them on the site needs the dealer's consent (on the `_toConfirm` list).

Open, to be supplied or confirmed by the business:

- P.IVA and full company data (legally required on the home page).
- Confirmation of the logo file (a redraw, see Brand Commitments), or the original vector.
- Showroom and team photos, a few lines of their story.
- Morning opening time: AutoScout24 says 9:00, Subito says 8:30.
- Permission to show Luigi's and Biagio's names.
- Confirmation of the sentence that opens the car list (`texts.lotTitle`), and whatever the dealer wants said about what a price includes (warranty, transfer of ownership, a service before delivery): nothing is said about it today.
- Domain name.

## Brand Commitments

- Name: Scuderia Del Vecchio (company: Scuderia Del Vecchio S.a.s.). The building sign reads "Del Vecchio".
- Logo: two linked loops with a blue triangle between them, the mark on the dealer's Instagram graphics. The owner supplied it as an image on 2026-11-27; it was redrawn as a vector from that image (`content/images/logo.svg`, proportions measured on the dealer's own graphics, blue `#0071bc`) and the site uses it. The original vector file has not been supplied.
- Tone of the look, in the owner's words (2026-11-25): "elegant and classy". Wrong would be too luxury, too plain, or still sporty. The first thing a visitor should believe: "people I can trust".
- On 2026-11-27 the owner asked to "redesign the whole website to be more creative and artistic", said that nothing of the previous look had to survive and that no look was ruled out "as long as people still trust the dealer". Trust stays the first belief; the limits of 2026-11-25 on luxury and sport no longer bind.
- On 2026-11-27, seeing that redesign built, the owner asked to "tone down the header with the number of cars available that shouldn't be so prominent" and to "focus more on communicating the price worthiness of the business". The site answers with prices and with what the dealer has promised, not with adjectives: each price is the number drawn on its car, the list is headed by the lowest and the highest price, and the opening sentence (`texts.lotTitle`) invites the buyer to have the car checked by their own mechanic. The business has given no claim that its prices are low, fair or the best, and the site makes none.

## Evidence on Hand

- AutoScout24 dealer page: `https://www.autoscout24.it/concessionari/scuderia-del-vecchio` — 23 cars on 2026-11-22, address, phone, hours, services, sales contacts, coordinates.
- One photograph of the building and forecourt (from the AutoScout24 dealer profile).
- The logo, as an image supplied by the owner on 2026-11-27.
- Ad boilerplate text stating the inspection, trade-in and financing promises.
- Instagram `_scuderiadelvecchio_`, Facebook page "Scuderia Del Vecchio S.a.s.", Subito shop page.
- The dealer's Google reviews, linked by the owner on 2026-12-01 (a Google search page for the business).

Absent, never to be fabricated: years in business, customer reviews or ratings, official-dealer status for any brand, financing rates, warranties, awards, and any grading of the prices (lowest, best, fair).

The Google score is the one rating the site shows, at the owner's request of 2026-12-01 ("show my Google reviews and score somewhere in the header"): the average and the number of reviews, as the owner reads them on Google, with one link to the reviews there. The owner chose the score and the count over quotes, updated by hand, and set them beside the sentence that opens the car list (above it on a phone, at its right on a computer) with one yellow star, slightly tilted. No review text is copied onto the site, and the score is never put in the structured data.

## Product Principles

1. The lot is the proof: real cars at real prices come before any claim about the business. The home page opens on one sentence that restates a promise of the dealer's own, and on the first car with what it costs drawn large; how many cars there are is a line of type. The dealer's latest Instagram posts follow that car, and the other cars follow the posts (the owner's choices of 2026-11-27).
2. One number, one tap: every route ends at a call or a WhatsApp message to the dealer.
3. Say only what the business has said itself; mark what still needs their confirmation.
4. One file to change: an update must never require touching a template.
5. Fail safe: when the stock source is unreachable, the last good list stays up.

## Accessibility & Inclusion

WCAG 2.1 AA: contrast, visible focus, keyboard reachability, reduced-motion respected. The car list works without JavaScript.
