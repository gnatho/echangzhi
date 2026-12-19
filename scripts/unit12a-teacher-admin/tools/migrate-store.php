<?php
declare(strict_types=1);

/*
 * One-way, backup-first migration from the original flat Unit 12A store to
 * the scoped v2 store. Run it while no other writer is active; the store's
 * existing flock serializes requests during the brief migration.
 *
 * Usage:
 *   php tools/migrate-store.php [--data=/var/lib/unit12a/answers.json]
 *                               [--backup=/root/backups/answers.pre-v2.json]
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/../api/bootstrap.php';

function migrationWarn(string $message): void
{
    fwrite(STDERR, $message . "\n");
}

function migrationFail(string $message): never
{
    migrationWarn('migration failed: ' . $message);
    exit(1);
}

$options = getopt('', ['data:', 'backup:', 'help']);
if ($options === false || isset($options['help'])) {
    fwrite(STDOUT, "Usage: php tools/migrate-store.php [--data=FILE] [--backup=FILE]\n");
    exit(isset($options['help']) ? 0 : 1);
}

$sourceFile = isset($options['data']) && is_string($options['data']) && $options['data'] !== ''
    ? $options['data']
    : dataFile();
$requestedBackup = isset($options['backup']) && is_string($options['backup']) && $options['backup'] !== ''
    ? $options['backup']
    : null;

if (!file_exists($sourceFile)) {
    fwrite(STDOUT, "No store exists yet at {$sourceFile}; nothing to migrate.\n");
    exit(0);
}

$lock = openStoreLockAt($sourceFile, LOCK_EX);
try {
    $raw = file_get_contents($sourceFile);
    if ($raw === false) {
        migrationFail('could not read ' . $sourceFile);
    }
    if (trim($raw) === '') {
        fwrite(STDOUT, "Store is empty; nothing to migrate.\n");
        exit(0);
    }
    try {
        $data = json_decode($raw, true, 64, JSON_THROW_ON_ERROR);
    } catch (Throwable $error) {
        migrationFail('source is not valid JSON: ' . $error->getMessage());
    }
    if (!is_array($data) || !isset($data['students']) || !is_array($data['students'])) {
        migrationFail('source is not a recognised submissions store');
    }

    $version = isset($data['version']) && is_int($data['version']) ? $data['version'] : 1;
    if ($version >= API_VERSION) {
        $normalized = normalizeStoreData($data);
        fwrite(STDOUT, "Store is already version " . API_VERSION . ': ' . count($normalized['students']) . " students, "
            . count($normalized['tombstones']) . " tombstones. No changes made.\n");
        exit(0);
    }

    $originalCount = count($data['students']);
    $originalTombstones = $data['tombstones'] ?? [];
    $migrated = $data;
    $migrated['version'] = API_VERSION;

    foreach ($migrated['students'] as $index => $record) {
        if (!is_array($record)) {
            migrationFail('student row ' . $index . ' is not an object');
        }
        $studentId = $record['student_id'] ?? $record['studentId'] ?? $record['id'] ?? null;
        if (!validStudentId($studentId)) {
            migrationFail('student row ' . $index . ' has an invalid student id');
        }
        $unitId = $record['unit_id'] ?? $record['unitId'] ?? LEGACY_UNIT_ID;
        $sessionId = $record['session_id'] ?? $record['sessionId'] ?? DEFAULT_SESSION_ID;
        if (!validSlug($unitId) || !validSlug($sessionId)) {
            migrationFail('student row ' . $index . ' has an invalid unit or session id');
        }
        if (!array_key_exists('id', $migrated['students'][$index])) {
            $migrated['students'][$index]['id'] = $studentId;
        }
        $migrated['students'][$index]['student_id'] = $studentId;
        $migrated['students'][$index]['unit_id'] = $unitId;
        $migrated['students'][$index]['session_id'] = $sessionId;
    }

    $tombstones = [];
    if (is_array($originalTombstones) && $originalTombstones !== [] && array_is_list($originalTombstones)) {
        foreach ($originalTombstones as $index => $tombstone) {
            if (!is_array($tombstone)) {
                migrationFail('tombstone row ' . $index . ' is not an object');
            }
            $studentId = $tombstone['student_id'] ?? $tombstone['studentId'] ?? null;
            $unitId = $tombstone['unit_id'] ?? $tombstone['unitId'] ?? LEGACY_UNIT_ID;
            $sessionId = $tombstone['session_id'] ?? $tombstone['sessionId'] ?? DEFAULT_SESSION_ID;
            $seq = $tombstone['clientSeq'] ?? null;
            if (!validStudentId($studentId) || !validSlug($unitId) || !validSlug($sessionId) || !is_int($seq) || $seq < 0) {
                migrationFail('tombstone row ' . $index . ' is invalid');
            }
            $tombstones[] = [
                'unit_id' => $unitId,
                'session_id' => $sessionId,
                'student_id' => $studentId,
                'clientSeq' => $seq,
            ];
        }
    } elseif (is_array($originalTombstones)) {
        foreach ($originalTombstones as $studentId => $seq) {
            if (!validStudentId((string) $studentId) || !is_int($seq) || $seq < 0) {
                migrationFail('legacy tombstone for ' . (string) $studentId . ' is invalid');
            }
            $tombstones[] = [
                'unit_id' => LEGACY_UNIT_ID,
                'session_id' => DEFAULT_SESSION_ID,
                'student_id' => (string) $studentId,
                'clientSeq' => $seq,
            ];
        }
    } else {
        migrationFail('tombstones must be an object or array');
    }
    $migrated['tombstones'] = $tombstones;

    try {
        $normalized = normalizeStoreData($migrated);
    } catch (Throwable $error) {
        migrationFail('migrated data did not validate: ' . $error->getMessage());
    }
    if (count($normalized['students']) !== $originalCount) {
        migrationFail('refusing to write: migrating would change the number of student rows');
    }

    $backupPath = $requestedBackup;
    if ($backupPath === null) {
        $backupPath = $sourceFile . '.pre-multiunit.' . gmdate('Ymd\THis\Z') . '.bak';
    }
    if (file_exists($backupPath)) {
        migrationFail('backup target already exists; choose a new --backup path: ' . $backupPath);
    }
    $backupDirectory = dirname($backupPath);
    if (!is_dir($backupDirectory) && !mkdir($backupDirectory, 0700, true) && !is_dir($backupDirectory)) {
        migrationFail('could not create backup directory ' . $backupDirectory);
    }
    $written = file_put_contents($backupPath, $raw, LOCK_EX);
    if ($written === false || $written !== strlen($raw)) {
        @unlink($backupPath);
        migrationFail('could not write the complete backup');
    }
    @chmod($backupPath, 0600);
    if (!hash_equals(hash('sha256', $raw), (string) hash_file('sha256', $backupPath))) {
        migrationFail('backup checksum did not match the source; production store was not changed');
    }

    try {
        writeStoreTo($sourceFile, $migrated);
    } catch (Throwable $error) {
        migrationFail('could not write migrated store: ' . $error->getMessage());
    }
    $checkRaw = file_get_contents($sourceFile);
    $check = $checkRaw === false ? null : json_decode($checkRaw, true);
    if (!is_array($check) || ($check['version'] ?? null) !== API_VERSION || count($check['students'] ?? []) !== $originalCount) {
        migrationFail('post-write verification failed; restore from ' . $backupPath);
    }

    fwrite(STDOUT, "Migrated {$originalCount} student row(s) and " . count($tombstones) . " tombstone(s) to store version "
        . API_VERSION . ".\n");
    fwrite(STDOUT, "Backup (byte-for-byte original, SHA-256 " . hash('sha256', $raw) . "): {$backupPath}\n");
} finally {
    closeStoreLock($lock);
}
