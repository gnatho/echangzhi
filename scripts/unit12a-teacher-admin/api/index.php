<?php
declare(strict_types=1);

/*
 * Public entrypoint used by PHP-FPM. All implementation lives in
 * bootstrap.php so CLI tools and tests can reuse the exact same functions.
 */

require __DIR__ . '/bootstrap.php';

dispatchRequest();
