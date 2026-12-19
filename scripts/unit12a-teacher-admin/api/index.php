<?php
declare(strict_types=1);

/*
 * Unit 12A — Defying Gravity
 * Student submission API and teacher read API.
 *
 * Storage is a small, lock-protected JSON file because this class has at most
 * four students. No database or long-running application server is needed.
 */

ini_set('display_errors', '0');
error_reporting(E_ALL);

const DATA_FILE = '/var/lib/unit12a/answers.json';
const MAX_STUDENTS = 4;
const MAX_BODY_BYTES = 24576;
const MAX_TEXT_LENGTH = 200;
const MAX_NAME_LENGTH = 50;
const MAX_NOTES_LENGTH = 1000;
const ALLOWED_ORIGINS = ['https://gnatho.github.io'];
const API_VERSION = 1;

/*
 * Canonical answer keys. `accepted` is used for scoring; `expected` is the
 * clean label shown to the teacher.
 */
const SECTION_SPECS = [
    'mc' => [
        'label' => 'Multiple Choice',
        'group' => 'Reading Comprehension',
        'part' => 'Part A',
        'type' => 'choice',
        'items' => [
            ['id' => '1', 'accepted' => ['d'], 'expected' => 'd'],
            ['id' => '2', 'accepted' => ['c'], 'expected' => 'c'],
            ['id' => '3', 'accepted' => ['c'], 'expected' => 'c'],
            ['id' => '4', 'accepted' => ['b'], 'expected' => 'b'],
            ['id' => '5', 'accepted' => ['a'], 'expected' => 'a'],
        ],
    ],
    'scan' => [
        'label' => 'Scanning Chart',
        'group' => 'Reading Comprehension',
        'part' => 'Part B',
        'type' => 'word',
        'items' => [
            ['id' => '1', 'accepted' => ['floating'], 'expected' => 'floating'],
            ['id' => '2', 'accepted' => ['weightlessness'], 'expected' => 'weightlessness'],
            ['id' => '3', 'accepted' => ['route', 'path'], 'expected' => 'route / path'],
            ['id' => '4', 'accepted' => ['monitor'], 'expected' => 'monitor'],
            ['id' => '5', 'accepted' => ['overheat', 'overheating'], 'expected' => 'overheat / overheating'],
            ['id' => '6', 'accepted' => ['jetpack'], 'expected' => 'jetpack'],
        ],
    ],
    'pvDef' => [
        'label' => 'Phrasal Verb Definitions',
        'group' => 'Reading Skill',
        'part' => 'Part A',
        'type' => 'phrase',
        'items' => [
            ['id' => '1', 'accepted' => ['took off', 'take off'], 'expected' => 'took off'],
            ['id' => '2', 'accepted' => ['found out', 'find out'], 'expected' => 'found out'],
            ['id' => '3', 'accepted' => ['carried out', 'carry out'], 'expected' => 'carried out'],
            ['id' => '4', 'accepted' => ['deal with'], 'expected' => 'deal with'],
            ['id' => '5', 'accepted' => ['go over'], 'expected' => 'go over'],
            ['id' => '6', 'accepted' => ['pass out'], 'expected' => 'pass out'],
            ['id' => '7', 'accepted' => ['grew up', 'grow up'], 'expected' => 'grew up'],
        ],
    ],
    'pvComp' => [
        'label' => 'Phrasal Verb Completion',
        'group' => 'Reading Skill',
        'part' => 'Part B',
        'type' => 'choice',
        'items' => [
            ['id' => '1', 'accepted' => ['in'], 'expected' => 'in'],
            ['id' => '2', 'accepted' => ['with'], 'expected' => 'with'],
            ['id' => '3', 'accepted' => ['off'], 'expected' => 'off'],
            ['id' => '4', 'accepted' => ['on'], 'expected' => 'on'],
            ['id' => '5', 'accepted' => ['up'], 'expected' => 'up'],
            ['id' => '6', 'accepted' => ['up'], 'expected' => 'up'],
        ],
    ],
    'vocabA' => [
        'label' => 'Vocabulary Completion',
        'group' => 'Vocabulary Practice',
        'part' => 'Part A',
        'type' => 'word',
        'items' => [
            ['id' => '1', 'accepted' => ['venture'], 'expected' => 'venture'],
            ['id' => '2', 'accepted' => ['demanding'], 'expected' => 'demanding'],
            ['id' => '3', 'accepted' => ['internal'], 'expected' => 'internal'],
            ['id' => '4', 'accepted' => ['familiarize'], 'expected' => 'familiarize'],
            ['id' => '5', 'accepted' => ['accumulated'], 'expected' => 'accumulated'],
        ],
    ],
    'vocabB' => [
        'label' => 'Vocabulary Definitions',
        'group' => 'Vocabulary Practice',
        'part' => 'Part B',
        'type' => 'word',
        'items' => [
            ['id' => '1', 'accepted' => ['impressive'], 'expected' => 'impressive'],
            ['id' => '2', 'accepted' => ['pioneer'], 'expected' => 'pioneer'],
            ['id' => '3', 'accepted' => ['detached'], 'expected' => 'detached'],
            ['id' => '4', 'accepted' => ['concerns'], 'expected' => 'concerns'],
            ['id' => '5', 'accepted' => ['consciousness'], 'expected' => 'Consciousness'],
        ],
    ],
    'vocabC' => [
        'label' => 'Word Parts (-ize)',
        'group' => 'Vocabulary Practice',
        'part' => 'Part C',
        'type' => 'word',
        'items' => [
            ['id' => '1', 'accepted' => ['socialize', 'socialise'], 'expected' => 'socialize'],
            ['id' => '2', 'accepted' => ['hospitalized', 'hospitalised'], 'expected' => 'hospitalized'],
            ['id' => '3', 'accepted' => ['modernize', 'modernise'], 'expected' => 'modernize'],
            ['id' => '4', 'accepted' => ['popularize', 'popularise'], 'expected' => 'popularize'],
        ],
    ],
];

