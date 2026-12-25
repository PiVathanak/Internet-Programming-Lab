1.	POST /jobs answers 202 Accepted, not 201 Created. What does 202 promise, and what would go wrong if the request waited until the job was printed?
2.	live.ts loads the list in the open listener, after the stream is connected. What could the page miss if it loaded the list first and opened the stream after? Why does the store compare version before it replaces a job?
3.	This app uses Server-Sent Events, the main practice used socket.io. Why are SSE enough here? Give one feature that would make you switch to WebSockets.
4.	Why wait longer after each failure (exponential backoff) instead of retrying at once? Think of a mail server that is down and 200 jobs that all retry together.
5.	The API restarts while 3 jobs are waiting. What happens to them? What would a real job queue (for example BullMQ with Redis, lecture slide 22) change?
