### 1. Prisma's `contains` vs. Hand-Written SQL Injection

- **Why Prisma stops it:** Prisma uses **parameterized queries** (prepared statements) under the hood and automatically escapes SQL wildcard characters (`%` and `_`) inside `contains`. The user input is never concatenated into the SQL command string itself, so the database engine treats the input strictly as a literal data value rather than executable SQL syntax.
- **What the database receives:**
  - **Hand-written (vulnerable):** String interpolation sends a single combined command where injected syntax alters the query's logic:
    ```sql
    SELECT * FROM "User" WHERE email LIKE '%' OR 1=1 -- %'
    ```
  - **Prisma (`contains`):** The database receives the SQL structure and the data payload separately (e.g., via PostgreSQL `$1` parameters):
    - **Query:** `SELECT * FROM "User" WHERE email LIKE $1`
    - **Parameter (`$1`):** `'%\' OR 1=1 --%'` (the quote is treated as part of the literal search string, matching nothing).

---

### 2. NestJS `ValidationPipe` with `whitelist: true`

- **Why it did not stop the `role` field:** `whitelist: true` only strips properties that do not have any `class-validator` decorators on the DTO class. If `role` was defined on the DTO with a decorator (e.g., `@IsOptional()` or `@IsString()`), `whitelist: true` considered it a valid, allowed property. Additionally, `whitelist: true` silently strips unknown properties without throwing an error—if `role` was not on the DTO, it was stripped, unless the controller was reading directly from `@Body()` without applying the pipe's transformed output, or the DTO lacked decorators altogether (without decorators, `class-validator` skips validation unless `forbidUnknownValues` is active).
- **What change made it stop it:**
  1. **Remove `role` from the input DTO** (e.g., `CreateUserDto` / `UpdateUserDto`) so it is no longer an expected property.
  2. Add **`forbidNonWhitelisted: true`** alongside `whitelist: true` in `ValidationPipe` (`new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })`), which actively rejects requests containing unlisted properties with a `400 Bad Request` instead of silently ignoring them.

---

### 3. `Authorization` Header vs. Cookies and CSRF

- **Why the `Authorization` header protects against CSRF:** Browsers automatically attach cookies to cross-origin requests (such as form submissions or image/fetch requests initiated by a malicious site), allowing an attacker to piggyback on an active session. Browsers **never** automatically attach `Authorization` headers; JavaScript must explicitly read the token and set the header, which is blocked across origins by the Same-Origin Policy (unless explicitly allowed by CORS).
- **What is needed if moved to a cookie:**
  1. **`SameSite` cookie attribute:** Set `SameSite=Lax` or `SameSite=Strict` so the browser refuses to send the cookie on cross-site state-changing requests.
  2. **Anti-CSRF Tokens (Synchronizer Token or Double-Submit Cookie pattern):** Require a cryptographically random CSRF token in a custom request header (e.g., `X-CSRF-Token`) that matches a server-side session value or a readable cookie—something a cross-origin attacker cannot read or forge.
  3. **Strict CORS configuration:** Ensure `Access-Control-Allow-Origin` does not use a wildcard (`*`) and only trusts your exact frontend domain with `Access-Control-Allow-Credentials: true`.

---

### 4. CORS Returning `200 OK` to an Evil Origin

- **What CORS protects:** CORS is enforced by **web browsers**, not the server. It prevents malicious client-side JavaScript running on `evil.com` from **reading** the response data returned by your API, and triggers a preflight (`OPTIONS`) check before sending complex or credentialed state-changing requests (`PUT`, `DELETE`, `Authorization` headers).
- **What CORS does NOT protect:**
  - **Server-side execution of simple requests:** A simple `GET` or `POST` request from `evil.com` still reaches your backend, executes its logic, and returns a `200 OK`—the browser simply blocks the malicious script from inspecting the response body.
  - **Non-browser clients:** Tools like `curl`, Postman, Python scripts, or server-to-server bots completely ignore CORS headers and freely receive and read the `200 OK` response.

---

### 5. Rate Limiting Behind Nginx (`127.0.0.1`)

- **What happens to the rate limit:** Because Nginx acts as a reverse proxy on the same machine, your backend API sees every incoming TCP connection as originating from `127.0.0.1`. Consequently, all users share a **single global rate-limit bucket**—one user hitting the limit blocks the entire application for everyone else.
- **How to fix it:**
  1. **Configure Nginx to forward the real client IP:**
     ```nginx
     proxy_set_header X-Real-IP $remote_addr;
     proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
     ```
  2. **Configure your backend framework to trust the proxy:** Tell your app (e.g., `app.set('trust proxy', 1)` in Express/NestJS) to read the client IP from the `X-Forwarded-For` header instead of the direct socket address (`req.ip`), ensuring rate-limit counters key off each user's actual IP address. (Ensure your firewall blocks direct external access to the backend port so clients cannot spoof `X-Forwarded-For` headers directly.)
