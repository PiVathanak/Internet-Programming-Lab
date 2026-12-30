# Week 13 extra: explain it

2 to 4 sentences each.

1. `GET /books` sent 14 queries before B1 and 2 after. What is the N+1 problem? What happens to the number of
   queries when `pageSize` goes from 12 to 50, before and after your fix?

   The N+1 problem occurs when the server runs 1 query to fetch a list of `N` rows and then runs `N` additional queries in a loop to fetch related data (each book's author) one by one. Before the fix, `GET /books` ran 1 count query, 1 books query, and `N` author queries, so increasing `pageSize` from 12 to 50 raised the query count from 14 (`1 + 1 + 12`) to 52 (`1 + 1 + 50`). After replacing the loop with a SQL `JOIN`, it always runs just 2 queries regardless of whether `pageSize` is 12 or 50.

2. Q4 (`title LIKE '%moon%'`) did not get much faster with your indexes. Why not? And why not simply add an
   index on every column?

   A B-tree index sorts `title` alphabetically from the first character, so a leading wildcard (`%moon%`) could match anywhere inside a title and still forces SQLite to scan every row (`SCAN books`). We should not add an index on every column because each index uses extra memory/disk space and slows down every `INSERT`, `UPDATE`, and `DELETE`, since SQLite must update every index whenever data changes. Indexes should only be added for columns that real queries frequently filter or sort by.

3. `/genres` has `public, max-age=86400`, `/books` has `no-cache` and `/reservations` has `private, no-store`.
   Explain each choice in one sentence. What could go wrong if `/reservations` had `max-age=86400`?

   `/genres` uses `public, max-age=86400` because the shelf genres are shared public data that almost never change, so browsers and shared caches can reuse them for 24 hours without asking the API again. `/books` uses `no-cache` because new books or copy availability can change at any moment, so the browser may store the response but must revalidate its `ETag` with the server first (`304 Not Modified` if unchanged). `/reservations` uses `private, no-store` because a student's reservations are personal data that must never be saved in browser caches or shared proxies. If `/reservations` had `max-age=86400`, a student would see outdated reservations for up to a day after reserving a book, and on a shared computer or proxy cache another person could view cached personal reservation data.

4. In the starter, Lighthouse did not complain about the search box (D4), and it never noticed the card that
   only worked with a mouse (D6). Why can a tool miss these? Name one more check that only a person can do.

   Automated tools inspect static DOM rules, so Lighthouse can accept an attribute like `placeholder` (or `aria-label`) as naming an input even though a placeholder disappears as soon as the user starts typing (D4). Similarly, `<div class="card">` is valid HTML for a plain container, so a scanner cannot tell that a JavaScript `@click` handler turned it into an interactive link that keyboard users cannot reach (D6). One more check only a person can do is verifying that keyboard `Tab` focus order and focus management make sense (such as not losing focus when closing a notice), or checking whether `alt` text meaningfully describes an image instead of saying `"IMG_01.jpg"`.

5. Why does a single-page app need code to move the focus after a click on a link (D10), when a normal
   website with one HTML file per page does not?

   In a normal multi-page website, clicking a link makes the browser load a new HTML document, which automatically resets focus to the top of the new page and announces the page load to screen readers. In a single-page app, Vue Router prevents a full page reload and only swaps DOM elements inside `<main>` with JavaScript. Without code like `focusMainHeading()` to focus the new page's `<h1>`, focus stays stuck on the clicked navigation link—or drops to `<body>` when the clicked book card disappears—leaving keyboard and screen-reader users disoriented.
