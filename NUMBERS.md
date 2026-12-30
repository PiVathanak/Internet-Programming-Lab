# Week 13 extra: my numbers

Fill in "Before" in Part A, and "After" in Part E.

| What                                                          | How                                                   | Before             | After                      |
| ------------------------------------------------------------- | ----------------------------------------------------- | ------------------ | -------------------------- |
| SQL queries for one `GET /books`                              | `X-Query-Count` header (DevTools, Network, Headers)   | 14                 | 2                          |
| Q1 time, plan                                                 | `npm run explain` in `api/`                           | 5.28ms             | 0.12ms                     |
| Q2 time, plan                                                 | `npm run explain`                                     | 4.60ms             | 0.02ms                     |
| Q3 time, plan                                                 | `npm run explain`                                     | 5.57ms             | 0.01ms                     |
| Q4 time, plan                                                 | `npm run explain`                                     | 9.18ms             | 3.80ms                     |
| Bytes of `GET /books?pageSize=50`                             | `curl` with `Accept-Encoding: gzip` (handout, Part A) | 7861               | 1352                       |
| First download: `index-….js`                                  | `npm run build` in `web/` (size and gzip size)        | 349.30kB / 60.14kB | 101.49 kB / gzip: 39.21 kB |
| List page: Performance / Accessibility / Best practices / SEO | Lighthouse, Desktop                                   | 99 / 80 / 100 / 83 | 100 / 100 / 100 / 100      |
| List page: LCP / CLS                                          | Lighthouse, Desktop                                   | 0.4s / 0           | 0.4 / 0.001                |
| Book page (`/books/1`): the 4 scores                          | Lighthouse, Desktop                                   | 90 / 90 / 100 / 92 | 100 / 100 / 100 / 100      |

Problems Lighthouse showed on the list page (Part A):

1. Render-blocking request
2. LCP breakdown
3. Network Dependency tree

Problems that only the keyboard test showed (Part E):

1.Focus is lost when closing the reservation notice
2.Pressing Enter on "Skip to main content" hides the focus indicator until the next Tab
