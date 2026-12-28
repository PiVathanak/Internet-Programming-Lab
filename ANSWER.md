## 1. What is the N+1 problem? How did you see it, and how many queries did GET /bookings send before and after your fix?

The N+1 problem occurs when an application executes 1 query to fetch a list of parent records and then executes N additional queries inside a loop to fetch related child data for each record individually. In `GET /bookings`, you can spot this by enabling Prisma query logging (or checking server logs), which shows one initial `SELECT` for the bookings followed by a separate query per booking for its event details. Before the fix, it sent **1 + N queries** (one for the list plus one per booking), whereas after eagerly loading the relation with Prisma `include`, it sends just **1–2 queries** total regardless of how many bookings exist.

## 2. Explain the difference between no-cache, no-store and max-age=31536000, immutable, with one route of Campus Events for each.

`no-cache` allows the browser to store a response locally but forces it to revalidate with the server before reusing it (using an ETag or `Last-Modified`), which fits `GET /events` so students always see up-to-date seat counts without re-downloading unchanged data. `no-store` forbids caching the response anywhere because it contains private or sensitive data, making it right for `GET /bookings` or `GET /auth/me`. `max-age=31536000, immutable` tells the browser to cache the file for a full year and never revalidate it, which is ideal for content-hashed static build assets under `/assets/*` (e.g., `index-xxxx.js` or CSS bundles) whose filenames change whenever the code changes.

## 3. An index made one of your queries much faster. Why not add an index on every column?

Every index is a separate data structure (such as a B-tree) that the database must keep synchronized on every `INSERT`, `UPDATE`, and `DELETE`, which significantly slows down write operations. Indexes also consume extra disk space and memory, and the query planner may ignore low-selectivity indexes (like boolean flags or columns with few distinct values) in favor of a sequential scan anyway. Therefore, you should only index columns that are frequently used in `WHERE`, `JOIN`, or `ORDER BY` clauses.

## 4. Lighthouse gave the starter 82 for accessibility, and all automated tests pass after your fixes. Name two accessibility problems that no automated tool can find.

Automated tools like axe and Lighthouse only catch structural DOM rules and cannot evaluate **meaningfulness**—for example, whether an `alt` attribute like `alt="image"` or `alt="photo.jpg"` actually describes the picture for a screen reader user. They also cannot reliably verify **logical keyboard and screen reader user experience**, such as whether focus lands in a sensible place after closing a modal or navigating routes, or whether an error announcement makes clear sense to a human.

## 5. Why does a single-page app need code to move the focus after navigation, when a normal website does not?

In a traditional multi-page website, clicking a link triggers a full browser page reload, which automatically resets keyboard focus to the top of the new document and causes screen readers to announce the new page title. In a single-page app (SPA), client-side routing swaps the DOM content via JavaScript without reloading the page, so focus remains stuck on the clicked link (or gets lost in the `<body>`) and screen reader users are not notified that the page changed. Explicitly moving focus to the new view's main heading or container restores predictable navigation for keyboard and assistive-technology users.
