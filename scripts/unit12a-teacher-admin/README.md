# Multi-unit submissions backend and teacher dashboard

This folder is the server side of Reading Explorer Level 3 Unit 12A and the
shared backend for new static HTML lessons. The folder name is kept for
continuity with the original deployment; the service now supports many units
and class sessions.

The student page for Unit 12A remains
`reading_explorer/level-3/unit-12a/index.html` and still uses the original
`/api/submissions` routes. Its behaviour is unchanged: per-section locks,
localStorage persistence, Clear All Answers, live submission status, retry,
`clientSeq` clear protection and the four-student default scope.

The complete request/response contract and unit-config reference is in
[`API_CONTRACT.md`](API_CONTRACT.md). A complete reference lesson is
[`units/example-unit.json`](units/example-unit.json); the migrated Unit 12A
definition is [`units/re-l3-u12a.json`](units/re-l3-u12a.json).

## What the backend now does

- Keeps the legacy flat routes as aliases for
  `unitId = "re-l3-u12a"` and `sessionId = "default"`.
- Stores rows under the logical unique key `(unit_id, session_id, student_id)`.
  Different units and different class sessions never share a cap, a sequence
  counter, a tombstone or a dashboard list.
- Loads and validates every `units/*.json` on each request. Adding or editing a
  unit file is picked up without PHP, nginx or service restarts. An invalid
  file is skipped and logged while valid units keep working.
- Computes every score, per-item correct flag and mistake display on the server
  from the current unit config. Client-supplied scores are ignored.
- Supports `choice`, `inline_pill`, `multi_choice`, `text`, `order`,
  `open_chips` and `open_text`, including multiple open keys and per-item
  `maxLength` / punctuation settings.
- Defaults a unit to 60 students, with optional `maxStudents` and
  `sessionMaxStudents` overrides. Unit 12A explicitly stays at 4 for its
  `default` session. Existing students can still update while a session is
  full; only new rows are rejected with `409 class_full`.
- Keeps the durable JSON store: `/var/lib/unit12a/answers.json`, scoped
  tombstones, `flock` lock file and atomic rename writes. Store version 2 adds
  `unit_id`, `session_id` and `student_id` while keeping the legacy `id` key.
- Uses a 32 KB request-body limit so paragraph builders can send full
  `open_text` answers (default 2500 characters) safely.
- Returns structured errors including `class_full` with `maxStudents`, and
  `stale_operation` with `currentSeq` so a client can resynchronize.

## Adding a new lesson/exercise unit

1. Copy [`units/example-unit.json`](units/example-unit.json) to
   `units/<your-unit-id>.json`. Set `unitId` to the filename without `.json`;
   both must match `^[a-z0-9_-]{1,64}$`. Edit `title`, `maxStudents`,
   `sessionMaxStudents`, `sessionLabels` and `exercises`.
2. Validate before uploading:

   ```sh
   php tools/validate-units.php
   ```

   A non-zero exit status names every invalid file. Typical mistakes are a
   filename/`unitId` mismatch, a supplied `totalItems` that does not equal the
   graded item count, or an answer value of the wrong shape for its type.
3. Install the file on the VPS under `/var/www/unit12a/units/` with an atomic
   move (write a temp file in that directory, then `mv` it into place).
   No source code or nginx change is needed. The API loads it on the next
   request; `GET /api/units` lists it immediately.
4. Build or generate the HTML page using the payload example in
   `API_CONTRACT.md` §3/§7. Store the student's ID and `clientSeq` per unit +
   session in the page's own localStorage namespace.
5. Open the teacher dashboard and select the unit/session. The dashboard reads
   all labels, questions, options, sections and open-response blocks from the
   unit JSON.

`php tools/validate-units.php` is recommended in deploy scripts before
replacing a live unit file. Merely uploading a new file cannot break other
units: validation errors are isolated per file and counted by `/api/health`.

## Live teacher dashboard

Open <https://103.131.189.39.sslip.io/admin/> (the old
<http://103.131.189.39/admin> URL redirects there). HTTP Basic Auth protects
the static dashboard and the teacher API. The teacher username is `teacher`;
the password is supplied separately and is not in this repository.

The dashboard:

- Has Unit and Class session selectors, populated from `GET /api/units`.
  `All sessions` uses `?session=*`; an individual session uses its own cap.