function sendSecurityHeaders(): void
{
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store, max-age=0');
    header('Referrer-Policy: no-referrer');
}

function sendJson(int $status, array $payload): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

function sendEmpty(int $status): void
{
    http_response_code($status);
    header('Content-Length: 0');
}

function utcNow(): string
{
    return gmdate('Y-m-d\TH:i:s\Z');
}

function allowedOrigin(string $origin): bool
{
    return in_array($origin, ALLOWED_ORIGINS, true);
}

function applyStudentCors(): bool
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && !allowedOrigin($origin)) return false;
    if ($origin !== '') {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
        header('Access-Control-Allow-Methods: POST, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Accept');
        header('Access-Control-Max-Age: 600');
    }
    return true;
}

function isAdminRequest(): bool
{
    $user = $_SERVER['REMOTE_USER'] ?? $_SERVER['PHP_AUTH_USER'] ?? '';
    return $user === 'teacher';
}

function validStudentId(string $id): bool
{
    return preg_match('/^[A-Za-z0-9_-]{16,64}$/', $id) === 1;
}

function utf8Length(string $value): int
{
    $count = preg_match_all('/./us', $value, $matches);
    return $count === false ? strlen($value) : $count;
}

function limitUtf8(string $value, int $limit): string
{
    if (preg_match_all('/./us', $value, $matches) === false) return '';
    if (count($matches[0]) <= $limit) return $value;
    return implode('', array_slice($matches[0], 0, $limit));
}

function unicodeTrim(string $value): string
{
    $trimmed = preg_replace('/^[\s\p{Z}]+|[\s\p{Z}]+$/u', '', $value);
    return $trimmed === null ? trim($value) : $trimmed;
}

function cleanSingleLine(mixed $value, int $limit): string
{
    if (!is_string($value)) return '';
    $clean = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value);
    if ($clean === null) return '';
    $clean = preg_replace('/[\s\p{Z}]+/u', ' ', $clean);
    if ($clean === null) return '';
    return limitUtf8(unicodeTrim($clean), $limit);
}

function cleanNotes(mixed $value): string
{
    if (!is_string($value)) return '';
    $clean = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', $value);
    if ($clean === null) return '';
    return limitUtf8(trim($clean), MAX_NOTES_LENGTH);
}

function normalizeForScore(string $value, string $type): string
{
    $trimmed = unicodeTrim($value);
    if ($type === 'phrase') {
        $collapsed = preg_replace('/[\s\p{Z}]+/u', ' ', $trimmed);
        return strtolower($collapsed === null ? $trimmed : $collapsed);
    }
    return strtolower($trimmed);
}

