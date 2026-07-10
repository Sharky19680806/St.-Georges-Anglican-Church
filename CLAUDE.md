# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository overview

This repository contains a single self-contained static HTML file, `st-georges-booking.html`, implementing a venue booking page for St. George's Anglican Church (church and hall hire). There is no build system, package manager, server, or test suite — the entire application (markup, CSS, and JavaScript) lives inline in this one file.

## Development workflow

There are no build/lint/test commands — there is no `package.json`, bundler, linter, or test framework in this repo. To work on it:

- Open `st-georges-booking.html` directly in a browser to preview changes (e.g. `open st-georges-booking.html` or serve it locally with `python3 -m http.server` and visit the file).
- Verify changes manually in a browser: check the calendar renders, date selection reveals the booking form, price/time-field logic updates correctly per service type, and form submission/validation behaves as expected.
- Since everything is inline, editing markup, styles, or behavior always means editing the same file — there is no separate CSS/JS asset to keep in sync.

## Architecture

Everything is in `st-georges-booking.html`, structured in three inline blocks:

1. **`<style>` (head)** — all CSS for layout (services list + calendar side-by-side via flexbox, collapsing to a column under 768px), service cards, calendar cell states (`available` / `booked` / `unavailable`), and the booking form/terms sections.
2. **Body markup** — three service offering cards (Church Hire, Hall Hire, Church & Hall Combo) with hardcoded prices and inclusions, an empty `#calendar-container` populated at runtime, a `#booking-form` (hidden until a date is picked) with conditional time-slot inputs, and a static Terms & Conditions list.
3. **`<script>` (end of body)** — all behavior, initialized on `DOMContentLoaded`:
   - `generateCalendar()` builds the current month's calendar table client-side. Availability rules are hardcoded: Sundays are unavailable, past dates are unavailable, and dates in the `bookedDates` array are marked booked — everything else is clickable/available. `bookedDates` is a static sample array (no backend), so it does not reflect real bookings and only demonstrates the intended UI state.
   - `window.selectDate(dateString)` (invoked via inline `onclick` from calendar cells) reveals the booking form and scrolls to it.
   - `updatePrice()` runs on service-type change and toggles which time-slot fields (church-only, hall-only, or both for combo) are shown/required, plus updates the displayed total price. Prices are hardcoded: Church R3500, Hall R4500, Combo R7500.
   - `validateGuestCount()` shows inline warnings when guest count exceeds capacity per service type (Church: 130 max including overflow, Hall: 100 max, Combo: 130 max).
   - Form submission is intercepted (`preventDefault`) and only simulated: it validates that combo bookings have church end time ≤ hall start time, shows a confirmation `alert()`, resets the form, and reloads the page after a delay. **No data is persisted or sent anywhere** — there is no backend integration, so any real deployment of this page would need a server-side booking/storage layer added.

## Key conventions to preserve when editing

- Keep all three concerns (CSS, HTML, JS) inline in the single file unless the user explicitly asks to split them out.
- Pricing, capacity limits, and business rules (Mon–Sat only, hall closes by 11 PM, R3000 breakage deposit, 14-day cancellation window) are currently duplicated across the service cards, the `<select>` option labels, the terms list, and the JS validation logic — if you change one, update all of them to stay consistent.
- `id`-based `document.getElementById` lookups and one inline `onclick="selectDate(...)"` handler are how markup and script communicate; if you rename an element `id`, update both the script and any inline handler referencing it.
