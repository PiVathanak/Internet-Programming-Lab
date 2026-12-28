## Previous performance measurement

First Contentful Paint
0.8 s
Largest Contentful Paint
2.5 s
Total Blocking Time
270 ms
Cumulative Layout Shift
0
Speed Index
0.9 s

dist/assets/index-aNYgVi_X.js 162.22 kB │ gzip: 58.14 kB

## Week 13 audit notes

| Item | Finding and tool | Fix | Recheck |
| --- | --- | --- | --- |
| W1 | The axe test found event-card images without alt text. It also checked lazy loading and reserved dimensions. | Added descriptive alt text, `loading="lazy"`, and 640 x 360 dimensions to card images. | `npm test`: passed; `npm run build`: passed. |
| W2 | The axe test found card `<h4>` headings skipped from the page `<h1>`. | Changed card titles to `<h2>`. | `npm test`: passed. |
| W3 | The axe test found the notification close button had no accessible name. | Added `aria-label="Dismiss notification"`. | `npm test`: passed. |
| W4 | The metadata test found no document language or description. Source inspection found no favicon link or robots file. | Added `lang="en"`, a description, an SVG favicon, and `robots.txt`. | `npm test`: passed; production build passed. |
| W5 | WCAG contrast calculations found `#9ca3af` on white at 2.54:1, `#6b7280` on `#f3f4f6` at 4.39:1, `#2da44e` on white at 3.22:1, white on the old disabled-button gray at 2.54:1, and blue on the page background at 4.12:1. The 0.7 opacity on full cards also reduced all their text contrast. | Darkened metadata/text and blue colors; changed green to `#18783c`, disabled-button gray to `#6b7280`, and removed full-card opacity in favor of an outline. | New ratios: 7.56:1, 6.87:1, 5.54:1, 4.83:1, and 5.97:1 respectively. |
| W6 | `npm run build` showed the landing page was split from the initial bundle and the remaining routes had separate chunks. | Kept the event list in the initial bundle and lazy-loaded other routes. | Main JS: 95.11 kB (34.02 kB gzip); detail, login, new-event, bookings, and not-found routes are separate chunks. |
| W7 | The keyboard-focused axe tests checked the first Tab target, skip link, focus after navigation, and tab title. | Added a skip link to `<main>` and move focus to each page heading; update the document title from the heading (and event title on detail pages). | `npm test`: passed. |
| W8 | Form tests checked invalid submissions. Invalid fields needed to identify and reference their messages. | Login, event, and booking forms now set `aria-invalid` and `aria-describedby`, and focus the first invalid field. | `npm test`: passed, including invalid event and booking field assertions. |

Final automated verification: `npm test` — 71/71 passed; `npm run build` — passed.
Lighthouse scores have not yet been rerun, so accessibility, best-practices, SEO, and performance scores remain unverified.