function cleanResponses(array $input, array $checked): array
{
    $raw = isset($input['responses']) && is_array($input['responses']) ? $input['responses'] : [];
    $clean = [];

    foreach (SECTION_SPECS as $key => $spec) {
        if (!isset($checked[$key])) continue;
        $rawSection = isset($raw[$key]) && is_array($raw[$key]) ? $raw[$key] : [];
        $section = [];
        foreach ($spec['items'] as $item) {
            $id = $item['id'];
            $value = $rawSection[$id] ?? '';
            if (!is_string($value)) $value = '';
            $section[$id] = cleanSingleLine($value, MAX_TEXT_LENGTH);
        }
        $clean[$key] = $section;
    }

    $chips = [];
    if (isset($raw['ctChips']) && is_array($raw['ctChips'])) {
        foreach (array_slice($raw['ctChips'], 0, 20) as $chip) {
            $cleanChip = cleanSingleLine($chip, 100);
            if ($cleanChip !== '' && !in_array($cleanChip, $chips, true)) $chips[] = $cleanChip;
        }
    }
    $clean['ctChips'] = $chips;
    $clean['ctNotes'] = cleanNotes($raw['ctNotes'] ?? '');

    return $clean;
}

function evaluateRecord(array $record): array
{
    $checked = isset($record['checked']) && is_array($record['checked']) ? $record['checked'] : [];
    $responses = isset($record['responses']) && is_array($record['responses']) ? $record['responses'] : [];
    $sections = [];
    $totalCorrect = 0;
    $checkedItems = 0;
    $checkedSections = 0;

    foreach (SECTION_SPECS as $key => $spec) {
        $isChecked = isset($checked[$key]) && $checked[$key] === true;
        $score = 0;
        $items = [];
        $total = count($spec['items']);
        if ($isChecked) {
            $checkedSections++;
            $checkedItems += $total;
            foreach ($spec['items'] as $item) {
                $raw = $responses[$key][$item['id']] ?? '';
                $response = is_string($raw) ? $raw : '';
                $normalized = normalizeForScore($response, $spec['type']);
                $isCorrect = $normalized !== '' && in_array($normalized, $item['accepted'], true);
                if ($isCorrect) $score++;
                $items[] = [
                    'id' => $item['id'],
                    'response' => $response,
                    'correct' => $isCorrect,
                    'expected' => $item['expected'],
                ];
            }
            $totalCorrect += $score;
        }
        $sections[] = [
            'key' => $key,
            'label' => $spec['label'],
            'group' => $spec['group'],
            'part' => $spec['part'],
            'total' => $total,
            'checked' => $isChecked,
            'score' => $score,
            'items' => $items,
        ];
    }

    $totalItems = 0;
    foreach (SECTION_SPECS as $spec) $totalItems += count($spec['items']);

    $chips = $responses['ctChips'] ?? [];
    if (!is_array($chips)) $chips = [];

    return [
        'totalCorrect' => $totalCorrect,
        'totalItems' => $totalItems,
        'checkedItems' => $checkedItems,
        'checkedSections' => $checkedSections,
        'percentage' => $totalItems > 0 ? (int) round(($totalCorrect / $totalItems) * 100) : 0,
        'sections' => $sections,
        'reflection' => [
            'chips' => array_values($chips),
            'notes' => is_string($responses['ctNotes'] ?? null) ? $responses['ctNotes'] : '',
        ],
    ];
}

function emptyStore(): array
{
    return ['version' => API_VERSION, 'students' => [], 'tombstones' => []];
}

function readStore(): array
{
    if (!file_exists(DATA_FILE)) return emptyStore();
    $raw = file_get_contents(DATA_FILE);
    if ($raw === false || trim($raw) === '') return emptyStore();
    $data = json_decode($raw, true);
    if (!is_array($data) || !isset($data['students']) || !is_array($data['students'])) {
        throw new RuntimeException('store_unreadable');
    }
    $tombstones = isset($data['tombstones']) && is_array($data['tombstones']) ? $data['tombstones'] : [];
    return ['version' => API_VERSION, 'students' => array_values($data['students']), 'tombstones' => $tombstones];
}

