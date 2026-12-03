# CS Production — PHP + MariaDB backend

REST API for the website's production mode (Hostinger). The website itself is a
static React build; this folder only provides JSON endpoints.

- PHP **8.1+** with `pdo_mysql` and `mbstring` (Hostinger default)
- MariaDB 10.4+ / MySQL 8+
- Apache or LiteSpeed with `.htaccess` support (Hostinger default)

## Folder layout

```
backend/
  .htaccess              HTTPS redirect, blocks everything except api/
  config/
    database.php         loads the private config file and opens PDO
    config.example.php   template for the private config file
  lib/                   shared code (errors, JSON, sessions, CSRF, validation, rate limits)
  api/
    auth/       login.php · logout.php · session.php
    contacts/   create.php (public) · list.php · update-status.php
    reviews/    list.php (public) · create.php · update.php · delete.php
    videos/     list.php (public) · create.php · update.php · delete.php
  migrations/            001–005 SQL files, run in order
  scripts/
    create-admin.php     creates or resets an admin account (command line only)
```

## API reference

All responses are JSON:

```json
{ "success": true,  "data": { } }
{ "success": false, "error": { "message": "…", "fields": { "email": "…" } } }
```

| Endpoint | Method | Access | Body / query |
|---|---|---|---|
| `auth/login.php` | POST | public, rate-limited (10 / 15 min) | `{email, password}` → `{authenticated, user, csrfToken}` |
| `auth/session.php` | GET | public | → `{authenticated, user, csrfToken}` |
| `auth/logout.php` | POST | admin + CSRF | → `{loggedOut}` |
| `contacts/create.php` | POST | public, rate-limited (5 / hour) | `{fullName, email, phone, serviceInterest, message, website, elapsedMs}` |
| `contacts/list.php` | GET | admin | `?status=new\|contacted\|closed` → `{items, counts}` |
| `contacts/update-status.php` | POST | admin + CSRF | `{id, status}` |
| `reviews/list.php` | GET | public (published) / admin with `?scope=all` | |
| `reviews/create.php` · `update.php` | POST | admin + CSRF | `{id?, customerName, customerTitle, reviewText, rating, profileImage, isPublished}` |
| `reviews/delete.php` | POST | admin + CSRF | `{id}` |
| `videos/list.php` | GET | public (published) / admin with `?scope=all` | |
| `videos/create.php` · `update.php` | POST | admin + CSRF | `{id?, title, description, youtubeUrl, displayOrder, isPublished}` |
| `videos/delete.php` | POST | admin + CSRF | `{id}` |

### Security model

- **Passwords**: stored only as `password_hash()` (bcrypt by default), checked with
  `password_verify()`, automatically re-hashed when PHP's default algorithm changes.
- **Sessions**: server-side PHP sessions in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie;
  ID regenerated at login; idle timeout (2 h) and absolute timeout (12 h).
  Nothing about the login is stored in `localStorage`.
- **Authorization**: every admin endpoint calls `require_admin()`, which also re-checks
  that the admin account still exists.
- **CSRF**: a per-session token is returned by `login.php`/`session.php`; every
  state-changing admin request must send it in the `X-CSRF-Token` header.
  POSTs from unknown origins are refused.
- **SQL injection**: PDO prepared statements everywhere, real (non-emulated) prepares.
- **Validation**: every field is validated on the server, whatever the browser did.
- **Errors**: details go to the PHP error log; clients only see a generic message.
- **Spam**: honeypot field, minimum fill time, and per-IP rate limits (IPs are stored only as SHA-256 hashes).
- **Credentials**: kept in a private config file outside `public_html`, never in the frontend.

## Hostinger deployment (production)

> Do these steps once you have a Hostinger plan with a domain. They are separate
> from the frontend build; see the main README for the frontend part.

### 1. Create the database

