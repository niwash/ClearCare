# Accessibility checks, 16 December 2026

Automated accessibility checks on the live site (https://clearcare.ie), repeating the checks in `docs/reports/performance-and-quality-report.md` (30 November 2026).

## What was run

- **Pages (8 templates):** Home, Search, County (Cavan), Centre (Esker Lodge Nursing Home), National figures, Compare, Guide (The Process for Getting Long-Term Care), Fair Deal calculator.
- **Presentations (3):** standard design in light mode, Easier to read in light mode, standard design in dark mode. Each was set through the site's own stored settings (`theme` and `design` in localStorage) and confirmed on the page before testing.
- **axe-core 4.13.0**, rules tagged WCAG 2.0, 2.1 and 2.2 at levels A and AA (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), desktop viewport 1280 x 900. Script: `axe-run.mjs`. Raw results: `axe-2026-12-16.json`.
- **Lighthouse 12.8.2**, accessibility category, mobile preset. Script: `lh-run.mjs`. Raw results: `lighthouse-2026-12-16.json`.
- Browser: Microsoft Edge (headless), driven through the DevTools protocol.

## Results

| Check | Runs | Result |
|---|---|---|
| axe-core, WCAG 2.0 to 2.2 A and AA | 24 (8 pages x 3 presentations) | **0 violations** at any impact level in all 24 runs (23 items across all runs flagged "needs review", which axe cannot decide automatically) |
| Lighthouse accessibility | 24 | **100** in all 24 runs |

### One unscored finding

Lighthouse's `label-content-name-mismatch` audit (WCAG 2.5.3 Label in Name, level A) is experimental and carries no weight in the score, and axe-core marks the same rule as experimental, so it is not part of the runs above. It flagged:

- the header's Saved homes button on Search and County at phone width: its accessible name is "Saved homes, 0", which does not match the text shown on narrow screens;
- the six step cards of the long-term care diagram in Easier to read: for example, the card shows "Discuss preferences" but is named "Step 1: Discuss Nursing Home Preferences".

Voice-control users select controls by their visible text, so both are worth aligning.

## How to repeat

1. Start Edge or Chrome headless with `--remote-debugging-port=9333`.
2. `node axe-run.mjs <path to axe-core/axe.min.js> axe-results.json`
3. `npm install lighthouse@12`, then `node lh-run.mjs lighthouse-results.json`