function writeStore(array $store): void
{
    $json = json_encode($store, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if ($json === false) throw new RuntimeException('store_encode_failed');
    $dir = dirname(DATA_FILE);
    if (!is_dir($dir) && !mkdir($dir, 0770, true) && !is_dir($dir)) {
        throw new RuntimeException('store_dir_failed');
    }
    $tmp = DATA_FILE . '.tmp.' . getmypid() . '.' . bin2hex(random_bytes(4));
    if (file_put_contents($tmp, $json, LOCK_EX) === false) {
        throw new RuntimeException('store_write_failed');
    }
    @chmod($tmp, 0660);
    if (!rename($tmp, DATA_FILE)) {
        @unlink($tmp);
        throw new RuntimeException('store_rename_failed');
    }
    @chmod(DATA_FILE, 0660);
}

function openStoreLock(int $mode)
{
    $lockPath = DATA_FILE . '.lock';
    $dir = dirname(DATA_FILE);
    if (!is_dir($dir) && !mkdir($dir, 0770, true) && !is_dir($dir)) {
        throw new RuntimeException('store_dir_failed');
    }
    $handle = fopen($lockPath, 'c+');
    if ($handle === false || !flock($handle, $mode)) {
        if (is_resource($handle)) fclose($handle);
        throw new RuntimeException('store_lock_failed');
    }
    return $handle;
}

function closeStoreLock($handle): void
{
    if (is_resource($handle)) {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
}

function handleSubmit(): void
{
    if (!applyStudentCors()) {
        sendJson(403, ['error' => 'origin_not_allowed']);
        return;
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST, OPTIONS');
        sendJson(405, ['error' => 'method_not_allowed']);
        return;
    }

    $declaredLength = isset($_SERVER['CONTENT_LENGTH']) ? (int) $_SERVER['CONTENT_LENGTH'] : 0;
    if ($declaredLength > MAX_BODY_BYTES) {
        sendJson(413, ['error' => 'body_too_large']);
        return;
    }
    $rawBody = file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1);
    if ($rawBody === false || strlen($rawBody) > MAX_BODY_BYTES) {
        sendJson(413, ['error' => 'body_too_large']);
        return;
    }
    try {
        $input = json_decode($rawBody, true, 16, JSON_THROW_ON_ERROR);
    } catch (Throwable $err) {
        sendJson(400, ['error' => 'invalid_json']);
        return;
    }
    if (!is_array($input)) {
        sendJson(400, ['error' => 'invalid_body']);
        return;
    }

    $studentId = is_string($input['studentId'] ?? null) ? $input['studentId'] : '';
    if (!validStudentId($studentId)) {
        sendJson(422, ['error' => 'invalid_student_id']);
        return;
    }
    $clientSeq = $input['clientSeq'] ?? 0;
    if (!is_int($clientSeq) || $clientSeq < 0 || $clientSeq > 2147483647) {
        sendJson(422, ['error' => 'invalid_client_seq']);
        return;
    }
    $rawName = is_string($input['name'] ?? null) ? $input['name'] : '';
    $name = cleanSingleLine($rawName, MAX_NAME_LENGTH + 1);
    if ($name === '') {
        sendJson(422, ['error' => 'name_required']);
        return;
    }
    if (utf8Length($name) > MAX_NAME_LENGTH) {
        sendJson(422, ['error' => 'invalid_name']);
        return;
    }

    $checked = [];
    $rawChecked = isset($input['checked']) && is_array($input['checked']) ? $input['checked'] : [];
    foreach (array_keys(SECTION_SPECS) as $key) {
        if (($rawChecked[$key] ?? false) === true) $checked[$key] = true;
    }
    if (count($checked) === 0) {
        sendJson(422, ['error' => 'no_checked_answers']);
        return;
    }

    $responses = cleanResponses($input, $checked);
    $status = 200;
    $payload = ['error' => 'server_error'];
    $lock = null;
    try {
        $lock = openStoreLock(LOCK_EX);
        $store = readStore();
        $index = null;
        foreach ($store['students'] as $i => $record) {
            if (is_array($record) && ($record['id'] ?? '') === $studentId) {
                $index = $i;
                break;
            }
        }
        $existing = $index !== null ? $store['students'][$index] : null;
        $existingSeq = is_array($existing) && is_int($existing['clientSeq'] ?? null) ? $existing['clientSeq'] : 0;
        $tombstoneSeq = isset($store['tombstones'][$studentId]) ? (int) $store['tombstones'][$studentId] : -1;
        if ($clientSeq <= $tombstoneSeq || ($index !== null && $clientSeq < $existingSeq)) {
            // A clear (or a newer write from another tab) already superseded this request.
            $status = 409;
            $payload = ['error' => 'stale_operation'];
        } elseif ($index === null && count($store['students']) >= MAX_STUDENTS) {
            $status = 409;
            $payload = ['error' => 'class_full', 'maxStudents' => MAX_STUDENTS];
        } else {
            $now = utcNow();
            $record = [
                'id' => $studentId,
                'name' => $name,
                'checked' => $checked,
                'responses' => $responses,
                'clientSeq' => $clientSeq,
                'createdAt' => is_array($existing) && is_string($existing['createdAt'] ?? null) ? $existing['createdAt'] : $now,
                'updatedAt' => $now,
                'revision' => is_array($existing) && is_int($existing['revision'] ?? null) ? $existing['revision'] + 1 : 1,
            ];
            if ($index === null) $store['students'][] = $record;
            else $store['students'][$index] = $record;
            unset($store['tombstones'][$studentId]);
            writeStore($store);
            $evaluation = evaluateRecord($record);
            $status = $index === null ? 201 : 200;
            $payload = [
                'ok' => true,
                'studentId' => $studentId,
                'clientSeq' => $clientSeq,
                'updatedAt' => $now,
                'revision' => $record['revision'],
                'totalCorrect' => $evaluation['totalCorrect'],
                'totalItems' => $evaluation['totalItems'],
                'checkedItems' => $evaluation['checkedItems'],
            ];
        }
    } catch (Throwable $err) {
        error_log('unit12a submit: ' . $err->getMessage());
        $status = 500;
        $payload = ['error' => 'server_error'];
    } finally {
        closeStoreLock($lock);
    }
    sendJson($status, $payload);
}

function handleStudentDelete(string $studentId): void
{
    if (!applyStudentCors()) {
        sendJson(403, ['error' => 'origin_not_allowed']);
        return;
    }
    if (!validStudentId($studentId)) {
        sendJson(422, ['error' => 'invalid_student_id']);
        return;
    }
    $clientSeq = 0;
    $rawBody = file_get_contents('php://input', false, null, 0, 1024);
    if ($rawBody !== false && trim($rawBody) !== '') {
        try {
            $input = json_decode($rawBody, true, 8, JSON_THROW_ON_ERROR);
        } catch (Throwable $err) {
            sendJson(400, ['error' => 'invalid_json']);
            return;
        }
        $clientSeq = is_array($input) ? ($input['clientSeq'] ?? 0) : -1;
        if (!is_int($clientSeq) || $clientSeq < 0 || $clientSeq > 2147483647) {
            sendJson(422, ['error' => 'invalid_client_seq']);
            return;
        }
    }
    $status = 204;
    $payload = null;
    $lock = null;
    try {
        $lock = openStoreLock(LOCK_EX);
        $store = readStore();
        $existingSeq = -1;
        $remaining = [];
        foreach ($store['students'] as $record) {
            if (is_array($record) && ($record['id'] ?? '') === $studentId) {
                $existingSeq = is_int($record['clientSeq'] ?? null) ? $record['clientSeq'] : 0;
            } else {
                $remaining[] = $record;
            }
        }
        $tombstoneSeq = isset($store['tombstones'][$studentId]) ? (int) $store['tombstones'][$studentId] : -1;
        if ($clientSeq < $existingSeq || $clientSeq < $tombstoneSeq) {
            $status = 409;
            $payload = ['error' => 'stale_operation'];
        } else {
            $store['students'] = $remaining;
            $store['tombstones'][$studentId] = max($clientSeq, $existingSeq, $tombstoneSeq);
            writeStore($store);
        }
    } catch (Throwable $err) {
        error_log('unit12a student delete: ' . $err->getMessage());
        $status = 500;
        $payload = ['error' => 'server_error'];
    } finally {
        closeStoreLock($lock);
    }
    if ($status === 204) sendEmpty(204);
    else sendJson($status, $payload);
}

function handleAdminList(): void
{
    if (!isAdminRequest()) {
        sendJson(401, ['error' => 'unauthorized']);
        return;
    }
    $lock = null;
    try {
        $lock = openStoreLock(LOCK_SH);
        $store = readStore();
        $students = [];
        foreach ($store['students'] as $record) {
            if (!is_array($record) || !is_string($record['id'] ?? null)) continue;
            $evaluation = evaluateRecord($record);
            $students[] = [
                'id' => $record['id'],
                'name' => is_string($record['name'] ?? null) ? $record['name'] : 'Unnamed student',
                'createdAt' => is_string($record['createdAt'] ?? null) ? $record['createdAt'] : null,
                'updatedAt' => is_string($record['updatedAt'] ?? null) ? $record['updatedAt'] : null,
                'revision' => is_int($record['revision'] ?? null) ? $record['revision'] : 0,
                'totalCorrect' => $evaluation['totalCorrect'],
                'totalItems' => $evaluation['totalItems'],
                'checkedItems' => $evaluation['checkedItems'],
                'checkedSections' => $evaluation['checkedSections'],
                'percentage' => $evaluation['percentage'],
                'sections' => $evaluation['sections'],
                'reflection' => $evaluation['reflection'],
            ];
        }
        usort($students, static function (array $a, array $b): int {
            return strcmp((string) ($a['createdAt'] ?? ''), (string) ($b['createdAt'] ?? ''));
        });
    } catch (Throwable $err) {
        error_log('unit12a admin list: ' . $err->getMessage());
        sendJson(500, ['error' => 'server_error']);
        return;
    } finally {
        closeStoreLock($lock);
    }

    $payload = [
        'students' => $students,
        'count' => count($students),
        'maxStudents' => MAX_STUDENTS,
        'totalItems' => 38,
    ];
    $jsonCore = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($jsonCore === false) {
        sendJson(500, ['error' => 'server_error']);
        return;
    }
    $etag = '"' . hash('sha256', $jsonCore) . '"';
    header('ETag: ' . $etag);
    $ifNoneMatch = trim((string) ($_SERVER['HTTP_IF_NONE_MATCH'] ?? ''));
    if ($ifNoneMatch === $etag) {
        sendEmpty(304);
        return;
    }
    $payload['serverTime'] = utcNow();
    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        sendJson(500, ['error' => 'server_error']);
        return;
    }
    http_response_code(200);
    header('Content-Type: application/json; charset=utf-8');
    echo $json;
}

