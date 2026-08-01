# Gabbi's Meats — conversion-optimised front end

A rebuild of the public-facing marketing site for [gabbismeats.co.za](https://gabbismeats.co.za),
designed to move visitors into three funnels: **online orders**, **trade/wholesale
enquiries**, and **email list signup**.

It is deliberately *not* a replacement for the WooCommerce store. Every buying CTA
deep-links into the existing shop, so cart, checkout, stock and pricing stay where
they already work.

### Why category pages, not product pages

There are five **product-category** pages (beef, lamb, pork, chicken, wine), not
~100 individual product pages. The live catalogue's product names, weights and
prices could not be retrieved, and inventing them would put fake prices on a real
business. Category pages carry the part that does not go stale — what each range
is, and which cut to buy for what you're cooking — and hand off to the shop for
anything that changes.

If you export the real catalogue (name, category, weight/unit, price, description,
image), individual product pages become straightforward to generate from it.

The funnel is: home category card → category page → shop category. The header,
hero and footer CTAs still go **straight** to the shop, so a visitor who already
knows what they want is never forced through the middle step.

## Files

```
index.html         Home — hero, trust bar, category grid, how-it-works,
                   Kalahari feature, trade band, newsletter, FAQ, final CTA
meat-cuts.html     The Range — hub linking to the five category pages, plus a
                   "start from what you're cooking" chooser
beef.html          Beef — nine sub-ranges, cut guide, dry vs wet ageing, FAQ
lamb.html          Lamb — chops and primals, cut guide, trimming options, FAQ
pork.html          Pork — five sub-ranges, cut guide, crackling method, FAQ
chicken.html       Chicken — whole/portioned/deboned, cut guide, FAQ
wine.html          Wine — why the list exists, pairing guide, FAQ
trade.html         Trade & wholesale — value props, progressive enquiry form, trade FAQ
about.html         Gabbi's story, the restaurant heritage, sourcing, who we supply
contact.html       Three contact routes, address/hours/delivery, message form

assets/css/style.css      Whole design system: tokens, light/dark, components
assets/js/theme-boot.js   Applies saved theme before first paint (loaded sync in <head>)
assets/js/site.js         Mobile nav, theme toggle, scroll reveal, footer year
assets/js/forms.js        Form interception + the trade form's progressive field
```

No build step, no dependencies. Serve the folder and open it:

```
python3 -m http.server 8000
# → http://localhost:8000/gabbis-meats/index.html
```

## What changed, and why

The conversion problems on the current site are structural, not cosmetic. Each of
these is a deliberate fix:

| Problem | Fix |
| --- | --- |
| No single obvious next action | One primary CTA (`Shop online`) repeated in header, hero, every section break and a sticky mobile bar |
| Ordering path unclear on mobile | Sticky bottom action bar (Call / Shop) plus a persistent WhatsApp FAB — SA butchery customers order by WhatsApp |
| Category browsing buried | Six category cards on the home page, whole card clickable, each opening a full category page that hands off to the shop |
| Quality claims unsubstantiated | Free-range / no-hormones / dry-aged claims moved above the fold and repeated as a trust bar, since that is the actual price justification |
| No landing page per product line | A page per category, each targeting its own search intent with a cut-by-cut guide rather than a bare product grid |
| Trade business invisible | Dedicated `trade.html` with its own enquiry form and its own CTA in the nav and home page |
| No repeat-purchase mechanism | Weekly-specials capture on the home page, plus an opt-in checkbox pre-ticked on both other forms |
| No list-building at point of interest | Newsletter block sits after the value content, before the FAQ — where intent is highest |
| Objections unanswered | FAQ blocks on the home, trade and all five category pages, covering delivery, frozen-vs-fresh, ageing, portioning and trade minimums |
| Slow, heavy page | Zero JS frameworks, zero images, all icons inline SVG; only external request is Google Fonts, which degrades to system fonts |
| Weak SEO/social surface | Per-page title, meta description, canonical, Open Graph tags; `Butcher` JSON-LD on the home page and `BreadcrumbList` on every range page |

Accessibility and resilience are built in: skip links, `aria-current` on both nav
lists, `aria-expanded` on the nav toggle, focus-visible rings, 48px minimum touch
targets, `prefers-reduced-motion` honoured, and a `.no-js` guard so scroll-reveal
content is never hidden if JS fails.

## Before this goes live

### 1. Replace the placeholders

Everything below is marked in the source with `<!-- PLACEHOLDER: ... -->`.
Search for that string. **None of these were verifiable — do not publish them as-is.**

- **Email addresses** — `orders@gabbismeats.co.za` and `trade@gabbismeats.co.za`
  are invented. Swap in the real inboxes (footer of every page, `contact.html`).
- **Trading hours** — `contact.html` currently says "to be confirmed".
- **Delivery specifics** — zones, fees, free-delivery threshold and order cut-off
  times are described generically in `index.html` (FAQ) and `contact.html`. Stating
  a concrete cut-off ("order by 2pm for next-day") is one of the highest-leverage
  conversion changes available here.
- **Trade terms** — minimum order, delivery days and payment terms in `trade.html`'s
  FAQ are deliberately vague. Fill them in.
- **Instagram URL** — points at instagram.com. The Facebook link is real.
- **Announcement bar** — the top strip on each page should carry the current
  promotion, or be deleted.

### 2. Verify the shop URLs

Confirmed to exist: `/shop/`, `/shop/beef/`, `/shop/wines/`,
`/product-category/beef/kalahari-free-range/`, `/about/`, `/contact/`, `/meat-cuts/`.

**Inferred by pattern and not yet verified:** `/shop/lamb/`, `/shop/pork/`,
`/shop/chicken/`. Click each one before launch. These are also used as the
`<link rel="canonical">` on `lamb.html`, `pork.html` and `chicken.html`, so a wrong
slug there is an SEO problem as well as a broken button. Sub-range cards on the category
pages (dry aged, wet aged, boerewors, bacon, etc.) intentionally point at their
*parent* shop category rather than a guessed sub-category URL — retarget them once
you have the real slugs. Only `kalahari-free-range` is a confirmed deep link.

Product counts shown on the cards (52 beef, 19 lamb, 28 pork) come from the live
catalogue at time of writing and will drift. Either update them or drop them.

### 3. Wire up the forms

`assets/js/forms.js` intercepts every submit and swaps in an inline confirmation.
**Nothing is sent anywhere.** Point each form at a real endpoint — the WooCommerce
site's existing mail handler, or a service like Formspree — and keep the inline
success panel as the response state. The three forms are:

- `#newsletter-form` (index.html) → email list
- `#trade-enquiry` (trade.html) → trade enquiries
- `#contact-form` (contact.html) → general enquiries

Both the trade and contact forms carry a pre-ticked newsletter opt-in checkbox
(`name="optin"`); make sure whatever receives them honours it.

### 4. Add photography

This is the single biggest remaining lift for a meat business, and the one thing
CSS can't fake. The layout has slots ready:

- `index.html` — the `.hero-art` block is a decorative stand-in. Replace it with a
  photograph of a dry-aged rib on the bone. Keep the `.hero-badge` overlay.
- `.cat-card-art` on each category card is a gradient + icon. Swap each for a
  16:10 photo of that category.

Use `<picture>` with a WebP source, set explicit `width`/`height` to avoid layout
shift, and `loading="lazy"` on everything below the hero.

### 5. Analytics

There is no tracking on these pages. Before measuring anything, add events for:
shop-link clicks (by category), WhatsApp FAB clicks, mobile-bar taps, newsletter
submits, and trade-form submits. Without those the funnel claims above are
untestable.

## Design system notes

Colour, type and spacing live as custom properties on `:root` in
`assets/css/style.css`, with a dark palette redefined under
`@media (prefers-color-scheme: dark)` and mirrored on `:root[data-theme="dark"]`
so the header toggle can override the OS. **Retune the palette by editing the token
block, not individual component rules.**

Type pairs `Fraunces` (display serif) with `Inter` (body/UI), loaded from Google
Fonts per page. If that request is blocked the pages fall back to the declared
system serif/sans and stay fully usable — that's intended, not a bug.

There is no templating layer. **The header nav, footer and the WhatsApp FAB /
mobile bar are repeated by hand in all ten HTML files — when one changes, change
all ten.** The active nav link is marked with `aria-current="page"` on both the
desktop (`.nav-links`) and mobile (`.nav-links-mobile`) lists; the five category
pages instead mark *The Range* with `aria-current="true"`, meaning "current
section, not current page".

## Relationship to the rest of this repo

This folder is self-contained and shares nothing with the St. George's Anglican
Church site at the repository root — separate CSS, separate JS, separate pages. It
can be moved to its own repository, or promoted to the root, without touching
anything else.
