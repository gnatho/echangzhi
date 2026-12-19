# Multi-unit submissions & teacher dashboard API

Base URL: `https://103.131.189.39.sslip.io/api`

The API is a config-driven submissions store for static HTML lessons. Unit
definitions live in `units/<unitId>.json`; there is no per-exercise application
code and no database server to restart when a lesson is added. The original
Unit 12A routes remain aliases for `unit_id = "re-l3-u12a"` and
`session_id = "default"`.

## 1. Access, CORS and payload limits

- **Student writes** (`POST` submission, `DELETE` a student's record) are public
  capability-style calls. The student ID is a random 128-bit value and acts as
  the update/delete secret for that row. Browser requests must come from
  `https://gnatho.github.io`; other non-empty `Origin` headers receive
  `403 origin_not_allowed`. Requests with no `Origin` (server-side tools) are
  allowed, as in the original backend.
- **Teacher reads/deletes** are protected by nginx HTTP Basic Auth at
  `/api/units...` GETs and at `/api/admin/...`. The PHP handlers independently
  check that nginx (or a test server) authenticated the username `teacher`.
  A browser request to a protected URL without credentials gets nginx's normal
  `401 Unauthorized` Basic challenge. Dashboard JS handles `401` by asking for
  a reload/re-login.
- JSON request bodies are capped at **32,768 bytes**. Oversized requests return
  `413 body_too_large`. This is large enough for multiple paragraph answers
  within their individual `maxLength` limits.
- Teacher JSON responses have `Cache-Control: no-store` and an `ETag`.
  Send the prior `ETag` in `If-None-Match`; unchanged payloads return `304`.
- Student writes return JSON except successful `DELETE`s, which return `204 No
  Content` with an empty body.

## 2. Unit configuration files

Put one JSON object per file in `units/`, named exactly `<unitId>.json`.
The API discovers `units/*.json` on every request, validates each file, and
uses the valid ones immediately. No PHP or nginx reload is needed to add or
edit a unit. Invalid or half-written files are logged and skipped without
breaking other units; check `configErrors` on `/api/health` or run:

```sh
php tools/validate-units.php
```

For deployment, copy a new file into place with an atomic rename (write to a
temporary name in the same directory, then `mv`), so a request never sees a
partially written JSON file.

### Top-level fields

| Field | Required | Meaning |
| --- | --- | --- |
| `unitId` | yes | Slug `^[a-z0-9_-]{1,64}$`; must equal the JSON filename without `.json` |
| `title` | yes | Non-empty display title (max 200 characters) |
| `description` | no | Optional description for the dashboard (max 2000 characters) |
| `maxStudents` | no | Default per-session capacity; integer 1–10000, default **60**. Unit 12A sets **4** to preserve its original limit. |
| `sessionMaxStudents` | no | Object mapping strict `sessionId` slugs to an integer override for that session in this unit |
| `sessionLabels` | no | Object mapping strict `sessionId` slugs to display labels |
| `totalItems` | no | Must equal the total number of items across graded exercises when supplied; computed automatically when omitted |
| `exercises` | yes | Ordered map of exercise key → definition. Key regex: `^[A-Za-z][A-Za-z0-9_-]{0,63}$`. JSON order is section/display order. |

Each exercise definition has:

| Field | Meaning |
| --- | --- |
| `type` | `choice`, `inline_pill`, `multi_choice`, `text`, `order`, `open_chips` or `open_text` |
| `label` | Display name (defaults to key) |
| `group` | Optional group heading (defaults to `Exercises`) |
| `part` | Optional part label, e.g. `Part A` |
| `prompt` | Optional exercise-level prompt (max 4000 characters) |
| `items` | Required non-empty object for graded types; map of item ID → answer or item object |
| `maxLength` | Graded types: default item response limit, **300** for `choice`/`text`/`order`. `open_text`: **2500** by default. `open_chips`: per-chip limit, default 100. |
| `maxItems` | `open_chips` only; maximum number of unique chips, default 20 |
| `stripPunctuation` | `text` (and alias for `order`): remove Unicode punctuation when scoring; default `false` |
| `ignorePunctuation` | `order`: remove Unicode punctuation when scoring; default `false` |

Graded item IDs match `^[A-Za-z0-9_-]{1,64}$`. A graded item may be shorthand
or an object:

- `choice` / `inline_pill`: shorthand string `"d"` or a string array of
  accepted variants. The object form accepts `answer`, optional additional
  `accepted` variants, `expected` (display label), `prompt`, `options`
  (`{ "a": "option text", ... }`), `maxLength`, `stripPunctuation`.
- `multi_choice`: shorthand `["a","c"]` or `{ "answer": ["a","c"], ... }`.
  `expected` defaults to the comma-joined answer. Options/prompt are optional.
- `text`: shorthand string/list of accepted answers, or an item object with
  `answer` (string or list), optional additional `accepted`, `expected`,
  `prompt`, `maxLength`, `stripPunctuation`.
- `order`: shorthand sentence string or ordered token array, or an item object
  with `answer` in either form, plus `expected`, `prompt`, `maxLength`,
  `ignorePunctuation`.
- `open_chips` / `open_text`: no `items`; these are ungraded and have no
  accepted answers. Only `label`, `group`, `part`, `prompt`, `maxLength` and
  (`open_chips` only) `maxItems` apply.

Formatting flags at exercise level are the default for all its items; an item
object may override `maxLength`, `stripPunctuation` or `ignorePunctuation`.

### Supported graded types and scoring

All grading is server-side from this configuration. Any `totalCorrect`,
`percentage`, `scores`, etc. in a student request are ignored.

1. **`choice` / `inline_pill`** — response is a string. Tidy Unicode
   whitespace, lowercase and compare exactly against accepted key strings
   (case-insensitive, whitespace-collapsed). Empty/missing is incorrect.
2. **`multi_choice`** — response is a string array of selected option tokens.
   Tidy each token, lowercase, deduplicate and sort; correct only when the
   resulting set exactly equals the configured set (no missing or extra
   selections). A single string is accepted as a one-token selection for
   convenience. Duplicate selections in the request do not matter.
3. **`text`** — response is a string. Normalize by Unicode trim, lowercase and
   collapse internal whitespace, then compare with each accepted answer. If
   effective `stripPunctuation` is true, Unicode punctuation (`\p{P}`) is
   removed and whitespace is collapsed again before comparison. Default
   `maxLength` is **300**; per-item overrides are allowed. A response longer
   than the limit returns `422 invalid_payload` (`reason:
   "response_too_long"`) rather than being silently truncated.
4. **`order`** — response may be a sentence string or an ordered string array.
   Arrays are joined with single spaces for scoring; trim, lowercase and
   collapse all internal whitespace. With `ignorePunctuation` true, Unicode
   punctuation is removed before comparison. The configured answer may also be
   a sentence or ordered array and is normalized the same way. Array order is
   significant.
5. **`open_chips`** — response is a direct string array stored at
   `responses.<exerciseKey>` (not nested under an item ID). Trim/collapse each
   chip, drop empties and exact duplicates, enforce `maxLength` per chip and
   `maxItems`. Never scored.
6. **`open_text`** — response is a direct string stored at
   `responses.<exerciseKey>`. Line breaks are preserved (CRLF/CR normalize to
   LF), surrounding whitespace is trimmed, other disallowed control characters
   are removed, and length is counted in Unicode code points against
   `maxLength` (default **2500**). Never scored.

`choice`, `text` and `order` default to 300 characters per item; Unit 12A
explicitly keeps its old reflection cap (`ctNotes.maxLength = 1000`).

### Complete example

See [`units/example-unit.json`](units/example-unit.json). It demonstrates:

- `choice` (`choicePractice`) and its alias `inline_pill` (`inlinePractice`)
- `multi_choice` (`multiSelect`)
- `text` (`gapFill`) with UK/US variants (`colour`/`color`,
  `socialise`/`socialize`), a multi-word variant and punctuation stripping
- `order` (`sentenceOrder`) with both a sentence and token-array answer
- two separate `open_chips` keys (`brainstorm`, `keywords`) and two separate
  `open_text` keys (`reflection`, `justification`)
- a 30-student default plus `morning` (20) and `evening` (40) session caps

Unit 12A is in [`units/re-l3-u12a.json`](units/re-l3-u12a.json), with its exact
original exercise keys (`mc`, `scan`, `pvDef`, `pvComp`, `vocabA`, `vocabB`,
`vocabC`, `ctChips`, `ctNotes`), labels, part names, question prompts/options
and accepted variants.

## 3. Student submission API

### Routes

| Method | Path | Scope / access |
| --- | --- | --- |
| `POST` | `/api/submissions` | Legacy alias → `re-l3-u12a` / `default` |
| `DELETE` | `/api/submissions/{studentId}` | Legacy alias → `re-l3-u12a` / `default` |
| `POST` | `/api/units/{unitId}/submissions` | Unit-scoped create/update; session from body |
| `DELETE` | `/api/units/{unitId}/submissions/{studentId}?session={sessionId}` | Unit-scoped remove; `session` defaults to `default` |
| `OPTIONS` | any of the above | CORS preflight, `204` for allowed origin |

Legacy aliases always address the legacy scope; they ignore any `sessionId`
field and do not read the `session` query parameter. `unitId` and `sessionId`
must each match `^[a-z0-9_-]{1,64}$`. `studentId` must match
`^[A-Za-z0-9_-]{16,64}$`.

### POST body

```json
{
  "studentId": "b1f7c4d9e2a64c0f9d1e7a3b5c6d8e9f",
  "clientSeq": 12,
  "name": "Amina Khan",
  "sessionId": "morning",
  "checked": {
    "choicePractice": true,
    "inlinePractice": true,
    "multiSelect": true,
    "gapFill": true,
    "sentenceOrder": true
  },
  "responses": {
    "choicePractice": { "1": "b", "2": "went" },
    "inlinePractice": { "1": "in", "2": "on" },
    "multiSelect": { "1": ["a", "c"], "2": ["b", "d"] },
    "gapFill": { "1": "colour", "2": "took off", "3": "socialise" },
    "sentenceOrder": {
      "1": "The quick brown fox jumps over the lazy dog.",
      "2": ["Today", "we", "review", "the", "present", "perfect."]
    },
    "brainstorm": ["global warming", "rising seas"],
    "keywords": ["climate", "evidence"],
    "reflection": "A paragraph explaining what I learned.",
    "justification": "One reason for my answer."
  }
}
```

- `sessionId` is optional and defaults to `default`; it is only read on the
  unit-scoped POST.
- `clientSeq` is an optional non-negative integer (missing means `0`) and must
  increase on every write/clear for that `(unit, session, student)` scope.
- `name` is required after cleanup and is limited to 50 characters.
- `checked` must mark at least one configured **graded** exercise key `true`.
  Unknown keys are ignored.
- For each checked graded section, `responses.<key>` is a map of item ID →
  response. Missing items or a missing section object are treated as
  unanswered/incorrect; they do not reject the request. Responses for
  unchecked graded sections are not stored. Unknown items/keys are ignored.
- Open exercise keys are stored at the top level of `responses`, even though
  they are not listed in `checked`.
- Invalid shapes/types, overly long values, too many chips, a malformed JSON
  body, or a missing `checked` section produce the structured errors below.

### POST success

`201 Created` for a new row, `200 OK` for an update:

```json
{
  "ok": true,
  "unitId": "example-unit",
  "sessionId": "morning",
  "studentId": "b1f7c4d9e2a64c0f9d1e7a3b5c6d8e9f",
  "clientSeq": 12,
  "updatedAt": "2026-12-19T15:30:00Z",
  "revision": 3,
  "totalCorrect": 11,
  "totalItems": 11,
  "checkedItems": 11
}
```

### DELETE

Send an optional JSON body `{ "clientSeq": 13 }` to either delete route. With
the unit-scoped route, `session` is read from the query string, else from an
optional body `sessionId`, else `default`.

- Success, including deleting a row that does not exist: `204 No Content`.
- A deletion leaves/writes a sequence tombstone for the scope, so an older
  in-flight POST cannot resurrect the row.
- A stale delete returns `409` with `currentSeq`; it changes nothing.

## 4. Errors, sequences and capacity

All JSON errors have this shape (extra fields are included where noted):

```json
{ "ok": false, "error": "invalid_payload", "message": "The submission payload is invalid.", "reason": "response_too_long", "section": "gapFill", "item": "3", "maxLength": 300 }
```

| HTTP | `error` | When / extra fields |
| --- | --- | --- |
| 400 | `invalid_payload` | Malformed JSON, non-object body, empty body. `reason`: `invalid_json`, `not_an_object`, `empty_body`, etc. |
| 401 | `unauthorized` | Teacher handler reached without an authenticated teacher |
| 403 | `origin_not_allowed` | Student write from a non-allowlisted browser origin |
| 404 | `unknown_unit` | Well-formed slug has no valid unit JSON |
| 404 | `not_found` | No such route |
| 405 | `method_not_allowed` | Route exists for another method |
| 409 | `class_full` | New student would exceed the effective cap. Includes integer `maxStudents`, plus `unitId`, `sessionId` |
| 409 | `stale_operation` | Older sequence for this scope. Includes integer `currentSeq` |
| 413 | `body_too_large` | Body exceeds 32,768 bytes |
| 422 | `invalid_name` | Cleaned name has more than 50 characters |
| 422 | `name_required` | Missing/blank name |
| 422 | `invalid_student_id` | Student ID fails `^[A-Za-z0-9_-]{16,64}$` |
| 422 | `invalid_client_seq` | Sequence is not an integer 0–2147483647 |
| 422 | `invalid_unit_id` | Path `unitId` fails the strict slug regex |
| 422 | `invalid_session_id` | `sessionId` fails the strict slug regex (teacher reads also allow `*`) |
| 422 | `invalid_payload` | Wrong response shape/type, over `maxLength`, too many chips, missing checked sections, etc. Includes `reason`, and `section` / `item` / `maxLength` when applicable |
| 422 | `no_checked_answers` | `checked` marks no configured graded exercise |
| 500 | `server_error` | Unexpected server/store/config I/O failure; details are logged, not returned |

Behavior carried over from Unit 12A:

- `clientSeq` is tracked **per `(unit_id, session_id, student_id)`**. A newer
  write or clear in one unit/session never affects another scope.
- An update to an existing student is allowed while the session is full. Only
  adding a new student is blocked by `class_full`.
- Effective capacity is `sessionMaxStudents[sessionId]` when present, else
  `maxStudents` (default 60 if the unit file omits it). Unit 12A remains 4.
- On `409 stale_operation`, read `currentSeq` and resynchronize your local
  counter before retrying: set the local sequence to at least `currentSeq`,
  then increment it for the next new write/clear. Do not endlessly retry the
  same stale `clientSeq`. The current value is `max(existing record seq,
  tombstone seq)`.
- POST semantics: an incoming sequence is stale when it is `<=` a tombstone
  for the scope or `<` the existing row's sequence. DELETE semantics: stale
  when it is `<` either value. Therefore a newer POST after a clear revives
  the row; an equal-sequence retried DELETE is idempotent.
- A teacher **Remove from view** deletes the server row, writes a tombstone at
  the removed row's sequence, and leaves the student's local device state
  alone. A later student change with a larger sequence can submit again once
  a slot is free.

## 5. Teacher API

### Routes

| Method | Path | Access / meaning |
| --- | --- | --- |
| `GET` | `/api/units` | Basic Auth. Valid configured units with counts and session caps |
| `GET` | `/api/units/{unitId}/submissions` | Basic Auth. Teacher list. `?session=<slug>` or `?session=*`; omitted = `default` |
| `GET` | `/api/units/{unitId}/export.csv` | Basic Auth. CSV. `?session=<slug>` or `?session=*`; omitted = `default` |
| `GET` | `/api/admin/submissions` | Legacy alias for Unit 12A / `default`; same payload as the unit list |
| `DELETE` | `/api/admin/units/{unitId}/submissions/{studentId}?session=<slug>` | Basic Auth. Remove a row/free a slot; omitted session = `default` |
| `DELETE` | `/api/admin/submissions/{studentId}` | Legacy alias for Unit 12A / `default` |
| `GET` | `/api/admin/export.csv` | Legacy Unit 12A / default CSV alias |
| `GET` | `/api/health` | Public liveness/version/unit-config summary |

The new dashboard uses `GET /api/units`,
`GET /api/units/{unitId}/submissions?session=...`,
`DELETE /api/admin/units/{unitId}/submissions/{studentId}?session=...`.
Teacher deletes rewrite the scoped tombstone; they never touch the student's
`localStorage`.

### `GET /api/units`

```json
{
  "ok": true,
  "count": 2,
  "configErrors": 0,
  "units": [
    {
      "unitId": "re-l3-u12a",
      "title": "Reading Explorer Level 3 · Unit 12A · Defying Gravity",
      "description": "…",
      "totalItems": 38,
      "maxStudents": 4,
      "exerciseTypes": ["choice", "open_chips", "open_text", "text"],
      "count": 1,
      "sessions": [
        { "sessionId": "default", "label": "Default class", "maxStudents": 4, "count": 1 }
      ]
    }
  ],
  "serverTime": "2026-12-19T15:30:00Z"
}
```

`sessions` always includes `default`, every configured session, and every
session observed in rows. A session keeps a separate count and cap even when
the same student ID appears in another session.

### `GET /api/units/{unitId}/submissions`

The list is filtered by unit and session; `session=*` returns all sessions for
the unit. Omitted means `default` (matching the legacy default scope). The
payload is:

```json
{
  "ok": true,
  "unitId": "re-l3-u12a",
  "unit": { "unitId": "re-l3-u12a", "title": "…", "description": "…", "totalItems": 38, "maxStudents": 4 },
  "sessionId": "default",
  "count": 1,
  "maxStudents": 4,
  "totalItems": 38,
  "sessions": [ /* same session summaries as above */ ],
  "students": [
    {
      "id": "b1f7c4d9e2a64c0f9d1e7a3b5c6d8e9f",
      "studentId": "b1f7c4d9e2a64c0f9d1e7a3b5c6d8e9f",
      "unitId": "re-l3-u12a",
      "sessionId": "default",
      "name": "Student Example",
      "clientSeq": 5,
      "createdAt": "2026-12-19T15:01:44Z",
      "updatedAt": "2026-12-19T15:01:44Z",
      "revision": 1,
      "totalCorrect": 0,
      "totalItems": 38,
      "checkedItems": 5,
      "checkedSections": 1,
      "percentage": 0,
      "sections": [
        {
          "key": "vocabA",
          "label": "Vocabulary Completion",
          "group": "Vocabulary Practice",
          "part": "Part A",
          "type": "text",
          "total": 5,
          "checked": true,
          "score": 0,
          "items": [
            {
              "id": "1",
              "type": "text",
              "response": "internal",
              "correct": false,
              "expected": "venture",
              "expectedTokens": [],
              "prompt": "",
              "options": []
            }
          ]
        }
      ],
      "openResponses": [
        {
          "key": "ctChips",
          "type": "open_chips",
          "graded": false,
          "label": "Critical Thinking",
          "group": "Critical Thinking",
          "part": "",
          "prompt": "…",
          "value": [],
          "maxLength": 100,
          "maxItems": 20
        }
      ],
      "reflection": { "chips": [], "notes": "" }
    }
  ],
  "serverTime": "2026-12-19T15:30:00Z"
}
```

- `sections` contains every configured graded section in JSON order. Unchecked
  sections have `checked:false`, `score:0`, and `items:[]`. Checked sections
  contain one item per configured item; missing answers are blank/empty and
  marked incorrect.
- Item `response` is a string for choice/inline/text; a string array for
  multi_choice and for order when the client sent tokens; an order string
  stays a string. Numeric-looking item IDs are always strings (`"1"`).
- `prompt`, `options`, `expected`/`expectedTokens` are supplied by the unit
  config so the dashboard can render any unit without hard-coded labels.
  `expectedTokens` (where present) are the option keys to use with `options`
  for choice/multi display.
- `openResponses` contains every configured `open_chips` / `open_text` key with
  its server-stored value and config metadata; the dashboard shows all of them
  marked not scored. Multiple open chip and open text keys are supported.
- `reflection` is retained only for compatibility with the original Unit 12A
  dashboard shape (`chips` from `ctChips`, `notes` from `ctNotes`; empty
  defaults when those keys do not exist).
- Scores, correct flags, mistake data and percentages are computed on every
  read from the current unit JSON; changing an answer key updates evaluation
  for stored responses without rewriting rows.

### CSV

`GET /api/units/{unitId}/export.csv?session=...` returns
`text/csv; charset=utf-8` with a UTF-8 BOM and one row per student. The fixed
leading columns are:

`unitId,sessionId,studentId,name,totalCorrect,totalItems,checkedItems,checkedSections,percentage,revision,createdAt,updatedAt`

Then, in unit config order:

- each graded item: `<exerciseKey>.<itemId>.response`,
  `<exerciseKey>.<itemId>.correct` (`1`/`0`, blank if unchecked),
  `<exerciseKey>.<itemId>.expected`;
- each `open_chips` key: `<exerciseKey>.chips` (` | `-joined);
- each `open_text` key: `<exerciseKey>.text`.

Cells that begin with `=`, `+`, `-`, `@`, tab or CR are prefixed with an
apostrophe to prevent spreadsheet formula injection.

## 6. Stored JSON layout and migration

The production file remains `/var/lib/unit12a/answers.json` (flock + atomic
rename, permissions `www-data:www-data 0660`). Version 2 has this logical
layout:

```json
{
  "version": 2,
  "students": [
    {
      "id": "b1f7c4d9e2a64c0f9d1e7a3b5c6d8e9f",
      "student_id": "b1f7c4d9e2a64c0f9d1e7a3b5c6d8e9f",
      "unit_id": "re-l3-u12a",
      "session_id": "default",
      "name": "Student Example",
      "checked": { "vocabA": true },
      "responses": { "vocabA": { "1": "internal" }, "ctChips": [], "ctNotes": "" },
      "clientSeq": 5,
      "createdAt": "2026-12-19T15:01:44Z",
      "updatedAt": "2026-12-19T15:01:44Z",
      "revision": 1
    }
  ],
  "tombstones": [
    { "unit_id": "re-l3-u12a", "session_id": "default", "student_id": "abc…", "clientSeq": 6 }
  ]
}
```

The uniqueness identity is `(unit_id, session_id, student_id)`; the legacy
`id` key is kept equal to `student_id` for compatibility. The first write by
the v2 backend also normalizes a v1 file in memory; the explicit migration
tool is still the supported, backup-first operation:

```sh
php tools/migrate-store.php \
  --data=/var/lib/unit12a/answers.json \
  --backup=/root/backups/unit12a/answers.before-multiunit.json
```

- It takes the store flock, refuses to overwrite an existing backup, writes
  the exact original bytes, checks the backup's SHA-256, then atomically writes
  v2.
- v1 rows gain `unit_id:"re-l3-u12a"`, `session_id:"default"`,
  `student_id`; all original fields, answers, scores' inputs, `clientSeq`,
  revisions and timestamps are kept. Legacy tombstones become scoped entries.
- Running it on a v2 file is a no-op. A missing backup target or a failed
  verification aborts before changing the store.

## 7. Minimal integration flow for a new static HTML lesson

1. Create `units/my-lesson.json` with `"unitId":"my-lesson"` (filename must
   match), choose `type` definitions, and validate with
   `php tools/validate-units.php`.
2. Put it into `/var/www/unit12a/units/my-lesson.json` with an atomic rename,
   then check `GET /api/units` with teacher credentials. No server code changes
   and no restart are needed.
3. In the HTML page, generate and persist a random `studentId` (16–64 URL-safe
   characters) plus a per-unit/per-session monotonic `clientSeq`. Keep separate
   localStorage keys per `unitId` + `sessionId` + `studentId`.
4. On each Check Answers / reflection edit, `POST` the complete snapshot to
   `/api/units/my-lesson/submissions`. For the example payload above, the
   expected success is:

```json
{
  "ok": true,
  "unitId": "example-unit",
  "sessionId": "morning",
  "studentId": "b1f7c4d9e2a64c0f9d1e7a3b5c6d8e9f",
  "clientSeq": 12,
  "revision": 1,
  "totalCorrect": 11,
  "totalItems": 11,
  "checkedItems": 11
}
```

   `updatedAt` is also returned. If the server answers `409
   stale_operation`, adopt `currentSeq`, increment it, and retry once with the
   latest local snapshot. If it answers `409 class_full`, keep the work locally
   and retry later (or after the teacher frees a slot).
5. Clear locally with a new `clientSeq`, remove local answers, and send
   `DELETE /api/units/my-lesson/submissions/{studentId}?session={sessionId}`
   with `{ "clientSeq": <new value> }`. Do not reuse old local answers after
   a clear.
6. Open `/admin/`, choose the unit and session, and monitor the live view.

The original Unit 12A page needs no change: it still posts/deletes through the
flat aliases and its seven section keys still score exactly as before.
