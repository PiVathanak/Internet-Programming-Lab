import { Header } from '@nestjs/common';

// @Revalidate() lets clients store public data but requires checking before reuse.
// @NoStore() prevents personal data from being stored by clients or proxies.

// Public data that can change at any moment (seat counts): the browser may keep
// a copy but must check with the server before using it. Express already adds an
// ETag, so the check costs a tiny 304 Not Modified when nothing changed.

// Personal data: never stored by the browser or any proxy on the way.
export const Revalidate = () => Header('cache-control', 'no-cache');
export const NoStore = () => Header('Cache-Control', 'private, no-store');