function handleAdminDelete(string $studentId): void
{
    if (!isAdminRequest()) {
        sendJson(401, ['error' => 'unauthorized']);
        return;
    }
    if (!validStudentId($studentId)) {
        sendJson(422, ['error' => 'invalid_student_id']);
        return;
    }
    $status = 200;
    $payload = ['ok' => true, 'removed' => false];
    $lock = null;
    try {
        $lock = openStoreLock(LOCK_EX);
        $store = readStore();
        $removed = false;
        $removedSeq = -1;
        $remaining = [];
        foreach ($store['students'] as $record) {
            if (is_array($record) && ($record['id'] ?? '') === $studentId) {
                $removed = true;
                $removedSeq = is_int($record['clientSeq'] ?? null) ? $record['clientSeq'] : 0;
            } else {
                $remaining[] = $record;
            }
        }
        if ($removed) {
            $store['students'] = $remaining;
            $tombstoneSeq = isset($store['tombstones'][$studentId]) ? (int) $store['tombstones'][$studentId] : -1;
            $store['tombstones'][$studentId] = max($removedSeq, $tombstoneSeq);
            writeStore($store);
        }
        $payload = ['ok' => true, 'removed' => $removed, 'serverTime' => utcNow()];
    } catch (Throwable $err) {
        error_log('unit12a admin delete: ' . $err->getMessage());
        $status = 500;
        $payload = ['error' => 'server_error'];
    } finally {
        closeStoreLock($lock);
    }
    sendJson($status, $payload);
}

