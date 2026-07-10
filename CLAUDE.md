# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository overview

This repository is a static, multi-page website for St. George's Anglican Church: parish content (Home, About, Services, News, Contact) plus a venue-booking app for hiring the church and hall. There is no build system, package manager, server, or test suite — it's plain HTML/CSS/JS served as-is, with CSS and JS factored into shared files under `assets/`.

## Development workflow

There are no build/lint/test commands — there is no `package.json`, bundler, linter, or test framework in this repo. To work on it:

- Serve the directory locally and open pages in a browser, e.g. `python3 -m http.server 8000` from the repo root, then visit `http://localhost:8000/index.html`. Opening files directly via `file://` mostly works too, except relative asset paths and the mobile nav still behave the same either way.
- Verify changes manually in a browser across at least: `index.html` (hero + teasers), `booking.html` (calendar → form → combo pricing/time-section toggling → guest-count warning → submit), and the mobile nav toggle below 900px width.
- Check both color themes — the CSS uses `@media (prefers-color-scheme)` plus `[data-theme]` overrides, so toggling OS/browser dark mode is enough to exercise both.
- Google Fonts (Spectral, Source Sans 3) are loaded via a `<link>` in each page's `<head>`; if that request is blocked (e.g. a restricted sandbox), the pages fall back to the declared system serif/sans-serif and remain fully usable — this is not a bug to "fix" by vendoring fonts unless asked.

## Architecture

### File structure

```
index.html      Home — hero, service-time snippet, venue-hire teaser, news teaser
about.html       History, mission, clergy/staff
services.html    Weekly worship schedule + ministries/groups
news.html        Announcements + recent sermons (static content, no CMS)
contact.html     Address/phone/email + front-end-only contact form
booking.html     Venue hire: service cards, availability calendar, booking form, terms
assets/css/style.css   Shared design system: tokens, layout, nav, cards, forms, calendar
assets/js/nav.js       Mobile nav toggle (shared by every page)
assets/js/booking.js   Calendar generation + booking form logic (booking.html only)
assets/js/contact.js   Contact form submit → inline confirmation (contact.html only)
```

Every page repeats the same `<header class="site-header">` nav markup and `<footer class="site-footer">` markup by hand — there's no templating layer, so **when the nav or footer changes, it must be edited in all six HTML files.** The active nav link is marked with `aria-current="page"` on both the desktop (`.nav-links`) and mobile (`.nav-links-mobile`) link lists in each file.

### Design system (`assets/css/style.css`)

Color, type, and spacing are defined as CSS custom properties on `:root`, with dark-mode values redefined under `@media (prefers-color-scheme: dark)` and mirrored under `:root[data-theme="dark"]` / `:root[data-theme="light"]` for an explicit theme toggle. Components (cards, buttons, calendar, forms, nav) consume the tokens rather than hardcoding colors — when adjusting the palette, edit the token block, not individual component rules.

Typography pairs `Spectral` (serif, headings/display) with `Source Sans 3` (sans, body/UI), loaded from Google Fonts per-page. The recurring visual motif is the round Romanesque arch (echoed in the wordmark icon, the hero's `.hero-arch` panel, and card top accents) — keep new sections consistent with that rather than introducing a different decorative device.

### Booking app (`booking.html` + `assets/js/booking.js`)

This is the one page with real interactivity, carried over (and generalized into shared assets) from the project's original single-file booking page:

- `generateCalendar()` builds the current month's calendar into `#calendar-container` client-side. Availability is hardcoded: Sundays and past dates are unavailable, dates in the `bookedDates` array are booked, everything else is clickable. `bookedDates` is a static sample array with no backend — it does not reflect real bookings.
- Clicking (or Enter/Space on) an available cell calls `selectDate()`, which highlights the cell, reveals `#booking-form`, and scrolls to it.
- `updatePrice()` runs on service-type change and toggles which time-slot fields are shown/required (church-only, hall-only, or both for combo), and updates the displayed total. Prices are hardcoded: Church R3,500, Hall R4,500, Combo R7,500.
- `validateGuestCount()` shows an inline warning when guest count exceeds capacity per service type (Church: 130 max including overflow, Hall: 100 max, Combo: 130 max).
- Form submission is intercepted and only simulated: it validates combo bookings have church end time ≤ hall start time, shows a confirmation `alert()`, resets the form, and reloads the page after a delay. **No data is persisted or sent anywhere** — a real deployment would need a server-side booking/storage layer added.

The contact form on `contact.html` (`assets/js/contact.js`) follows the same pattern: front-end only, swaps the form for a static confirmation message on submit, no data is sent anywhere.

## Key conventions to preserve when editing

- Pricing, capacity limits, and business rules (Mon–Sat only, hall closes by 11 PM, R3,000 breakage deposit, 14-day cancellation window) are duplicated across `booking.html`'s service cards, the `<select>` option labels, the terms list, and `booking.js`'s validation logic, and referenced from the homepage teaser — if you change one, update all of them.
- Contact details (address, phone, emails) are duplicated in every page's footer plus `contact.html`'s body — the address and clergy/staff names currently on the site are placeholders and should be replaced with real parish details before this goes live.
- Nav and footer markup must stay identical (aside from `aria-current`) across all six pages — when adding a page or link, update every file.
- New shared behavior belongs in `assets/js/`; keep page-specific one-off scripts out of `<script>` blocks inline in the HTML so behavior stays discoverable in one place per concern.