1. hPanel → **Databases → MySQL Databases** (Hostinger's MySQL is MariaDB).
2. Create a database and a user, for example `u123456789_csp` / `u123456789_csp`,
   with a long random password. Note the three values.

### 2. Import the migrations

1. hPanel → **Databases → phpMyAdmin** → open your new database.
2. **Import** each file from `backend/migrations/` **in order**:
   `001_create_admin_users.sql`, `002_…`, `003_…`, `004_…`, `005_create_rate_limits.sql`.
   (Or paste each file into the **SQL** tab and run it.)
3. Check that five tables exist: `admin_users`, `contact_requests`, `reviews`,
   `youtube_videos`, `rate_limits`.

### 3. Upload the backend

Upload the whole `backend/` folder (including the hidden `.htaccess` files) to
`public_html/backend/` with hPanel **File Manager** or FTP. The API is then at
`https://yourdomain.com/backend/api/…`.

### 4. Create the private config file

1. In File Manager, go **one level above** `public_html`
   (for example `/home/u123456789/domains/yourdomain.com/`).
2. Create `csp-config.php` there, with the contents of `config/config.example.php`.
3. Fill in the database name, user and password from step 1.
4. Keep `cookie_secure => true`. Leave `allowed_origins` empty if the website and the
   API are on the same domain (recommended).
5. Optional: set `mail.notify_to` to receive an e-mail for every new enquiry, and
   `mail.from` to an address on your domain.

If your folder layout differs, set the environment variable `CSP_CONFIG_FILE` to the
file's full path, or (less ideal) save it as `backend/config/config.local.php`;
that folder is blocked from the web by `.htaccess`.

### 5. Create the first admin account

**With SSH** (hPanel → Advanced → SSH Access):

```bash
cd ~/domains/yourdomain.com/public_html
php backend/scripts/create-admin.php you@yourdomain.com "Your Name"
# type a password of at least 12 characters at the hidden prompt
```

**Without SSH**: on any computer with PHP, generate a hash
(`php -r "echo password_hash('your-long-password', PASSWORD_DEFAULT), PHP_EOL;"`),
then in phpMyAdmin run:

```sql
INSERT INTO admin_users (name, email, password_hash)
VALUES ('Your Name', 'you@yourdomain.com', '<paste the $2y$… hash here>');
```

Never store the plain password anywhere.

### 6. Enable HTTPS

hPanel → **Security → SSL**: install the free SSL certificate. `.htaccess` already
redirects HTTP to HTTPS, and the session cookie requires HTTPS.

### 7. Smoke test

- `https://yourdomain.com/backend/api/videos/list.php` → `{"success":true,"data":{"items":[]}}`
- `https://yourdomain.com/backend/config/database.php` → **403 Forbidden** (must be blocked)
- `https://yourdomain.com/backend/migrations/001_create_admin_users.sql` → **403 Forbidden**
- Log in at `https://yourdomain.com/#/admin`, add a video and a review, submit the
  contact form and check the enquiry appears in the dashboard.

## Cross-origin frontend (only if needed)

If the website is served from a different origin than the API (for example the
GitHub Pages demo talking to the Hostinger API), set in `csp-config.php`:

```php
'allowed_origins' => ['https://your-frontend-origin.example'],
'cookie_samesite' => 'None',   // required for cross-site cookies; needs HTTPS
```

and build the frontend with `VITE_API_BASE_URL=https://yourdomain.com/backend/api`.
Same-origin hosting is simpler and safer; prefer it.

## Local development (optional)

With Docker you can run MariaDB locally (the migrations are imported automatically):

```bash
docker run -d --name csp-db -e MARIADB_ROOT_PASSWORD=root -e MARIADB_DATABASE=csp \
  -e MARIADB_USER=csp -e MARIADB_PASSWORD=csp -p 3306:3306 \
  -v "$(pwd)/backend/migrations:/docker-entrypoint-initdb.d:ro" mariadb:11.4
```

then create `backend/config/config.local.php` from the example with
`host => '127.0.0.1'`, `cookie_secure => false`, and serve the project with any
PHP-enabled web server.