- Polls the selected unit/session every 2 seconds while visible, sends
  `If-None-Match`, handles `304`, and shows live/reconnecting status.
- Renders any configured graded sections, prompts, option text, per-item
  correct/wrong state and expected answers. No exercise labels or questions
  are hard-coded in the dashboard.
- Renders a Common mistakes summary (wrong count, most-chosen wrong response,
  correct answer) across the displayed students.
- Renders every configured `open_chips` and `open_text` key, marked not scored.
- Escapes every student-supplied/string value before using it in HTML. The
  automated dashboard test injects hostile names, responses, chips, notes,
  labels and prompts and verifies that no nodes are injected.
- Removes a row through the authenticated
  `DELETE /api/admin/units/{unitId}/submissions/{studentId}?session=...`
  endpoint. This frees a slot and leaves the student's device data alone; a
  later student change/check can submit again once the slot is free.
- Keeps the original Unit 12A legacy `/api/admin/submissions` shape working
  for existing consumers, including the `reflection` alias.

## API summary

All paths are under `/api`; see `API_CONTRACT.md` for exact bodies, statuses
and examples.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | public | Version, configured-unit count, config-error count |
| `POST` | `/submissions` | allowed origin | Legacy Unit 12A / default create or update |
| `DELETE` | `/submissions/{studentId}` | student capability | Legacy Unit 12A / default clear with `clientSeq` |
| `POST` | `/units/{unitId}/submissions` | allowed origin | Unit-scoped create/update; optional body `sessionId` |
| `DELETE` | `/units/{unitId}/submissions/{studentId}?session=` | student capability | Unit/session-scoped clear |
| `GET` | `/units` | teacher Basic Auth | Configured units, counts and session caps |
| `GET` | `/units/{unitId}/submissions?session=` | teacher Basic Auth | Live list/teacher view; `*` = all sessions |
| `GET` | `/units/{unitId}/export.csv?session=` | teacher Basic Auth | Scoped CSV export |
| `DELETE` | `/admin/units/{unitId}/submissions/{studentId}?session=` | teacher Basic Auth | Dashboard remove/free slot |
| `GET` | `/admin/submissions` | teacher Basic Auth | Legacy Unit 12A default list |
| `DELETE` | `/admin/submissions/{studentId}` | teacher Basic Auth | Legacy Unit 12A default remove |
| `GET` | `/admin/export.csv` | teacher Basic Auth | Legacy Unit 12A default CSV |

Origin checks allow only `https://gnatho.github.io` for student browser
writes; no localhost origin was enabled in the original code. Teacher routes
are protected by nginx Basic Auth and each PHP read handler also checks the
authenticated teacher username (`REMOTE_USER`). Nginx applies Basic Auth to
`/api/units...` reads while allowing the student `POST`, `DELETE` and `OPTIONS`
verbs on those paths.

## Server layout

| Local source | Server path |
| --- | --- |
| `api/index.php`, `api/bootstrap.php` | `/var/www/unit12a/api/` |
| `admin/index.html`, `admin/admin.css`, `admin/admin.js` | `/var/www/unit12a/admin/` |
| `units/*.json` | `/var/www/unit12a/units/` |
| `tools/migrate-store.php`, `tools/validate-units.php` | `/var/www/unit12a/tools/` |
| `tests/` | `/var/www/unit12a/tests/` |
| `nginx/unit12a-https.conf` | `/etc/nginx/conf.d/unit12a-https.conf` |
| `nginx/unit12a-http.conf` | `/etc/nginx/snippets/unit12a-http.conf` |
| `nginx/unit12a-acme.conf` | `/etc/nginx/conf.d/unit12a-acme.conf` |

- Answers: `/var/lib/unit12a/answers.json`, owned by `www-data:www-data` mode
  `0660`, with `/var/lib/unit12a/answers.json.lock` for `flock`.
- Teacher Basic Auth file: `/etc/nginx/.unit12a_htpasswd`.
- Certificate: Let's Encrypt for `103.131.189.39.sslip.io`, Certbot webroot
  `/var/www/certbot`; `/etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh`
  reloads nginx after renewal.
- Original Unit 12A backup area: `/root/backups/20261219-unit12a/`.

nginx's `/upload`, `/files` and upload PHP handlers are untouched. Unit config
files and tools are not served as static content; the site only exposes
`/admin/` (auth-protected), `/api/...`, and the existing upload routes.

