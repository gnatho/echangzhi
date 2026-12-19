<?php
declare(strict_types=1);

/*
 * Multi-unit submissions backend for static HTML lessons.
 *
 * The service is intentionally small: a lock-protected JSON store holds student
 * snapshots, while one JSON file per unit under units/ supplies labels, answer
 * keys, exercise types, limits and session caps. PHP-FPM has no long-running
 * application state, so unit files are discovered and validated on each
 * request; adding or replacing a unit file does not require a restart.
 */

ini_set('display_errors', '0');
error_reporting(E_ALL);

const API_VERSION = 2;
const LEGACY_UNIT_ID = 're-l3-u12a';
const DEFAULT_SESSION_ID = 'default';
const DEFAULT_MAX_STUDENTS = 60;
const MAX_STUDENTS_LIMIT = 10000;
const MAX_BODY_BYTES = 32768;
const MAX_NAME_LENGTH = 50;
const DEFAULT_GRADED_MAX_LENGTH = 300;
const MAX_GRADED_LENGTH_LIMIT = 4000;
const DEFAULT_OPEN_TEXT_MAX_LENGTH = 2500;
const MAX_OPEN_TEXT_LENGTH_LIMIT = 30000;
const DEFAULT_OPEN_CHIP_LENGTH = 100;
const MAX_OPEN_CHIP_LENGTH_LIMIT = 500;
const DEFAULT_OPEN_CHIP_ITEMS = 20;
const MAX_OPEN_CHIP_ITEMS_LIMIT = 200;
const MAX_SELECTED_TOKENS = 200;
const ALLOWED_ORIGINS = ['https://gnatho.github.io'];
const SLUG_PATTERN = '/^[a-z0-9_-]{1,64}$/';
const STUDENT_ID_PATTERN = '/^[A-Za-z0-9_-]{16,64}$/';
const EXERCISE_KEY_PATTERN = '/^[A-Za-z][A-Za-z0-9_-]{0,63}$/';
const ITEM_ID_PATTERN = '/^[A-Za-z0-9_-]{1,64}$/';
const GRADED_TYPES = ['choice', 'inline_pill', 'multi_choice', 'text', 'order'];
const OPEN_TYPES = ['open_chips', 'open_text'];

final class ApiException extends RuntimeException
{
    public function __construct(
        public readonly int $httpStatus,
        public readonly string $errorCode,
        string $message,
        public readonly array $extra = []
    ) {
        parent::__construct($message);
    }
}

function apiVersion(): int
{
    return API_VERSION;
}

function dataFile(): string
{
    $override = getenv('UNIT_API_DATA_FILE');
    return is_string($override) && $override !== '' ? $override : '/var/lib/unit12a/answers.json';
}

function unitsDirectory(): string
{
    $override = getenv('UNIT_API_UNITS_DIR');
    return is_string($override) && $override !== '' ? $override : dirname(__DIR__) . '/units';
}

function adminUsername(): string
{
    $override = getenv('UNIT_API_ADMIN_USER');
    return is_string($override) && $override !== '' ? $override : 'teacher';
}

function utcNow(): string
{
    return gmdate('Y-m-d\TH:i:s\Z');
}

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
    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        http_response_code(500);
        echo '{"ok":false,"error":"server_error","message":"Could not encode response."}';
        return;
    }
    echo $json;
}

function sendEmpty(int $status): void
{
    http_response_code($status);
    header('Content-Length: 0');
}

function errorPayload(string $error, string $message, array $extra = []): array
{
    return array_merge(['ok' => false, 'error' => $error, 'message' => $message], $extra);
}

function sendApiError(int $status, string $error, string $message, array $extra = []): void
{
    sendJson($status, errorPayload($error, $message, $extra));
}

function allowedOrigin(string $origin): bool
{
    return in_array($origin, ALLOWED_ORIGINS, true);
}

function applyStudentCors(): bool
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && !allowedOrigin($origin)) {
        return false;
    }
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
    return is_string($user) && $user === adminUsername();
}

function validSlug(mixed $value): bool
{
    return is_string($value) && preg_match(SLUG_PATTERN, $value) === 1;
}

function validStudentId(mixed $value): bool
{
    return is_string($value) && preg_match(STUDENT_ID_PATTERN, $value) === 1;
}

function utf8Length(string $value): int
{
    $count = preg_match_all('/./us', $value, $matches);
    return $count === false ? strlen($value) : $count;
}

function limitUtf8(string $value, int $limit): string
{
    if ($limit < 0) {
        return '';
    }
    if (preg_match_all('/./us', $value, $matches) === false) {
        return '';
    }
    if (count($matches[0]) <= $limit) {
        return $value;
    }
    return implode('', array_slice($matches[0], 0, $limit));
}

function lowerText(string $value): string
{
    if (function_exists('mb_strtolower')) {
        return mb_strtolower($value, 'UTF-8');
    }
    return strtolower($value);
}

function unicodeTrim(string $value): string
{
    $trimmed = preg_replace('/^[\s\p{Z}]+|[\s\p{Z}]+$/u', '', $value);
    return $trimmed === null ? trim($value) : $trimmed;
}

function tidySingleLine(mixed $value): ?string
{
    if (!is_string($value)) {
        return null;
    }
    $clean = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value);
    if ($clean === null) {
        return null;
    }
    $clean = preg_replace('/[\s\p{Z}]+/u', ' ', $clean);
    if ($clean === null) {
        return null;
    }
    return unicodeTrim($clean);
}

function tidyMultiline(mixed $value): ?string
{
    if (!is_string($value)) {
        return null;
    }
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    $clean = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', $value);
    if ($clean === null) {
        return null;
    }
    return unicodeTrim($clean);
}

function cleanSingleLine(mixed $value, int $limit): string
{
    $clean = tidySingleLine($value);
    if ($clean === null) {
        return '';
    }
    return limitUtf8($clean, $limit);
}

function normalizeForScore(string $value, bool $stripPunctuation = false): string
{
    $trimmed = unicodeTrim($value);
    $collapsed = preg_replace('/[\s\p{Z}]+/u', ' ', $trimmed);
    $normalized = lowerText($collapsed === null ? $trimmed : $collapsed);
    if ($stripPunctuation) {
        $withoutPunctuation = preg_replace('/\p{P}+/u', '', $normalized);
        if ($withoutPunctuation !== null) {
            $normalized = $withoutPunctuation;
        }
        $collapsed = preg_replace('/[\s\p{Z}]+/u', ' ', $normalized);
        if ($collapsed !== null) {
            $normalized = $collapsed;
        }
        $normalized = unicodeTrim($normalized);
    }
    return $normalized;
}

function normalizeToken(string $value): string
{
    return normalizeForScore($value, false);
}

/* -------------------------------------------------------------------------
 * Unit configuration loading and validation
 * ---------------------------------------------------------------------- */

/**
 * @return array{units: array<string,array>, errors: array<string,array<int,string>>}
 */
