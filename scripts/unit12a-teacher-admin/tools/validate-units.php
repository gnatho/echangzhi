<?php
declare(strict_types=1);

/*
 * Validate every unit JSON before deploying it. Exit status 1 means at least
 * one file would be ignored by the API; valid files are listed on stdout.
 *
 * Usage: php tools/validate-units.php [UNITS_DIRECTORY]
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/../api/bootstrap.php';

$directory = $argv[1] ?? unitsDirectory();
$registry = loadUnitRegistry($directory);

foreach ($registry['units'] as $unit) {
    fwrite(STDOUT, sprintf(
        "OK  %-24s items=%-3d maxStudents=%-3d sessions=%d\n",
        $unit['unitId'],
        $unit['totalItems'],
        $unit['maxStudents'],
        count(unitSessions($unit, emptyStore()))
    ));
}

foreach ($registry['errors'] as $file => $messages) {
    foreach ($messages as $message) {
        fwrite(STDERR, "ERR {$file}: {$message}\n");
    }
}

if ($registry['errors'] !== [] || $registry['units'] === []) {
    fwrite(STDERR, "Unit validation failed.\n");
    exit(1);
}

fwrite(STDOUT, "Validated " . count($registry['units']) . " unit file(s) in {$directory}.\n");
exit(0);
