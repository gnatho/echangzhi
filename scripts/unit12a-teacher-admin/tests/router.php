<?php
declare(strict_types=1);

// Router used only by the PHP built-in server during the automated tests.
require dirname(__DIR__) . '/api/bootstrap.php';

dispatchRequest();