function loadUnitRegistry(?string $directory = null): array
{
    $directory = $directory ?? unitsDirectory();
    $units = [];
    $errors = [];
    $files = glob(rtrim($directory, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . '*.json');
    if ($files === false) {
        $files = [];
    }
    sort($files, SORT_STRING);

    foreach ($files as $file) {
        $filenameUnitId = pathinfo($file, PATHINFO_FILENAME);
        if (!validSlug($filenameUnitId)) {
            $errors[basename($file)][] = 'filename must match ^[a-z0-9_-]{1,64}$';
            error_log('unit config ' . basename($file) . ': invalid filename');
            continue;
        }
        $raw = file_get_contents($file);
        if ($raw === false) {
            $errors[basename($file)][] = 'file could not be read';
            error_log('unit config ' . basename($file) . ': unreadable');
            continue;
        }
        try {
            $config = json_decode($raw, true, 64, JSON_THROW_ON_ERROR);
        } catch (Throwable $error) {
            $errors[basename($file)][] = 'invalid JSON';
            error_log('unit config ' . basename($file) . ': invalid JSON');
            continue;
        }
        if (!is_array($config)) {
            $errors[basename($file)][] = 'top-level JSON value must be an object';
            error_log('unit config ' . basename($file) . ': top-level value is not an object');
            continue;
        }
        $validation = validateUnitConfig($config, $filenameUnitId);
        if ($validation['unit'] === null) {
            $errors[basename($file)] = $validation['errors'];
            error_log('unit config ' . basename($file) . ': ' . implode('; ', $validation['errors']));
            continue;
        }
        $unitId = $validation['unit']['unitId'];
        if (isset($units[$unitId])) {
            $errors[basename($file)][] = 'duplicate unitId';
            error_log('unit config ' . basename($file) . ': duplicate unitId');
            continue;
        }
        $units[$unitId] = $validation['unit'];
    }

    uasort($units, static function (array $a, array $b): int {
        if ($a['unitId'] === LEGACY_UNIT_ID) {
            return $b['unitId'] === LEGACY_UNIT_ID ? 0 : -1;
        }
        if ($b['unitId'] === LEGACY_UNIT_ID) {
            return 1;
        }
        return strcasecmp($a['title'], $b['title']) ?: strcmp($a['unitId'], $b['unitId']);
    });

    return ['units' => $units, 'errors' => $errors];
}

/**
 * @return array{unit: ?array, errors: array<int,string>}
 */
function validateUnitConfig(array $config, string $filenameUnitId): array
{
    $errors = [];
    $unitId = $config['unitId'] ?? null;
    if (!validSlug($unitId)) {
        $errors[] = 'unitId must match ^[a-z0-9_-]{1,64}$';
    } elseif ($unitId !== $filenameUnitId) {
        $errors[] = 'unitId must match the JSON filename';
    }

    $title = tidySingleLine($config['title'] ?? null);
    if ($title === null || $title === '' || utf8Length($title) > 200) {
        $errors[] = 'title must be a non-empty single-line string of at most 200 characters';
        $title = '';
    }

    $description = '';
    if (array_key_exists('description', $config)) {
        $description = tidyMultiline($config['description']);
        if ($description === null || utf8Length($description) > 2000) {
            $errors[] = 'description must be a string of at most 2000 characters';
            $description = '';
        }
    }

    $maxStudents = $config['maxStudents'] ?? DEFAULT_MAX_STUDENTS;
    if (!is_int($maxStudents) || $maxStudents < 1 || $maxStudents > MAX_STUDENTS_LIMIT) {
        $errors[] = 'maxStudents must be an integer from 1 to ' . MAX_STUDENTS_LIMIT;
        $maxStudents = DEFAULT_MAX_STUDENTS;
    }

    $sessionMaxStudents = [];
    if (array_key_exists('sessionMaxStudents', $config)) {
        if (!is_array($config['sessionMaxStudents'])) {
            $errors[] = 'sessionMaxStudents must be an object mapping sessionId to a student limit';
        } else {
            foreach ($config['sessionMaxStudents'] as $sessionId => $limit) {
                $sessionId = (string) $sessionId;
                if (!validSlug($sessionId)) {
                    $errors[] = 'sessionMaxStudents has an invalid sessionId';
                    continue;
                }
                if (!is_int($limit) || $limit < 1 || $limit > MAX_STUDENTS_LIMIT) {
                    $errors[] = 'sessionMaxStudents.' . $sessionId . ' must be an integer from 1 to ' . MAX_STUDENTS_LIMIT;
                    continue;
                }
                $sessionMaxStudents[$sessionId] = $limit;
            }
        }
    }

    $sessionLabels = [];
    if (array_key_exists('sessionLabels', $config)) {
        if (!is_array($config['sessionLabels'])) {
            $errors[] = 'sessionLabels must be an object mapping sessionId to a label';
        } else {
            foreach ($config['sessionLabels'] as $sessionId => $label) {
                $sessionId = (string) $sessionId;
                if (!validSlug($sessionId)) {
                    $errors[] = 'sessionLabels has an invalid sessionId';
                    continue;
                }
                $cleanLabel = tidySingleLine($label);
                if ($cleanLabel === null || $cleanLabel === '' || utf8Length($cleanLabel) > 100) {
                    $errors[] = 'sessionLabels.' . $sessionId . ' must be a non-empty string of at most 100 characters';
                    continue;
                }
                $sessionLabels[$sessionId] = $cleanLabel;
            }
        }
    }

    $exercises = [];
    if (!isset($config['exercises']) || !is_array($config['exercises']) || count($config['exercises']) === 0) {
        $errors[] = 'exercises must be a non-empty object';
    } else {
        foreach ($config['exercises'] as $key => $definition) {
            $key = (string) $key;
            if (preg_match(EXERCISE_KEY_PATTERN, $key) !== 1) {
                $errors[] = 'exercise key "' . $key . '" must match ' . EXERCISE_KEY_PATTERN;
                continue;
            }
            $exercise = validateExerciseConfig($key, $definition, $errors);
            if ($exercise !== null) {
                $exercises[$key] = $exercise;
            }
        }
    }

    $totalItems = 0;
    foreach ($exercises as $exercise) {
        if ($exercise['graded']) {
            $totalItems += count($exercise['items']);
        }
    }
    if (array_key_exists('totalItems', $config)) {
        if (!is_int($config['totalItems']) || $config['totalItems'] < 0) {
            $errors[] = 'totalItems must be a non-negative integer when supplied';
        } elseif ($config['totalItems'] !== $totalItems) {
            $errors[] = 'totalItems is ' . $config['totalItems'] . ' but the graded exercises contain ' . $totalItems . ' items';
        }
    }

    if ($errors !== []) {
        return ['unit' => null, 'errors' => $errors];
    }

    return [
        'unit' => [
            'unitId' => $unitId,
            'title' => $title,
            'description' => $description,
            'maxStudents' => $maxStudents,
            'sessionMaxStudents' => $sessionMaxStudents,
            'sessionLabels' => $sessionLabels,
            'totalItems' => $totalItems,
            'exercises' => $exercises,
        ],
        'errors' => [],
    ];
}

function validateExerciseConfig(string $key, mixed $raw, array &$errors): ?array
{
    $before = count($errors);
    if (!is_array($raw) || array_is_list($raw)) {
        $errors[] = $key . ': exercise definition must be an object';
        return null;
    }

    $type = $raw['type'] ?? null;
    if (!is_string($type) || !in_array($type, array_merge(GRADED_TYPES, OPEN_TYPES), true)) {
        $errors[] = $key . ': type must be one of ' . implode(', ', array_merge(GRADED_TYPES, OPEN_TYPES));
        return null;
    }
    $graded = in_array($type, GRADED_TYPES, true);

    $label = tidySingleLine($raw['label'] ?? $key);
    if ($label === null || $label === '' || utf8Length($label) > 160) {
        $errors[] = $key . ': label must be a non-empty single-line string of at most 160 characters';
        $label = $key;
    }
    $group = tidySingleLine($raw['group'] ?? 'Exercises');
    if ($group === null || $group === '' || utf8Length($group) > 160) {
        $errors[] = $key . ': group must be a non-empty single-line string of at most 160 characters';
        $group = 'Exercises';
    }
    $part = array_key_exists('part', $raw) ? tidySingleLine($raw['part']) : '';
    if ($part === null || utf8Length($part) > 80) {
        $errors[] = $key . ': part must be a single-line string of at most 80 characters';
        $part = '';
    }
    $prompt = '';
    if (array_key_exists('prompt', $raw)) {
        $prompt = tidyMultiline($raw['prompt']);
        if ($prompt === null || utf8Length($prompt) > 4000) {
            $errors[] = $key . ': prompt must be a string of at most 4000 characters';
            $prompt = '';
        }
    }

    if (!$graded) {
        if ($type === 'open_text') {
            $maxLength = $raw['maxLength'] ?? DEFAULT_OPEN_TEXT_MAX_LENGTH;
            if (!is_int($maxLength) || $maxLength < 1 || $maxLength > MAX_OPEN_TEXT_LENGTH_LIMIT) {
                $errors[] = $key . ': maxLength must be an integer from 1 to ' . MAX_OPEN_TEXT_LENGTH_LIMIT;
                $maxLength = DEFAULT_OPEN_TEXT_MAX_LENGTH;
            }
            $exercise = [
                'key' => $key,
                'type' => $type,
                'graded' => false,
                'label' => $label,
                'group' => $group,
                'part' => $part,
                'prompt' => $prompt,
                'maxLength' => $maxLength,
            ];
        } else {
            $maxLength = $raw['maxLength'] ?? DEFAULT_OPEN_CHIP_LENGTH;
            $maxItems = $raw['maxItems'] ?? DEFAULT_OPEN_CHIP_ITEMS;
            if (!is_int($maxLength) || $maxLength < 1 || $maxLength > MAX_OPEN_CHIP_LENGTH_LIMIT) {
                $errors[] = $key . ': maxLength must be an integer from 1 to ' . MAX_OPEN_CHIP_LENGTH_LIMIT;
                $maxLength = DEFAULT_OPEN_CHIP_LENGTH;
            }
            if (!is_int($maxItems) || $maxItems < 1 || $maxItems > MAX_OPEN_CHIP_ITEMS_LIMIT) {
                $errors[] = $key . ': maxItems must be an integer from 1 to ' . MAX_OPEN_CHIP_ITEMS_LIMIT;
                $maxItems = DEFAULT_OPEN_CHIP_ITEMS;
            }
            $exercise = [
                'key' => $key,
                'type' => $type,
                'graded' => false,
                'label' => $label,
                'group' => $group,
                'part' => $part,
                'prompt' => $prompt,
                'maxLength' => $maxLength,
                'maxItems' => $maxItems,
            ];
        }
        return count($errors) === $before ? $exercise : null;
    }

    $sectionMaxLength = $raw['maxLength'] ?? DEFAULT_GRADED_MAX_LENGTH;
    if (!is_int($sectionMaxLength) || $sectionMaxLength < 1 || $sectionMaxLength > MAX_GRADED_LENGTH_LIMIT) {
        $errors[] = $key . ': maxLength must be an integer from 1 to ' . MAX_GRADED_LENGTH_LIMIT;
        $sectionMaxLength = DEFAULT_GRADED_MAX_LENGTH;
    }
    $sectionFlag = false;
    $flagKey = $type === 'order' ? 'ignorePunctuation' : 'stripPunctuation';
    if (array_key_exists($flagKey, $raw)) {
        if (!is_bool($raw[$flagKey])) {
            $errors[] = $key . ': ' . $flagKey . ' must be a boolean';
        } else {
            $sectionFlag = $raw[$flagKey];
        }
    } elseif (array_key_exists('stripPunctuation', $raw) && $type === 'order') {
        if (!is_bool($raw['stripPunctuation'])) {
            $errors[] = $key . ': stripPunctuation must be a boolean';
        } else {
            $sectionFlag = $raw['stripPunctuation'];
        }
    }

    if (!isset($raw['items']) || !is_array($raw['items']) || count($raw['items']) === 0) {
        $errors[] = $key . ': items must be a non-empty object';
        return null;
    }

    $items = [];
    foreach ($raw['items'] as $itemIdRaw => $itemRaw) {
        $itemId = (string) $itemIdRaw;
        if (preg_match(ITEM_ID_PATTERN, $itemId) !== 1) {
            $errors[] = $key . ': item id "' . $itemId . '" must match ' . ITEM_ID_PATTERN;
            continue;
        }
        $item = validateItemConfig($type, $itemId, $itemRaw, $sectionMaxLength, $sectionFlag, $key, $errors);
        if ($item !== null) {
            $items[$itemId] = $item;
        }
    }
    if ($items === []) {
        $errors[] = $key . ': items contains no valid items';
    }

    if (count($errors) !== $before) {
        return null;
    }
    return [
        'key' => $key,
        'type' => $type,
        'graded' => true,
        'label' => $label,
        'group' => $group,
        'part' => $part,
        'prompt' => $prompt,
        'maxLength' => $sectionMaxLength,
        'stripPunctuation' => $sectionFlag,
        'items' => $items,
    ];
}

function validateItemConfig(
    string $type,
    string $itemId,
    mixed $itemRaw,
    int $sectionMaxLength,
    bool $sectionFlag,
    string $exerciseKey,
    array &$errors
): ?array {
    $before = count($errors);
    $ctx = $exerciseKey . '.' . $itemId;
    $object = is_array($itemRaw) && !array_is_list($itemRaw) ? $itemRaw : [];

    $prompt = '';
    if (array_key_exists('prompt', $object)) {
        $prompt = tidyMultiline($object['prompt']);
        if ($prompt === null || utf8Length($prompt) > 4000) {
            $errors[] = $ctx . ': prompt must be a string of at most 4000 characters';
            $prompt = '';
        }
    }
    $itemMaxLength = $sectionMaxLength;
    if (array_key_exists('maxLength', $object)) {
        if (!is_int($object['maxLength']) || $object['maxLength'] < 1 || $object['maxLength'] > MAX_GRADED_LENGTH_LIMIT) {
            $errors[] = $ctx . ': maxLength must be an integer from 1 to ' . MAX_GRADED_LENGTH_LIMIT;
        } else {
            $itemMaxLength = $object['maxLength'];
        }
    }
    $itemFlag = $sectionFlag;
    $flagKey = $type === 'order' ? 'ignorePunctuation' : 'stripPunctuation';
    if (array_key_exists($flagKey, $object)) {
        if (!is_bool($object[$flagKey])) {
            $errors[] = $ctx . ': ' . $flagKey . ' must be a boolean';
        } else {
            $itemFlag = $object[$flagKey];
        }
    } elseif (array_key_exists('stripPunctuation', $object) && $type === 'order') {
        if (!is_bool($object['stripPunctuation'])) {
            $errors[] = $ctx . ': stripPunctuation must be a boolean';
        } else {
            $itemFlag = $object['stripPunctuation'];
        }
    }

    $options = [];
    if (array_key_exists('options', $object)) {
        if (!is_array($object['options'])) {
            $errors[] = $ctx . ': options must be an object mapping option keys to display text';
        } else {
            foreach ($object['options'] as $optionKeyRaw => $optionTextRaw) {
                $optionKey = tidySingleLine((string) $optionKeyRaw);
                $optionText = tidySingleLine($optionTextRaw);
                if ($optionKey === null || $optionKey === '' || utf8Length($optionKey) > 64) {
                    $errors[] = $ctx . ': each option key must be a non-empty string of at most 64 characters';
                    continue;
                }
                if ($optionText === null || $optionText === '' || utf8Length($optionText) > 500) {
                    $errors[] = $ctx . ': each option text must be a non-empty string of at most 500 characters';
                    continue;
                }
                $optionKey = lowerText($optionKey);
                if (array_key_exists($optionKey, $options)) {
                    $errors[] = $ctx . ': duplicate option key ' . $optionKey;
                    continue;
                }
                $options[$optionKey] = $optionText;
            }
        }
    }

    $isObject = is_array($itemRaw) && !array_is_list($itemRaw);
    $hasAnswer = $isObject
        ? (array_key_exists('answer', $object) || array_key_exists('accepted', $object))
        : true;
    if (!$hasAnswer) {
        $errors[] = $ctx . ': missing answer';
        return null;
    }

    $expected = null;
    if (array_key_exists('expected', $object)) {
        $expectedTidy = tidySingleLine($object['expected']);
        if ($expectedTidy === null || $expectedTidy === '' || utf8Length($expectedTidy) > 1000) {
            $errors[] = $ctx . ': expected must be a non-empty single-line string of at most 1000 characters';
        } else {
            $expected = $expectedTidy;
        }
    }

    $accepted = [];
    $expectedTokens = [];
    if ($type === 'choice' || $type === 'inline_pill' || $type === 'text') {
        $candidates = [];
        if ($isObject) {
            if (array_key_exists('answer', $object)) {
                $value = $object['answer'];
                if (is_string($value)) {
                    $candidates[] = $value;
                } elseif (is_array($value) && array_is_list($value)) {
                    foreach ($value as $candidate) {
                        if (!is_string($candidate)) {
                            $errors[] = $ctx . ': answer list entries must be strings';
                        } else {
                            $candidates[] = $candidate;
                        }
                    }
                } else {
                    $errors[] = $ctx . ': answer must be a string or a list of strings';
                }
            }
            if (array_key_exists('accepted', $object)) {
                $value = $object['accepted'];
                if (is_string($value)) {
                    $candidates[] = $value;
                } elseif (is_array($value) && array_is_list($value)) {
                    foreach ($value as $candidate) {
                        if (!is_string($candidate)) {
                            $errors[] = $ctx . ': accepted list entries must be strings';
                        } else {
                            $candidates[] = $candidate;
                        }
                    }
                } else {
                    $errors[] = $ctx . ': accepted must be a string or a list of strings';
                }
            }
        } else {
            $value = $itemRaw;
            if (is_string($value)) {
                $candidates[] = $value;
            } elseif (is_array($value) && array_is_list($value)) {
                foreach ($value as $candidate) {
                    if (!is_string($candidate)) {
                        $errors[] = $ctx . ': answer variants must be strings';
                    } else {
                        $candidates[] = $candidate;
                    }
                }
            } else {
                $errors[] = $ctx . ': answer must be a string or a list of accepted strings';
            }
        }

        if ($candidates === []) {
            $errors[] = $ctx . ': at least one accepted answer is required';
        }
        $firstDisplay = null;
        foreach ($candidates as $candidate) {
            $tidy = tidySingleLine($candidate);
            if ($tidy === null || $tidy === '') {
                $errors[] = $ctx . ': accepted answers must be non-empty strings';
                continue;
            }
            if (utf8Length($tidy) > $itemMaxLength) {
                $errors[] = $ctx . ': an accepted answer exceeds maxLength ' . $itemMaxLength;
                continue;
            }
            if ($firstDisplay === null) {
                $firstDisplay = $tidy;
            }
            $scoreValue = normalizeForScore($tidy, $type === 'text' ? $itemFlag : false);
            if ($scoreValue !== '' && !in_array($scoreValue, $accepted, true)) {
                $accepted[] = $scoreValue;
            }
        }
        if ($accepted === []) {
            $errors[] = $ctx . ': accepted answers must contain at least one non-empty string';
        }
        if ($expected === null && $firstDisplay !== null) {
            $expected = $firstDisplay;
        }
        if ($expected !== null && $options !== []) {
            $expectedLower = lowerText($expected);
            if (array_key_exists($expectedLower, $options)) {
                $expectedTokens[] = $expectedLower;
            }
        }
    } elseif ($type === 'multi_choice') {
        $value = $isObject ? ($object['answer'] ?? $object['accepted'] ?? null) : $itemRaw;
        if (!is_array($value) || !array_is_list($value) || count($value) === 0) {
            $errors[] = $ctx . ': multi_choice answer must be a non-empty list of option strings';
        } else {
            $cleanTokens = [];
            foreach ($value as $token) {
                $tidy = tidySingleLine($token);
                if ($tidy === null || $tidy === '') {
                    $errors[] = $ctx . ': multi_choice answer entries must be non-empty strings';
                    continue;
                }
                if (utf8Length($tidy) > $itemMaxLength) {
                    $errors[] = $ctx . ': a multi_choice option exceeds maxLength ' . $itemMaxLength;
                    continue;
                }
                $normalized = normalizeToken($tidy);
                if ($normalized !== '' && !in_array($normalized, $accepted, true)) {
                    $accepted[] = $normalized;
                    $cleanTokens[] = $tidy;
                }
            }
            sort($accepted, SORT_STRING);
            if ($accepted === []) {
                $errors[] = $ctx . ': multi_choice requires at least one option string';
            } else {
                $expectedTokens = $accepted;
                if ($expected === null) {
                    $expected = implode(', ', $cleanTokens);
                }
            }
        }
    } else { // order
        $value = $isObject ? ($object['answer'] ?? $object['accepted'] ?? null) : $itemRaw;
        $displayAnswer = null;
        if (is_string($value)) {
            $tidy = tidySingleLine($value);
            if ($tidy === null || $tidy === '') {
                $errors[] = $ctx . ': order answer must be a non-empty sentence or ordered list';
            } elseif (utf8Length($tidy) > $itemMaxLength) {
                $errors[] = $ctx . ': order answer exceeds maxLength ' . $itemMaxLength;
            } else {
                $displayAnswer = $tidy;
            }
        } elseif (is_array($value) && array_is_list($value) && count($value) > 0) {
            $tokens = [];
            foreach ($value as $token) {
                $tidy = tidySingleLine($token);
                if ($tidy === null || $tidy === '') {
                    $errors[] = $ctx . ': order answer tokens must be non-empty strings';
                    continue;
                }
                $tokens[] = $tidy;
            }
            if ($tokens !== []) {
                $joined = implode(' ', $tokens);
                if (utf8Length($joined) > $itemMaxLength) {
                    $errors[] = $ctx . ': order answer exceeds maxLength ' . $itemMaxLength;
                } else {
                    $displayAnswer = $joined;
                }
            }
        } else {
            $errors[] = $ctx . ': order answer must be a non-empty sentence or ordered list of strings';
        }
        if ($displayAnswer !== null) {
            $normalized = normalizeForScore($displayAnswer, $itemFlag);
            if ($normalized === '') {
                $errors[] = $ctx . ': order answer is empty after normalization';
            } else {
                $accepted = [$normalized];
                if ($expected === null) {
                    $expected = $displayAnswer;
                }
            }
        }
    }

    if (count($errors) !== $before || $expected === null || $accepted === []) {
        return null;
    }

    return [
        'id' => $itemId,
        'type' => $type,
        'accepted' => array_values($accepted),
        'expected' => $expected,
        'expectedTokens' => $expectedTokens,
        'prompt' => $prompt,
        'options' => $options,
        'maxLength' => $itemMaxLength,
        'stripPunctuation' => $itemFlag,
    ];
}

function effectiveMaxStudents(array $unit, string $sessionId): int
{
    return $unit['sessionMaxStudents'][$sessionId] ?? $unit['maxStudents'];
}

function unitSessions(array $unit, array $store): array
{
    $ids = [DEFAULT_SESSION_ID];
    foreach (array_keys($unit['sessionMaxStudents']) as $sessionId) {
        $ids[] = (string) $sessionId;
    }
    foreach (array_keys($unit['sessionLabels']) as $sessionId) {
        $ids[] = (string) $sessionId;
    }
    foreach ($store['students'] as $record) {
        if ($record['unit_id'] === $unit['unitId']) {
            $ids[] = $record['session_id'];
        }
    }
    $ids = array_values(array_unique($ids));
    usort($ids, static function (string $a, string $b): int {
        if ($a === DEFAULT_SESSION_ID) {
            return $b === DEFAULT_SESSION_ID ? 0 : -1;
        }
        if ($b === DEFAULT_SESSION_ID) {
            return 1;
        }
        return strcmp($a, $b);
    });
    $sessions = [];
    foreach ($ids as $sessionId) {
        $count = 0;
        foreach ($store['students'] as $record) {
            if ($record['unit_id'] === $unit['unitId'] && $record['session_id'] === $sessionId) {
                $count++;
            }
        }
        $sessions[] = [
            'sessionId' => $sessionId,
            'label' => $unit['sessionLabels'][$sessionId] ?? ($sessionId === DEFAULT_SESSION_ID ? 'Default class' : $sessionId),
            'maxStudents' => effectiveMaxStudents($unit, $sessionId),
            'count' => $count,
        ];
    }
    return $sessions;
}

/* -------------------------------------------------------------------------
 * JSON store: v1 records are read transparently; writes and tools use v2.
 * ---------------------------------------------------------------------- */

function emptyStore(): array
{
    return ['version' => API_VERSION, 'students' => [], 'tombstones' => []];
}

function storeScopeKey(string $unitId, string $sessionId, string $studentId): string
{
    return $unitId . "\x1F" . $sessionId . "\x1F" . $studentId;
}

function normalizeStoreData(array $data): array
{
    if (!isset($data['students']) || !is_array($data['students'])) {
        throw new RuntimeException('store_unreadable');
    }
    $students = [];
    foreach ($data['students'] as $raw) {
        if (!is_array($raw)) {
            continue;
        }
        $studentId = $raw['student_id'] ?? $raw['studentId'] ?? $raw['id'] ?? null;
        if (!validStudentId($studentId)) {
            continue;
        }
        $unitId = $raw['unit_id'] ?? $raw['unitId'] ?? LEGACY_UNIT_ID;
        $sessionId = $raw['session_id'] ?? $raw['sessionId'] ?? DEFAULT_SESSION_ID;
        if (!validSlug($unitId) || !validSlug($sessionId)) {
            continue;
        }
        $students[] = [
            'id' => $studentId,
            'student_id' => $studentId,
            'unit_id' => $unitId,
            'session_id' => $sessionId,
            'name' => is_string($raw['name'] ?? null) ? $raw['name'] : 'Unnamed student',
            'checked' => is_array($raw['checked'] ?? null) ? $raw['checked'] : [],
            'responses' => is_array($raw['responses'] ?? null) ? $raw['responses'] : [],
            'clientSeq' => is_int($raw['clientSeq'] ?? null) && $raw['clientSeq'] >= 0 ? $raw['clientSeq'] : 0,
            'createdAt' => is_string($raw['createdAt'] ?? null) ? $raw['createdAt'] : null,
            'updatedAt' => is_string($raw['updatedAt'] ?? null) ? $raw['updatedAt'] : null,
            'revision' => is_int($raw['revision'] ?? null) ? $raw['revision'] : 0,
        ];
    }

    $tombstones = [];
    $rawTombstones = $data['tombstones'] ?? [];
    if (!is_array($rawTombstones)) {
        $rawTombstones = [];
    }
    if ($rawTombstones !== [] && array_is_list($rawTombstones)) {
        foreach ($rawTombstones as $raw) {
            if (!is_array($raw)) {
                continue;
            }
            $studentId = $raw['student_id'] ?? $raw['studentId'] ?? null;
            $unitId = $raw['unit_id'] ?? $raw['unitId'] ?? LEGACY_UNIT_ID;
            $sessionId = $raw['session_id'] ?? $raw['sessionId'] ?? DEFAULT_SESSION_ID;
            $seq = $raw['clientSeq'] ?? null;
            if (!validStudentId($studentId) || !validSlug($unitId) || !validSlug($sessionId) || !is_int($seq) || $seq < 0) {
                continue;
            }
            $tombstones[] = [
                'unit_id' => $unitId,
                'session_id' => $sessionId,
                'student_id' => $studentId,
                'clientSeq' => $seq,
            ];
        }
    } else {
        // v1: { "<studentId>": <clientSeq> } belongs to the legacy scope.
        foreach ($rawTombstones as $studentId => $seq) {
            if (!validStudentId((string) $studentId) || !is_int($seq) || $seq < 0) {
                continue;
            }
            $tombstones[] = [
                'unit_id' => LEGACY_UNIT_ID,
                'session_id' => DEFAULT_SESSION_ID,
                'student_id' => (string) $studentId,
                'clientSeq' => $seq,
            ];
        }
    }

    return ['version' => API_VERSION, 'students' => $students, 'tombstones' => $tombstones];
}

function readStore(): array
{
    $file = dataFile();
    if (!file_exists($file)) {
        return emptyStore();
    }
    $raw = file_get_contents($file);
    if ($raw === false || trim($raw) === '') {
        return emptyStore();
    }
    try {
        $data = json_decode($raw, true, 64, JSON_THROW_ON_ERROR);
    } catch (Throwable $error) {
        throw new RuntimeException('store_unreadable');
    }
    if (!is_array($data)) {
        throw new RuntimeException('store_unreadable');
    }
    return normalizeStoreData($data);
}

function writeStoreTo(string $file, array $store): void
{
    $existingOwner = file_exists($file) ? @fileowner($file) : false;
    $existingGroup = file_exists($file) ? @filegroup($file) : false;
    $existingMode = file_exists($file) ? (@fileperms($file) & 0777) : 0660;
    $json = json_encode($store, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if ($json === false) {
        throw new RuntimeException('store_encode_failed');
    }
    $directory = dirname($file);
    if (!is_dir($directory) && !mkdir($directory, 0770, true) && !is_dir($directory)) {
        throw new RuntimeException('store_dir_failed');
    }
    $tmp = $file . '.tmp.' . getmypid() . '.' . bin2hex(random_bytes(4));
    if (file_put_contents($tmp, $json, LOCK_EX) === false) {
        throw new RuntimeException('store_write_failed');
    }
    @chmod($tmp, 0660);
    if (!rename($tmp, $file)) {
        @unlink($tmp);
        throw new RuntimeException('store_rename_failed');
    }
    // A root-run CLI migration must not turn a www-data-owned store into a
    // root-owned file that PHP-FPM can no longer write. Preserve the existing
    // owner/group/mode across the atomic rename.
    if ($existingOwner !== false) {
        @chown($file, $existingOwner);
    }
    if ($existingGroup !== false) {
        @chgrp($file, $existingGroup);
    }
    @chmod($file, $existingMode ?: 0660);
}

function writeStore(array $store): void
{
    writeStoreTo(dataFile(), $store);
}

function openStoreLockAt(string $file, int $mode)
{
    $lockPath = $file . '.lock';
    $directory = dirname($file);
    if (!is_dir($directory) && !mkdir($directory, 0770, true) && !is_dir($directory)) {
        throw new RuntimeException('store_dir_failed');
    }
    $handle = fopen($lockPath, 'c+');
    if ($handle === false || !flock($handle, $mode)) {
        if (is_resource($handle)) {
            fclose($handle);
        }
        throw new RuntimeException('store_lock_failed');
    }
    return $handle;
}

function openStoreLock(int $mode)
{
    return openStoreLockAt(dataFile(), $mode);
}

function closeStoreLock($handle): void
{
    if (is_resource($handle)) {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
}

function findStudentIndex(array $store, string $unitId, string $sessionId, string $studentId): ?int
{
    foreach ($store['students'] as $index => $record) {
        if (
            $record['unit_id'] === $unitId
            && $record['session_id'] === $sessionId
            && $record['student_id'] === $studentId
        ) {
            return $index;
        }
    }
    return null;
}

function tombstoneSeq(array $store, string $unitId, string $sessionId, string $studentId): int
{
    foreach ($store['tombstones'] as $tombstone) {
        if (
            $tombstone['unit_id'] === $unitId
            && $tombstone['session_id'] === $sessionId
            && $tombstone['student_id'] === $studentId
        ) {
            return $tombstone['clientSeq'];
        }
    }
    return -1;
}

function upsertTombstone(array &$store, string $unitId, string $sessionId, string $studentId, int $seq): void
{
    foreach ($store['tombstones'] as $index => $tombstone) {
        if (
            $tombstone['unit_id'] === $unitId
            && $tombstone['session_id'] === $sessionId
            && $tombstone['student_id'] === $studentId
        ) {
            $store['tombstones'][$index]['clientSeq'] = max($tombstone['clientSeq'], $seq);
            return;
        }
    }
    $store['tombstones'][] = [
        'unit_id' => $unitId,
        'session_id' => $sessionId,
        'student_id' => $studentId,
        'clientSeq' => $seq,
    ];
}

function removeTombstone(array &$store, string $unitId, string $sessionId, string $studentId): void
{
    $remaining = [];
    foreach ($store['tombstones'] as $tombstone) {
        if (
            $tombstone['unit_id'] === $unitId
            && $tombstone['session_id'] === $sessionId
            && $tombstone['student_id'] === $studentId
        ) {
            continue;
        }
        $remaining[] = $tombstone;
    }
    $store['tombstones'] = $remaining;
}

function scopeCount(array $store, string $unitId, string $sessionId): int
{
    $count = 0;
    foreach ($store['students'] as $record) {
        if ($record['unit_id'] === $unitId && $record['session_id'] === $sessionId) {
            $count++;
        }
    }
    return $count;
}

/* -------------------------------------------------------------------------
 * Submission validation, server-side scoring and teacher projections
 * ---------------------------------------------------------------------- */

function decodeObjectBody(bool $allowEmpty): ?array
{
    $declaredLength = isset($_SERVER['CONTENT_LENGTH']) ? (int) $_SERVER['CONTENT_LENGTH'] : 0;
    if ($declaredLength > MAX_BODY_BYTES) {
        throw new ApiException(413, 'body_too_large', 'Request body exceeds ' . MAX_BODY_BYTES . ' bytes.');
    }
    $rawBody = file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1);
    if ($rawBody === false) {
        throw new ApiException(400, 'invalid_payload', 'Request body could not be read.', ['reason' => 'body_unreadable']);
    }
    if (strlen($rawBody) > MAX_BODY_BYTES) {
        throw new ApiException(413, 'body_too_large', 'Request body exceeds ' . MAX_BODY_BYTES . ' bytes.');
    }
    if (trim($rawBody) === '') {
        if ($allowEmpty) {
            return null;
        }
        throw new ApiException(400, 'invalid_payload', 'A JSON object body is required.', ['reason' => 'empty_body']);
    }
    if (!str_starts_with(ltrim($rawBody), '{')) {
        throw new ApiException(400, 'invalid_payload', 'The request body must be a JSON object.', ['reason' => 'not_an_object']);
    }
    try {
        $input = json_decode($rawBody, true, 64, JSON_THROW_ON_ERROR);
    } catch (Throwable $error) {
        throw new ApiException(400, 'invalid_payload', 'The request body is not valid JSON.', ['reason' => 'invalid_json']);
    }
    if (!is_array($input)) {
        throw new ApiException(400, 'invalid_payload', 'The request body must be a JSON object.', ['reason' => 'not_an_object']);
    }
    return $input;
}

function payloadSectionError(string $section, string $reason, array $extra = []): ApiException
{
    return new ApiException(
        422,
        'invalid_payload',
        'The submission payload is invalid.',
        array_merge(['reason' => $reason, 'section' => $section], $extra)
    );
}

function cleanGradedItemResponse(array $item, mixed $value, string $sectionKey): string|array
{
    $type = $item['type'];
    $maxLength = $item['maxLength'];
    if ($type === 'choice' || $type === 'inline_pill' || $type === 'text') {
        if (!is_string($value)) {
            throw payloadSectionError($sectionKey, 'response_must_be_string', ['item' => $item['id']]);
        }
        $clean = tidySingleLine($value);
        if ($clean === null) {
            throw payloadSectionError($sectionKey, 'response_must_be_text', ['item' => $item['id']]);
        }
        if (utf8Length($clean) > $maxLength) {
            throw payloadSectionError($sectionKey, 'response_too_long', ['item' => $item['id'], 'maxLength' => $maxLength]);
        }
        return $clean;
    }

    if ($type === 'multi_choice') {
        if (is_string($value)) {
            $rawTokens = [$value];
        } elseif (is_array($value) && array_is_list($value)) {
            $rawTokens = $value;
        } else {
            throw payloadSectionError($sectionKey, 'response_must_be_string_array', ['item' => $item['id']]);
        }
        if (count($rawTokens) > MAX_SELECTED_TOKENS) {
            throw payloadSectionError($sectionKey, 'too_many_selections', ['item' => $item['id'], 'maxSelections' => MAX_SELECTED_TOKENS]);
        }
        $tokens = [];
        foreach ($rawTokens as $tokenRaw) {
            if (!is_string($tokenRaw)) {
                throw payloadSectionError($sectionKey, 'selection_must_be_string', ['item' => $item['id']]);
            }
            $token = tidySingleLine($tokenRaw);
            if ($token === null) {
                throw payloadSectionError($sectionKey, 'selection_must_be_text', ['item' => $item['id']]);
            }
            if (utf8Length($token) > $maxLength) {
                throw payloadSectionError($sectionKey, 'selection_too_long', ['item' => $item['id'], 'maxLength' => $maxLength]);
            }
            if ($token !== '' && !in_array($token, $tokens, true)) {
                $tokens[] = $token;
            }
        }
        return array_values($tokens);
    }

    // order accepts a sentence string or an ordered array of tokens.
    if (is_string($value)) {
        $clean = tidySingleLine($value);
        if ($clean === null) {
            throw payloadSectionError($sectionKey, 'response_must_be_text', ['item' => $item['id']]);
        }
        if (utf8Length($clean) > $maxLength) {
            throw payloadSectionError($sectionKey, 'response_too_long', ['item' => $item['id'], 'maxLength' => $maxLength]);
        }
        return $clean;
    }
    if (!is_array($value) || !array_is_list($value)) {
        throw payloadSectionError($sectionKey, 'response_must_be_string_or_array', ['item' => $item['id']]);
    }
    if (count($value) > MAX_SELECTED_TOKENS) {
        throw payloadSectionError($sectionKey, 'too_many_tokens', ['item' => $item['id'], 'maxTokens' => MAX_SELECTED_TOKENS]);
    }
    $tokens = [];
    foreach ($value as $tokenRaw) {
        if (!is_string($tokenRaw)) {
            throw payloadSectionError($sectionKey, 'order_token_must_be_string', ['item' => $item['id']]);
        }
        $token = tidySingleLine($tokenRaw);
        if ($token === null) {
            throw payloadSectionError($sectionKey, 'order_token_must_be_text', ['item' => $item['id']]);
        }
        if ($token !== '') {
            $tokens[] = $token;
        }
    }
    if (utf8Length(implode(' ', $tokens)) > $maxLength) {
        throw payloadSectionError($sectionKey, 'response_too_long', ['item' => $item['id'], 'maxLength' => $maxLength]);
    }
    return array_values($tokens);
}

function cleanOpenChipsResponse(array $exercise, mixed $value): array
{
    if (!is_array($value) || !array_is_list($value)) {
        throw payloadSectionError($exercise['key'], 'response_must_be_string_array');
    }
    if (count($value) > $exercise['maxItems'] * 4 + 20) {
        throw payloadSectionError($exercise['key'], 'too_many_chips', ['maxItems' => $exercise['maxItems']]);
    }
    $chips = [];
    foreach ($value as $chipRaw) {
        if (!is_string($chipRaw)) {
            throw payloadSectionError($exercise['key'], 'chip_must_be_string');
        }
        $chip = tidySingleLine($chipRaw);
        if ($chip === null) {
            throw payloadSectionError($exercise['key'], 'chip_must_be_text');
        }
        if (utf8Length($chip) > $exercise['maxLength']) {
            throw payloadSectionError($exercise['key'], 'chip_too_long', ['maxLength' => $exercise['maxLength']]);
        }
        if ($chip !== '' && !in_array($chip, $chips, true)) {
            $chips[] = $chip;
        }
    }
    if (count($chips) > $exercise['maxItems']) {
        throw payloadSectionError($exercise['key'], 'too_many_chips', ['maxItems' => $exercise['maxItems']]);
    }
    return array_values($chips);
}

function cleanOpenTextResponse(array $exercise, mixed $value): string
{
    if (!is_string($value)) {
        throw payloadSectionError($exercise['key'], 'response_must_be_string');
    }
    $clean = tidyMultiline($value);
    if ($clean === null) {
        throw payloadSectionError($exercise['key'], 'response_must_be_text');
    }
    if (utf8Length($clean) > $exercise['maxLength']) {
        throw payloadSectionError($exercise['key'], 'response_too_long', ['maxLength' => $exercise['maxLength']]);
    }
    return $clean;
}

/**
 * Validate and clean one POST. Scores are never accepted from the client.
 */
function cleanSubmission(array $input, array $unit, bool $legacy): array
{
    $studentId = $input['studentId'] ?? null;
    if (!validStudentId($studentId)) {
        throw new ApiException(422, 'invalid_student_id', 'studentId must match ' . STUDENT_ID_PATTERN . '.');
    }
    $clientSeq = $input['clientSeq'] ?? 0;
    if (!is_int($clientSeq) || $clientSeq < 0 || $clientSeq > 2147483647) {
        throw new ApiException(422, 'invalid_client_seq', 'clientSeq must be an integer from 0 to 2147483647.');
    }

    $sessionId = DEFAULT_SESSION_ID;
    if (!$legacy) {
        $suppliedSession = $input['sessionId'] ?? DEFAULT_SESSION_ID;
        if (!validSlug($suppliedSession)) {
            throw new ApiException(422, 'invalid_session_id', 'sessionId must match ' . SLUG_PATTERN . '.');
        }
        $sessionId = $suppliedSession;
    }

    $rawName = is_string($input['name'] ?? null) ? $input['name'] : '';
    $name = cleanSingleLine($rawName, MAX_NAME_LENGTH + 1);
    if ($name === '') {
        throw new ApiException(422, 'name_required', 'A student name is required.');
    }
    if (utf8Length($name) > MAX_NAME_LENGTH) {
        throw new ApiException(422, 'invalid_name', 'The student name must be at most ' . MAX_NAME_LENGTH . ' characters.');
    }

    $rawChecked = $input['checked'] ?? [];
    if (!is_array($rawChecked)) {
        throw new ApiException(422, 'invalid_payload', 'The submission payload is invalid.', ['reason' => 'checked_must_be_object']);
    }
    $checked = [];
    foreach ($unit['exercises'] as $key => $exercise) {
        if ($exercise['graded'] && (($rawChecked[$key] ?? false) === true)) {
            $checked[$key] = true;
        }
    }
    if ($checked === []) {
        throw new ApiException(422, 'no_checked_answers', 'At least one configured graded section must be checked.');
    }

    if (array_key_exists('responses', $input) && !is_array($input['responses'])) {
        throw new ApiException(422, 'invalid_payload', 'The submission payload is invalid.', ['reason' => 'responses_must_be_object']);
    }
    $rawResponses = is_array($input['responses'] ?? null) ? $input['responses'] : [];
    $responses = [];

    foreach ($unit['exercises'] as $key => $exercise) {
        if (!$exercise['graded']) {
            continue;
        }
        if (!isset($checked[$key])) {
            continue;
        }
        if (array_key_exists($key, $rawResponses) && !is_array($rawResponses[$key])) {
            throw payloadSectionError($key, 'section_response_must_be_object');
        }
        $rawSection = is_array($rawResponses[$key] ?? null) ? $rawResponses[$key] : [];
        $section = [];
        foreach ($exercise['items'] as $itemId => $item) {
            if (!array_key_exists($itemId, $rawSection)) {
                $section[$itemId] = $item['type'] === 'multi_choice' ? [] : '';
                continue;
            }
            $section[$itemId] = cleanGradedItemResponse($item, $rawSection[$itemId], $key);
        }
        $responses[$key] = $section;
    }

    foreach ($unit['exercises'] as $key => $exercise) {
        if ($exercise['graded']) {
            continue;
        }
        $value = $rawResponses[$key] ?? null;
        if ($exercise['type'] === 'open_chips') {
            $responses[$key] = $value === null ? [] : cleanOpenChipsResponse($exercise, $value);
        } else {
            $responses[$key] = $value === null ? '' : cleanOpenTextResponse($exercise, $value);
        }
    }

    return [
        'studentId' => $studentId,
        'clientSeq' => $clientSeq,
        'sessionId' => $sessionId,
        'name' => $name,
        'checked' => $checked,
        'responses' => $responses,
    ];
}

function normalizedResponseForGrading(array $item, mixed $raw): string|array
{
    $type = $item['type'];
    if ($type === 'multi_choice') {
        if (is_string($raw)) {
            $raw = [$raw];
        }
        if (!is_array($raw)) {
            return [];
        }
        $tokens = [];
        foreach ($raw as $token) {
            if (!is_string($token)) {
                continue;
            }
            $normalized = normalizeToken($token);
            if ($normalized !== '' && !in_array($normalized, $tokens, true)) {
                $tokens[] = $normalized;
            }
        }
        sort($tokens, SORT_STRING);
        return $tokens;
    }
    if ($type === 'order') {
        if (is_array($raw)) {
            $parts = [];
            foreach ($raw as $token) {
                if (is_string($token)) {
                    $parts[] = $token;
                }
            }
            $raw = implode(' ', $parts);
        }
        if (!is_string($raw)) {
            return '';
        }
        return normalizeForScore($raw, (bool) $item['stripPunctuation']);
    }
    if (!is_string($raw)) {
        return '';
    }
    return normalizeForScore($raw, $type === 'text' && (bool) $item['stripPunctuation']);
}

function gradeItem(array $item, mixed $rawResponse): bool
{
    $normalized = normalizedResponseForGrading($item, $rawResponse);
    if ($item['type'] === 'multi_choice') {
        if (!is_array($normalized) || $normalized === []) {
            return false;
        }
        $expected = $item['accepted'];
        sort($expected, SORT_STRING);
        return $normalized === $expected;
    }
    return is_string($normalized) && $normalized !== '' && in_array($normalized, $item['accepted'], true);
}

function displayResponseForItem(array $item, mixed $raw): string|array
{
    $type = $item['type'];
    if ($type === 'multi_choice') {
        if (is_string($raw)) {
            $raw = [$raw];
        }
        if (!is_array($raw)) {
            return [];
        }
        $tokens = [];
        foreach ($raw as $token) {
            if (is_string($token) && $token !== '') {
                $tokens[] = $token;
            }
        }
        return array_values($tokens);
    }
    if ($type === 'order') {
        if (is_array($raw)) {
            $tokens = [];
            foreach ($raw as $token) {
                if (is_string($token) && $token !== '') {
                    $tokens[] = $token;
                }
            }
            return array_values($tokens);
        }
        return is_string($raw) ? $raw : '';
    }
    return is_string($raw) ? $raw : '';
}

function evaluateRecord(array $record, array $unit): array
{
    $checked = is_array($record['checked'] ?? null) ? $record['checked'] : [];
    $responses = is_array($record['responses'] ?? null) ? $record['responses'] : [];
    $sections = [];
    $openResponses = [];
    $totalCorrect = 0;
    $checkedItems = 0;
    $checkedSections = 0;
    $totalItems = $unit['totalItems'];

    foreach ($unit['exercises'] as $key => $exercise) {
        if (!$exercise['graded']) {
            $value = $responses[$key] ?? null;
            if ($exercise['type'] === 'open_chips') {
                $chips = [];
                if (is_array($value)) {
                    foreach ($value as $chip) {
                        if (is_string($chip) && $chip !== '') {
                            $chips[] = $chip;
                        }
                    }
                }
                $value = array_values($chips);
            } else {
                $value = is_string($value) ? $value : '';
            }
            $openResponses[] = [
                'key' => $key,
                'type' => $exercise['type'],
                'graded' => false,
                'label' => $exercise['label'],
                'group' => $exercise['group'],
                'part' => $exercise['part'],
                'prompt' => $exercise['prompt'],
                'value' => $value,
                'maxLength' => $exercise['maxLength'],
            ] + ($exercise['type'] === 'open_chips' ? ['maxItems' => $exercise['maxItems']] : []);
            continue;
        }

        $isChecked = ($checked[$key] ?? false) === true;
        $score = 0;
        $items = [];
        $total = count($exercise['items']);
        if ($isChecked) {
            $checkedSections++;
            $checkedItems += $total;
            $rawSection = is_array($responses[$key] ?? null) ? $responses[$key] : [];
            foreach ($exercise['items'] as $itemId => $item) {
                $raw = $rawSection[$itemId] ?? null;
                $display = displayResponseForItem($item, $raw);
                $isCorrect = gradeItem($item, $raw);
                if ($isCorrect) {
                    $score++;
                }
                $items[] = [
                    // Keep item ids as strings: numeric JSON object keys become
                    // int keys in PHP, but the legacy API returned "1", not 1.
                    'id' => (string) $item['id'],
                    'type' => $item['type'],
                    'response' => $display,
                    'correct' => $isCorrect,
                    'expected' => $item['expected'],
                    'expectedTokens' => $item['expectedTokens'],
                    'prompt' => $item['prompt'],
                    'options' => $item['options'],
                ];
            }
            $totalCorrect += $score;
        }
        $sections[] = [
            'key' => $key,
            'label' => $exercise['label'],
            'group' => $exercise['group'],
            'part' => $exercise['part'],
            'type' => $exercise['type'],
            'total' => $total,
            'checked' => $isChecked,
            'score' => $score,
            'items' => $items,
        ];
    }

    $chips = [];
    $legacyNotes = '';
    foreach ($openResponses as $open) {
        if ($open['key'] === 'ctChips' && is_array($open['value'])) {
            $chips = $open['value'];
        } elseif ($open['key'] === 'ctNotes' && is_string($open['value'])) {
            $legacyNotes = $open['value'];
        }
    }

    return [
        'totalCorrect' => $totalCorrect,
        'totalItems' => $totalItems,
        'checkedItems' => $checkedItems,
        'checkedSections' => $checkedSections,
        'percentage' => $totalItems > 0 ? (int) round(($totalCorrect / $totalItems) * 100) : 0,
        'sections' => $sections,
        'openResponses' => $openResponses,
        // Kept for the pre-multi-unit Unit 12A response shape.
        'reflection' => ['chips' => array_values($chips), 'notes' => $legacyNotes],
    ];
}

function adminStudentProjection(array $record, array $unit): array
{
    $evaluation = evaluateRecord($record, $unit);
    return [
        'id' => $record['student_id'],
        'studentId' => $record['student_id'],
        'unitId' => $record['unit_id'],
        'sessionId' => $record['session_id'],
        'name' => $record['name'],
        'clientSeq' => $record['clientSeq'],
        'createdAt' => $record['createdAt'],
        'updatedAt' => $record['updatedAt'],
        'revision' => $record['revision'],
        'totalCorrect' => $evaluation['totalCorrect'],
        'totalItems' => $evaluation['totalItems'],
        'checkedItems' => $evaluation['checkedItems'],
        'checkedSections' => $evaluation['checkedSections'],
        'percentage' => $evaluation['percentage'],
        'sections' => $evaluation['sections'],
        'openResponses' => $evaluation['openResponses'],
        'reflection' => $evaluation['reflection'],
    ];
}

function unitSummary(array $unit, array $store): array
{
    $sessions = unitSessions($unit, $store);
    $count = 0;
    foreach ($sessions as $session) {
        $count += $session['count'];
    }
    $types = [];
    foreach ($unit['exercises'] as $exercise) {
        $types[$exercise['type']] = true;
    }
    $typeList = array_keys($types);
    sort($typeList, SORT_STRING);
    return [
        'unitId' => $unit['unitId'],
        'title' => $unit['title'],
        'description' => $unit['description'],
        'totalItems' => $unit['totalItems'],
        'maxStudents' => $unit['maxStudents'],
        'exerciseTypes' => $typeList,
        'count' => $count,
        'sessions' => $sessions,
    ];
}

/* -------------------------------------------------------------------------
 * HTTP handlers
 * ---------------------------------------------------------------------- */

function requireAdmin(): void
{
    if (!isAdminRequest()) {
        throw new ApiException(401, 'unauthorized', 'Teacher authentication is required.');
    }
}

function loadRequestedUnit(string $unitId): array
{
    if (!validSlug($unitId)) {
        throw new ApiException(422, 'invalid_unit_id', 'unitId must match ' . SLUG_PATTERN . '.');
    }
    $registry = loadUnitRegistry();
    if (!isset($registry['units'][$unitId])) {
        throw new ApiException(404, 'unknown_unit', 'No unit configuration exists for ' . $unitId . '.');
    }
    return $registry['units'][$unitId];
}

function querySessionValue(bool $allowAll): ?string
{
    if (!array_key_exists('session', $_GET)) {
        return null;
    }
    $session = $_GET['session'];
    if (!is_string($session)) {
        throw new ApiException(422, 'invalid_session_id', 'session must match ' . SLUG_PATTERN . ' or be *.');
    }
    if ($allowAll && $session === '*') {
        return '*';
    }
    if (!validSlug($session)) {
        throw new ApiException(422, 'invalid_session_id', 'session must match ' . SLUG_PATTERN . ($allowAll ? ' or be *.' : '.'));
    }
    return $session;
}

function handlePreflight(): void
{
    if (!applyStudentCors()) {
        sendApiError(403, 'origin_not_allowed', 'This browser origin is not allowed to submit.');
        return;
    }
    sendEmpty(204);
}

function handleHealth(): void
{
    $registry = loadUnitRegistry();
    sendJson(200, [
        'ok' => true,
        'service' => 'unit-submissions',
        'version' => API_VERSION,
        'unitsConfigured' => count($registry['units']),
        'configErrors' => count($registry['errors']),
        'legacyUnitId' => LEGACY_UNIT_ID,
        'time' => utcNow(),
    ]);
}

function handleSubmit(string $unitId, array $unit, bool $legacy): void
{
    if (!applyStudentCors()) {
        sendApiError(403, 'origin_not_allowed', 'This browser origin is not allowed to submit.');
        return;
    }
    $input = decodeObjectBody(false);
    if ($input === null) {
        throw new ApiException(400, 'invalid_payload', 'A JSON object body is required.');
    }
    $clean = cleanSubmission($input, $unit, $legacy);
    $studentId = $clean['studentId'];
    $sessionId = $clean['sessionId'];
    $clientSeq = $clean['clientSeq'];
    $lock = null;
    try {
        $lock = openStoreLock(LOCK_EX);
        $store = readStore();
        $index = findStudentIndex($store, $unitId, $sessionId, $studentId);
        $existing = $index !== null ? $store['students'][$index] : null;
        $existingSeq = is_array($existing) ? $existing['clientSeq'] : -1;
        $tombstoneSeq = tombstoneSeq($store, $unitId, $sessionId, $studentId);
        if ($clientSeq <= $tombstoneSeq || ($existing !== null && $clientSeq < $existingSeq)) {
            sendJson(409, errorPayload(
                'stale_operation',
                'A newer operation already exists for this student in this unit and session.',
                ['currentSeq' => max($existingSeq, $tombstoneSeq)]
            ));
            return;
        }
        $maxStudents = effectiveMaxStudents($unit, $sessionId);
        if ($existing === null && scopeCount($store, $unitId, $sessionId) >= $maxStudents) {
            sendJson(409, errorPayload(
                'class_full',
                'This class session is full.',
                ['maxStudents' => $maxStudents, 'unitId' => $unitId, 'sessionId' => $sessionId]
            ));
            return;
        }

        $now = utcNow();
        $record = [
            'id' => $studentId,
            'student_id' => $studentId,
            'unit_id' => $unitId,
            'session_id' => $sessionId,
            'name' => $clean['name'],
            'checked' => $clean['checked'],
            'responses' => $clean['responses'],
            'clientSeq' => $clientSeq,
            'createdAt' => is_array($existing) && is_string($existing['createdAt'] ?? null) ? $existing['createdAt'] : $now,
            'updatedAt' => $now,
            'revision' => is_array($existing) ? $existing['revision'] + 1 : 1,
        ];
        if ($index === null) {
            $store['students'][] = $record;
        } else {
            $store['students'][$index] = $record;
        }
        removeTombstone($store, $unitId, $sessionId, $studentId);
        writeStore($store);
        $evaluation = evaluateRecord($record, $unit);
        sendJson($existing === null ? 201 : 200, [
            'ok' => true,
            'unitId' => $unitId,
            'sessionId' => $sessionId,
            'studentId' => $studentId,
            'clientSeq' => $clientSeq,
            'updatedAt' => $now,
            'revision' => $record['revision'],
            'totalCorrect' => $evaluation['totalCorrect'],
            'totalItems' => $evaluation['totalItems'],
            'checkedItems' => $evaluation['checkedItems'],
        ]);
    } finally {
        closeStoreLock($lock);
    }
}

function handleStudentDelete(string $unitId, string $studentId, bool $legacy, ?string $querySession = null): void
{
    if (!applyStudentCors()) {
        sendApiError(403, 'origin_not_allowed', 'This browser origin is not allowed to submit.');
        return;
    }
    if (!validStudentId($studentId)) {
        sendApiError(422, 'invalid_student_id', 'studentId must match ' . STUDENT_ID_PATTERN . '.');
        return;
    }
    $input = decodeObjectBody(true);
    if ($input === null) {
        $input = [];
    }
    $clientSeq = $input['clientSeq'] ?? 0;
    if (!is_int($clientSeq) || $clientSeq < 0 || $clientSeq > 2147483647) {
        sendApiError(422, 'invalid_client_seq', 'clientSeq must be an integer from 0 to 2147483647.');
        return;
    }
    $sessionId = DEFAULT_SESSION_ID;
    if (!$legacy) {
        $candidate = $querySession ?? ($input['sessionId'] ?? DEFAULT_SESSION_ID);
        if (!validSlug($candidate)) {
            sendApiError(422, 'invalid_session_id', 'sessionId must match ' . SLUG_PATTERN . '.');
            return;
        }
        $sessionId = $candidate;
    }

    $lock = null;
    try {
        $lock = openStoreLock(LOCK_EX);
        $store = readStore();
        $index = findStudentIndex($store, $unitId, $sessionId, $studentId);
        $existing = $index !== null ? $store['students'][$index] : null;
        $existingSeq = is_array($existing) ? $existing['clientSeq'] : -1;
        $oldTombstoneSeq = tombstoneSeq($store, $unitId, $sessionId, $studentId);
        if ($clientSeq < $existingSeq || $clientSeq < $oldTombstoneSeq) {
            sendJson(409, errorPayload(
                'stale_operation',
                'A newer operation already exists for this student in this unit and session.',
                ['currentSeq' => max($existingSeq, $oldTombstoneSeq)]
            ));
            return;
        }
        if ($index !== null) {
            array_splice($store['students'], $index, 1);
        }
        upsertTombstone($store, $unitId, $sessionId, $studentId, max($clientSeq, $existingSeq, $oldTombstoneSeq));
        writeStore($store);
        sendEmpty(204);
    } finally {
        closeStoreLock($lock);
    }
}

function handleUnitsList(): void
{
    requireAdmin();
    $registry = loadUnitRegistry();
    $lock = null;
    try {
        $lock = openStoreLock(LOCK_SH);
        $store = readStore();
        $units = [];
        foreach ($registry['units'] as $unit) {
            $units[] = unitSummary($unit, $store);
        }
    } finally {
        closeStoreLock($lock);
    }
    sendJson(200, [
        'ok' => true,
        'units' => $units,
        'count' => count($units),
        'configErrors' => count($registry['errors']),
        'serverTime' => utcNow(),
    ]);
}

function handleAdminList(string $unitId, array $unit, string $sessionFilter): void
{
    requireAdmin();
    $lock = null;
    try {
        $lock = openStoreLock(LOCK_SH);
        $store = readStore();
        $students = [];
        foreach ($store['students'] as $record) {
            if ($record['unit_id'] !== $unitId) {
                continue;
            }
            if ($sessionFilter !== '*' && $record['session_id'] !== $sessionFilter) {
                continue;
            }
            $students[] = adminStudentProjection($record, $unit);
        }
        usort($students, static function (array $a, array $b): int {
            return strcmp((string) ($a['createdAt'] ?? ''), (string) ($b['createdAt'] ?? ''))
                ?: strcmp((string) $a['studentId'], (string) $b['studentId']);
        });
        $sessions = unitSessions($unit, $store);
        $maxStudents = $sessionFilter === '*'
            ? $unit['maxStudents']
            : effectiveMaxStudents($unit, $sessionFilter);
    } finally {
        closeStoreLock($lock);
    }

    $payload = [
        'ok' => true,
        'unitId' => $unitId,
        'unit' => [
            'unitId' => $unit['unitId'],
            'title' => $unit['title'],
            'description' => $unit['description'],
            'totalItems' => $unit['totalItems'],
            'maxStudents' => $unit['maxStudents'],
        ],
        'sessionId' => $sessionFilter,
        'students' => $students,
        'count' => count($students),
        'maxStudents' => $maxStudents,
        'totalItems' => $unit['totalItems'],
        'sessions' => $sessions,
    ];
    $jsonCore = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($jsonCore === false) {
        throw new RuntimeException('response_encode_failed');
    }
    $etag = '"' . hash('sha256', $jsonCore) . '"';
    header('ETag: ' . $etag);
    $ifNoneMatch = trim((string) ($_SERVER['HTTP_IF_NONE_MATCH'] ?? ''));
    if ($ifNoneMatch !== '') {
        foreach (explode(',', $ifNoneMatch) as $candidate) {
            $candidate = trim($candidate);
            if (str_starts_with($candidate, 'W/')) {
                $candidate = substr($candidate, 2);
            }
            if ($candidate === $etag || $candidate === '*') {
                sendEmpty(304);
                return;
            }
        }
    }
    $payload['serverTime'] = utcNow();
    sendJson(200, $payload);
}

function handleAdminDelete(string $unitId, string $sessionId, string $studentId): void
{
    requireAdmin();
    if (!validStudentId($studentId)) {
        throw new ApiException(422, 'invalid_student_id', 'studentId must match ' . STUDENT_ID_PATTERN . '.');
    }
    $lock = null;
    try {
        $lock = openStoreLock(LOCK_EX);
        $store = readStore();
        $index = findStudentIndex($store, $unitId, $sessionId, $studentId);
        $removed = false;
        if ($index !== null) {
            $removed = true;
            $removedSeq = $store['students'][$index]['clientSeq'];
            array_splice($store['students'], $index, 1);
            $oldTombstoneSeq = tombstoneSeq($store, $unitId, $sessionId, $studentId);
            upsertTombstone($store, $unitId, $sessionId, $studentId, max($removedSeq, $oldTombstoneSeq));
            writeStore($store);
        }
    } finally {
        closeStoreLock($lock);
    }
    sendJson(200, [
        'ok' => true,
        'removed' => $removed,
        'unitId' => $unitId,
        'sessionId' => $sessionId,
        'studentId' => $studentId,
        'serverTime' => utcNow(),
    ]);
}

function csvCell(mixed $value): string
{
    if ($value === null) {
        return '';
    }
    if (is_bool($value)) {
        return $value ? '1' : '0';
    }
    $text = is_scalar($value) ? (string) $value : json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($text === false) {
        $text = '';
    }
    if ($text !== '' && in_array($text[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
        return "'" . $text;
    }
    return $text;
}

function exportCellValue(array $item, mixed $value): string
{
    if (is_array($value)) {
        if ($item['type'] === 'order') {
            $parts = [];
            foreach ($value as $part) {
                if (is_string($part)) {
                    $parts[] = $part;
                }
            }
            return implode(' ', $parts);
        }
        $parts = [];
        foreach ($value as $part) {
            if (is_string($part)) {
                $parts[] = $part;
            }
        }
        return implode(', ', $parts);
    }
    return is_string($value) ? $value : '';
}

function handleExportCsv(string $unitId, array $unit, string $sessionFilter): void
{
    requireAdmin();
    $lock = null;
    try {
        $lock = openStoreLock(LOCK_SH);
        $store = readStore();
        $records = [];
        foreach ($store['students'] as $record) {
            if ($record['unit_id'] !== $unitId) {
                continue;
            }
            if ($sessionFilter !== '*' && $record['session_id'] !== $sessionFilter) {
                continue;
            }
            $records[] = $record;
        }
        usort($records, static function (array $a, array $b): int {
            return strcmp((string) ($a['createdAt'] ?? ''), (string) ($b['createdAt'] ?? ''))
                ?: strcmp($a['student_id'], $b['student_id']);
        });
    } finally {
        closeStoreLock($lock);
    }

    $columns = [
        'unitId', 'sessionId', 'studentId', 'name', 'totalCorrect', 'totalItems',
        'checkedItems', 'checkedSections', 'percentage', 'revision', 'createdAt', 'updatedAt',
    ];
    foreach ($unit['exercises'] as $key => $exercise) {
        if ($exercise['graded']) {
            foreach ($exercise['items'] as $itemId => $item) {
                $columns[] = $key . '.' . $itemId . '.response';
                $columns[] = $key . '.' . $itemId . '.correct';
                $columns[] = $key . '.' . $itemId . '.expected';
            }
        } else {
            $columns[] = $key . ($exercise['type'] === 'open_chips' ? '.chips' : '.text');
        }
    }

    $stream = fopen('php://temp', 'w+b');
    if ($stream === false) {
        throw new RuntimeException('csv_stream_failed');
    }
    fwrite($stream, "\xEF\xBB\xBF");
    fputcsv($stream, $columns, ',', '"', '');
    foreach ($records as $record) {
        $evaluation = evaluateRecord($record, $unit);
        $row = [
            $record['unit_id'], $record['session_id'], $record['student_id'], $record['name'],
            $evaluation['totalCorrect'], $evaluation['totalItems'], $evaluation['checkedItems'],
            $evaluation['checkedSections'], $evaluation['percentage'], $record['revision'],
            $record['createdAt'], $record['updatedAt'],
        ];
        foreach ($unit['exercises'] as $key => $exercise) {
            if ($exercise['graded']) {
                $section = null;
                foreach ($evaluation['sections'] as $candidate) {
                    if ($candidate['key'] === $key) {
                        $section = $candidate;
                        break;
                    }
                }
                $evaluatedItems = [];
                if ($section !== null) {
                    foreach ($section['items'] as $evaluatedItem) {
                        $evaluatedItems[$evaluatedItem['id']] = $evaluatedItem;
                    }
                }
                foreach ($exercise['items'] as $itemId => $item) {
                    $evaluatedItem = $evaluatedItems[$itemId] ?? null;
                    if ($evaluatedItem === null) {
                        $row[] = '';
                        $row[] = '';
                    } else {
                        $row[] = exportCellValue($item, $evaluatedItem['response']);
                        $row[] = $evaluatedItem['correct'] ? '1' : '0';
                    }
                    $row[] = $item['expected'];
                }
            } else {
                $openValue = null;
                foreach ($evaluation['openResponses'] as $open) {
                    if ($open['key'] === $key) {
                        $openValue = $open['value'];
                        break;
                    }
                }
                if ($exercise['type'] === 'open_chips') {
                    $parts = [];
                    if (is_array($openValue)) {
                        foreach ($openValue as $part) {
                            if (is_string($part)) {
                                $parts[] = $part;
                            }
                        }
                    }
                    $row[] = implode(' | ', $parts);
                } else {
                    $row[] = is_string($openValue) ? $openValue : '';
                }
            }
        }
        fputcsv($stream, array_map('csvCell', $row), ',', '"', '');
    }
    rewind($stream);
    $csv = stream_get_contents($stream);
    fclose($stream);
    if ($csv === false) {
        throw new RuntimeException('csv_read_failed');
    }
    $suffix = $sessionFilter === '*' ? 'all-sessions' : $sessionFilter;
    $filename = preg_replace('/[^a-z0-9_-]/i', '-', $unitId . '-' . $suffix) . '.csv';
    http_response_code(200);
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('X-Content-Type-Options: nosniff');
    echo $csv;
}

/* -------------------------------------------------------------------------
 * Router
 * ---------------------------------------------------------------------- */

function dispatchRequest(): void
{
    sendSecurityHeaders();
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    if (!is_string($path)) {
        $path = '/';
    }
    $path = rtrim($path, '/');
    if ($path === '') {
        $path = '/';
    }

    try {
        if ($path === '/api/health' && $method === 'GET') {
            handleHealth();
            return;
        }

        if ($path === '/api/units') {
            if ($method !== 'GET') {
                header('Allow: GET');
                sendApiError(405, 'method_not_allowed', 'Method not allowed.');
                return;
            }
            handleUnitsList();
            return;
        }

        if ($path === '/api/submissions') {
            if ($method === 'OPTIONS') {
                handlePreflight();
            } elseif ($method === 'POST') {
                handleSubmit(LEGACY_UNIT_ID, loadRequestedUnit(LEGACY_UNIT_ID), true);
            } else {
                header('Allow: POST, OPTIONS');
                sendApiError(405, 'method_not_allowed', 'Method not allowed.');
            }
            return;
        }

        if (preg_match('#^/api/submissions/([^/]+)$#', $path, $matches) === 1) {
            if ($method === 'OPTIONS') {
                handlePreflight();
            } elseif ($method === 'DELETE') {
                handleStudentDelete(LEGACY_UNIT_ID, rawurldecode($matches[1]), true);
            } else {
                header('Allow: DELETE, OPTIONS');
                sendApiError(405, 'method_not_allowed', 'Method not allowed.');
            }
            return;
        }

        if ($path === '/api/admin/submissions') {
            if ($method === 'GET') {
                requireAdmin();
                handleAdminList(LEGACY_UNIT_ID, loadRequestedUnit(LEGACY_UNIT_ID), DEFAULT_SESSION_ID);
            } else {
                header('Allow: GET');
                sendApiError(405, 'method_not_allowed', 'Method not allowed.');
            }
            return;
        }

        if ($path === '/api/admin/export.csv') {
            if ($method === 'GET') {
                requireAdmin();
                handleExportCsv(LEGACY_UNIT_ID, loadRequestedUnit(LEGACY_UNIT_ID), DEFAULT_SESSION_ID);
            } else {
                header('Allow: GET');
                sendApiError(405, 'method_not_allowed', 'Method not allowed.');
            }
            return;
        }

        if (preg_match('#^/api/admin/submissions/([^/]+)$#', $path, $matches) === 1) {
            if ($method === 'DELETE') {
                requireAdmin();
                loadRequestedUnit(LEGACY_UNIT_ID);
                handleAdminDelete(LEGACY_UNIT_ID, DEFAULT_SESSION_ID, rawurldecode($matches[1]));
            } else {
                header('Allow: DELETE');
                sendApiError(405, 'method_not_allowed', 'Method not allowed.');
            }
            return;
        }

        if (preg_match('#^/api/units/([^/]+)/submissions$#', $path, $matches) === 1) {
            $unitId = rawurldecode($matches[1]);
            if ($method === 'OPTIONS') {
                handlePreflight();
                return;
            }
            if ($method === 'GET') {
                requireAdmin();
                $unit = loadRequestedUnit($unitId);
                $sessionFilter = querySessionValue(true) ?? DEFAULT_SESSION_ID;
                handleAdminList($unitId, $unit, $sessionFilter);
                return;
            }
            if ($method === 'POST') {
                $unit = loadRequestedUnit($unitId);
                handleSubmit($unitId, $unit, false);
                return;
            }
            header('Allow: GET, POST, OPTIONS');
            sendApiError(405, 'method_not_allowed', 'Method not allowed.');
            return;
        }

        if (preg_match('#^/api/units/([^/]+)/submissions/([^/]+)$#', $path, $matches) === 1) {
            $unitId = rawurldecode($matches[1]);
            if ($method === 'OPTIONS') {
                handlePreflight();
                return;
            }
            if ($method === 'DELETE') {
                loadRequestedUnit($unitId);
                $querySession = querySessionValue(false);
                handleStudentDelete($unitId, rawurldecode($matches[2]), false, $querySession);
                return;
            }
            header('Allow: DELETE, OPTIONS');
            sendApiError(405, 'method_not_allowed', 'Method not allowed.');
            return;
        }

        if (preg_match('#^/api/units/([^/]+)/export\.csv$#', $path, $matches) === 1) {
            if ($method !== 'GET') {
                header('Allow: GET');
                sendApiError(405, 'method_not_allowed', 'Method not allowed.');
                return;
            }
            requireAdmin();
            $unitId = rawurldecode($matches[1]);
            $unit = loadRequestedUnit($unitId);
            $sessionFilter = querySessionValue(true) ?? DEFAULT_SESSION_ID;
            handleExportCsv($unitId, $unit, $sessionFilter);
            return;
        }

        if (preg_match('#^/api/admin/units/([^/]+)/submissions/([^/]+)$#', $path, $matches) === 1) {
            if ($method !== 'DELETE') {
                header('Allow: DELETE');
                sendApiError(405, 'method_not_allowed', 'Method not allowed.');
                return;
            }
            requireAdmin();
            $unitId = rawurldecode($matches[1]);
            loadRequestedUnit($unitId);
            $sessionFilter = querySessionValue(false) ?? DEFAULT_SESSION_ID;
            handleAdminDelete($unitId, $sessionFilter, rawurldecode($matches[2]));
            return;
        }

        sendApiError(404, 'not_found', 'No such API route.');
    } catch (ApiException $error) {
        sendJson($error->httpStatus, errorPayload($error->errorCode, $error->getMessage(), $error->extra));
    } catch (Throwable $error) {
        error_log('unit submissions: ' . $error->getMessage());
        sendApiError(500, 'server_error', 'The server could not complete the request.');
    }
}