sendSecurityHeaders();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
if (!is_string($path)) $path = '/';
$path = rtrim($path, '/');
if ($path === '') $path = '/';

try {
    if ($path === '/api/health' && $method === 'GET') {
        sendJson(200, ['ok' => true, 'service' => 'unit12a-answers', 'version' => API_VERSION, 'time' => utcNow()]);
        return;
    }

    if ($path === '/api/submissions') {
        if ($method === 'OPTIONS') {
            if (applyStudentCors()) sendEmpty(204);
            else sendJson(403, ['error' => 'origin_not_allowed']);
        } else {
            handleSubmit();
        }
        return;
    }

    if (preg_match('#^/api/submissions/([A-Za-z0-9_-]+)$#', $path, $matches) === 1) {
        if ($method === 'OPTIONS') {
            if (applyStudentCors()) sendEmpty(204);
            else sendJson(403, ['error' => 'origin_not_allowed']);
        } elseif ($method === 'DELETE') {
            handleStudentDelete($matches[1]);
        } else {
            header('Allow: DELETE, OPTIONS');
            sendJson(405, ['error' => 'method_not_allowed']);
        }
        return;
    }

    if ($path === '/api/admin/submissions' && $method === 'GET') {
        handleAdminList();
        return;
    }

    if (preg_match('#^/api/admin/submissions/([A-Za-z0-9_-]+)$#', $path, $matches) === 1 && $method === 'DELETE') {
        handleAdminDelete($matches[1]);
        return;
    }

    sendJson(404, ['error' => 'not_found']);
} catch (Throwable $err) {
    error_log('unit12a api: ' . $err->getMessage());
    sendJson(500, ['error' => 'server_error']);
}
