# Unit 12A — locked answers and live teacher dashboard

This folder holds the server side of the Unit 12A update. The student page is
`reading_explorer/level-3/unit-12a/index.html`.

## What the student page does

- Saves the student’s name, drafts, checked state and checked answers in
  `localStorage` under `readingExplorer.unit12a.v1`.
- Locks each of the seven graded parts as soon as its **Check Answers** button
  is used. A reload or a closed/reopened tab restores the answers, feedback,
  scores and locks.
- Sends a snapshot to the teacher after every check. Later edits to the name
  or to the unscored Critical Thinking reflection are also sent.
- Provides no per-part reset or unlock. The only way to remove answers in the
  student UI is the discreet **Clear All Answers** button in the top panel.
  It keeps the student’s name, clears local state, and removes that student’s
  record from the teacher dashboard.
- Shows a local-save/submission status in the bottom bar. If a submission
  cannot be sent, it stays saved on the device and retries automatically.
- Uses a `storage` listener so another open tab for the same student adopts
  the latest saved state instead of overwriting it with stale answers.
- Carries an increasing `clientSeq` on every submission and clear. The server
  records the highest sequence per student (and a tombstone after a clear), so
  an older in-flight POST cannot recreate answers after **Clear All Answers**.
  A clear sends its DELETE immediately, in parallel with any older POST.

The unscored Critical Thinking reflection remains editable after checking; it
is included in the teacher view and is cleared by **Clear All Answers**.

## Live teacher view

Open <http://103.131.189.39/admin>. It redirects to the HTTPS address
`https://103.131.189.39.sslip.io/admin/`, where browser HTTP Basic Auth
protects the dashboard. The teacher username is `teacher`; the password is
provided separately and is not stored in this repository.

- The dashboard refreshes every 2 seconds while visible.
- It shows each student's name, server-calculated total, each checked
  section's score, each actual response, the correct answer where needed, and
  the reflection.
- **Remove from view** frees one of the four slots without touching the
  answers stored on the student's device. The student can use **Clear All
  Answers** on their device, or their next change/check can submit again now
  that a slot is free.
- A fifth new student receives a "Class is full (4 students)" message after
  checking; the answers stay saved locally and retry until a slot is freed.

The `sslip.io` hostname resolves to the server IP and lets Let's Encrypt issue
a trusted certificate. This is required because GitHub Pages is HTTPS and
browsers block calls from an HTTPS page to a plain-HTTP API.

## API

Base URL: `https://103.131.189.39.sslip.io/api`

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | public | Liveness check |
| `POST` | `/submissions` | GitHub Pages origin only | Create/update one student's submitted snapshot |
| `DELETE` | `/submissions/{studentId}` | that student's random ID | Clear that student's teacher copy |
| `GET` | `/admin/submissions` | teacher Basic Auth | Live list with server-scored sections |
| `DELETE` | `/admin/submissions/{studentId}` | teacher Basic Auth | Free a student slot |

- Answers and scores in the admin response are evaluated by the server from
  the stored responses; client-supplied scores are ignored.
- Unicode whitespace is normalized the same way in the browser and server, so
  accepted answers such as `took off` containing a non-breaking space score
  consistently in both places.
- New student IDs are limited to four records. Updates to an existing ID still
  work when all four slots are occupied.
- Stale sequence writes and clears receive `409 stale_operation`; a newer write
  after a clear is accepted. The dashboard uses ETags, so unchanged two-second
  polls return `304 Not Modified`.
- The student ID is a random 128-bit value kept in `localStorage`; it acts as
  that student's update/delete capability. The admin endpoints require
  teacher credentials.
- Origin checks allow `https://gnatho.github.io` only. Requests with other
  browser origins are rejected. The PHP admin handler also checks nginx's
  authenticated `REMOTE_USER`.

## Server layout

| Local source | Server path |
| --- | --- |
| `api/index.php` | `/var/www/unit12a/api/index.php` |
| `admin/index.html`, `admin/admin.css`, `admin/admin.js` | `/var/www/unit12a/admin/` |
| `nginx/unit12a-http.conf` | `/etc/nginx/snippets/unit12a-http.conf`, included at the end of the existing HTTP `server` block in `/etc/nginx/sites-available/default` |
| `nginx/unit12a-acme.conf` | `/etc/nginx/conf.d/unit12a-acme.conf` |
| `nginx/unit12a-https.conf` | `/etc/nginx/conf.d/unit12a-https.conf` |

- Answers live in `/var/lib/unit12a/answers.json`, owned by `www-data`, with a
  separate `flock` lock file and atomic rename writes. No database is needed.
- The nginx Basic Auth file is `/etc/nginx/.unit12a_htpasswd`.
- The certificate is managed by Certbot (webroot `/var/www/certbot`) and
  `/etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh` reloads nginx after
  renewal. The installation also keeps `/root/backups/20261219-unit12a/`.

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
- The existing `/upload`, `/files`, and upload PHP routes on the server were
  left in place.
- `sslip.io` is a third-party wildcard DNS service. If the server IP changes,
  update the hostname in `index.html`, the nginx files, and the certificate
  request; or switch to your own domain pointing at the server.