## Database backup and migration

The original v1 store was a legacy flat Unit 12A file. Before switching code,
copy the production database and the old web files to a root-only backup
directory. Then use `tools/migrate-store.php`:

```sh
php tools/migrate-store.php \
  --data=/var/lib/unit12a/answers.json \
  --backup=/root/backups/unit12a/answers.before-multiunit.json
```

The tool:

- acquires the existing store `flock`;
- copies the exact v1 bytes to the backup path (refusing to overwrite an
  existing file) and verifies the backup SHA-256 before writing anything;
- checks every row, adds `unit_id: "re-l3-u12a"`,
  `session_id: "default"` and `student_id`, and turns the v1 tombstone map into
  scoped entries;
- writes a version 2 store atomically, then verifies version and row count;
- is a no-op when run again on a v2 store.

All existing row fields — answers, checked flags, `clientSeq`, revision,
timestamps and the legacy `id` — are preserved. The v2 reader also accepts a
v1 file and normalizes it in memory, so a request arriving during the switch
cannot lose the old data. Use a copy plus `--data=/tmp/...` before running on
production. Restore the backed-up file if a migration ever needs to be
abandoned.

## Automated tests

From this folder:

```sh
php tests/run.php
```

This starts PHP's built-in server on a random localhost port against temporary
data/config paths. It covers health/config validation, legacy alias partial
scores/update/stale clear/revive, Unit 12A answer variants, two-unit isolation,
session isolation and caps above four, every exercise type, UK/US variants,
maxLength boundaries, structured errors, payload limit, CORS, ETag, CSV,
drop-in config reload, invalid-config isolation and a v1→v2 migration with
backup verification. It never touches the production store.

The dashboard safety/render test needs Chrome/Chromium or jsdom:

```sh
node tests/dashboard.test.mjs
```

It serves the real admin files with mocked API fixtures containing hostile
HTML in names, labels, prompts, responses, chips and notes. It verifies the
generic sections/open responses/common-mistakes panel render and no hostile
nodes are injected. `CHROME_PATH` overrides browser discovery. To use an
existing jsdom install instead, set `JSDOM_ENTRY` to its `lib/api.js`; if
neither is available the script reports `SKIP`.

## Clean deployment/restart checklist

1. Keep the current `/var/www/unit12a`, nginx config and database in a
   timestamped root-only backup.
2. Validate the local unit folder: `php tools/validate-units.php`.
3. Copy the staged tree to `/var/www/unit12a.next`, then swap it into
   `/var/www/unit12a` (keeping the prior tree as a rollback copy).
4. Install `nginx/unit12a-https.conf`, run `nginx -t`, then
   `systemctl reload nginx`. If nginx rejects the new `limit_except` block,
   do not reload; restore the prior template and investigate before swapping
   application code.
5. Restart/reload PHP-FPM cleanly (`php-fpm8.2 -t` then
   `systemctl restart php8.2-fpm`), run `tools/migrate-store.php` with its
   backup, and verify `/api/health`, `/api/units` and the legacy teacher list.
6. Keep existing `/upload`, `/files` and certificate renewal untouched; verify
   they still answer.

## Updating the teacher password

Run on the server as root, replacing the sample password:

```sh
HT=$(printf '%s' 'NEW-PASSWORD' | openssl passwd -apr1 -stdin)
printf 'teacher:%s\n' "$HT" > /etc/nginx/.unit12a_htpasswd
chown root:www-data /etc/nginx/.unit12a_htpasswd
chmod 640 /etc/nginx/.unit12a_htpasswd
nginx -t && systemctl reload nginx
```

## Notes

- The IP-based admin URL redirects to HTTPS intentionally; signing in over
  plain HTTP would expose the teacher password.
- `sslip.io` is third-party wildcard DNS. If the VPS IP changes, update the
  hostname in the Unit 12A game, nginx and the certificate request, or switch
  to a domain you control.
- The submission API is inherently callable by non-browser clients; someone
  could consume free slots. The teacher can free them with Remove from view.
  No extra rate limiting was added beyond origin checks, body limits,
  per-scope caps, strict validation and atomic/locked writes.
- Unrelated modified files under `books/sm5-p35/` from earlier work are not
  part of this backend and should be left alone.
