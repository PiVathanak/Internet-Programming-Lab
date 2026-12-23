1. Compare polling, Server-Sent Events and WebSockets for the live seat count. Which would you pick if you could not install socket.io, and why?

   - **Polling:** The browser repeatedly sends HTTP requests (e.g. every few seconds). It is simple and works everywhere, but it wastes requests/bandwidth when nothing changes and updates are delayed up to the polling interval.
   - **Server-Sent Events (SSE):** A single long-lived HTTP connection where only the server pushes updates to the client. It is lightweight, built into browsers (`EventSource`), and reconnects automatically over standard HTTP. Its limitation is that it is one-way only (server to client).
   - **WebSockets:** A persistent, full-duplex connection where both client and server can send messages at any time. It has low overhead for two-way real-time communication, but it is more complex to manage (heartbeats, reconnection, authentication, and scaling).
   - **Choice without socket.io:** **Server-Sent Events (SSE)**. The live seat count only requires server-to-browser updates (bookings still happen via HTTP), so two-way WebSockets are unnecessary. SSE gives instant updates and built-in reconnection using standard HTTP and native `EventSource` with no extra package.

2. Data is still changed only with HTTP requests. The socket only announces changes. Give two reasons for this design.

   - **Reuses existing HTTP guarantees and API logic:** Validation, authentication/authorization guards, status codes (`400`/`401`/`403`/`409`), error handling, and database transactions already live in the REST controllers and services, so we do not need to duplicate them over sockets.
   - **Simpler reliability and decoupling:** The client knows immediately from the HTTP response whether a write succeeded or failed. If a socket disconnects briefly, no booking or change is lost—the socket is only a notification channel, and the client can always re-fetch the latest state over HTTP.

3. A forged token connects as anonymous. Which messages does it get, and which can it never get?

   - **Can get:** Public broadcasts sent with `server.emit(...)`, specifically **`seats`** messages (live seat counts for events), because every connected client receives them.
   - **Can never get:** Personal **`notification`** messages sent with `server.to("user:<id>").emit(...)`, because token verification fails and the socket never joins any `user:<id>` room.

4. The API runs on two servers behind a load balancer. Dara's booking is handled by server 1, and the organiser's socket is connected to server 2. What goes wrong, and what is the usual fix?

   - **What goes wrong:** By default, Socket.IO stores connections and rooms only in each server's own memory. When server 1 calls `seatsChanged` or `notify`, it only emits to sockets connected to server 1, so the organiser connected to server 2 never receives the `seats` update or the `notification`.
   - **Usual fix:** Use a shared pub/sub adapter such as the **Socket.IO Redis adapter** (backed by Redis or similar). When server 1 emits a message, it publishes it through Redis so server 2 can forward it to its connected clients and rooms.

5. The server restarts at 10:59 and the 11:00 reminder job never runs. What happens to the reminders? How would a job queue help?

   - **What happens:** Because `RemindersService` queries events starting in the `(23h, 24h]` window and `@Cron` runs only in memory, the missed 11:00 run is skipped. By the 12:00 run, those events have moved into the `(22h, 23h]` window, so those students never receive their reminders.
   - **How a job queue helps:** A persistent job queue (such as BullMQ with Redis, or tracking jobs/`reminderSentAt` in the database) stores scheduled and pending jobs outside process memory. If the server is down at 11:00, the job stays queued and runs automatically once the server comes back up, and it can also retry failed deliveries and prevent duplicates.
