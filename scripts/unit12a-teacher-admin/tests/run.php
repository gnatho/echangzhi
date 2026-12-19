<?php
declare(strict_types=1);

/*
 * End-to-end API tests. Run from any directory:
 *   php tests/run.php
 *
 * The runner starts PHP's built-in HTTP server on a random localhost port,
 * points UNIT_API_* at temporary files, and never reads or writes the real
 * production store.
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require dirname(__DIR__) . '/api/bootstrap.php';

final class TestFailure extends RuntimeException
{
}

final class TestRunner
{
    public int $passed = 0;
    public int $failed = 0;
    /** @var array<int,string> */
    public array $failures = [];
    public string $current = '';

    public function test(string $name, callable $fn): void
    {
        $this->current = $name;
        try {
            $fn($this);
            $this->passed++;
            fwrite(STDOUT, "  PASS  {$name}\n");
        } catch (Throwable $error) {
            $this->failed++;
            $this->failures[] = "{$name}: {$error->getMessage()}";
            fwrite(STDOUT, "  FAIL  {$name}\n        {$error->getMessage()}\n");
        }
    }

    public function ok(bool $condition, string $message): void
    {
        if (!$condition) {
            throw new TestFailure($message);
        }
    }

    public function same(mixed $expected, mixed $actual, string $message = ''): void
    {
        if ($expected !== $actual) {
            $prefix = $message === '' ? '' : $message . ': ';
            throw new TestFailure($prefix . 'expected ' . var_export($expected, true) . ', got ' . var_export($actual, true));
        }
    }

    public function contains(string $needle, string $haystack, string $message = ''): void
    {
        if (!str_contains($haystack, $needle)) {
            $prefix = $message === '' ? '' : $message . ': ';
            throw new TestFailure($prefix . 'missing substring ' . var_export($needle, true));
        }
    }

    public function status(int $expected, array $response, string $label = ''): void
    {
        if ($response['status'] !== $expected) {
            $prefix = $label === '' ? '' : $label . ': ';
            throw new TestFailure($prefix . 'expected HTTP ' . $expected . ', got ' . $response['status']
                . ' body=' . substr((string) $response['body'], 0, 600));
        }
    }
}

function testHttp(string $method, string $path, mixed $body = null, array $headers = [], ?string $auth = null): array
{
    global $testBaseUrl;
    $bodyText = null;
    if ($body !== null) {
        $bodyText = is_string($body) ? $body : json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
    $headerLines = ['Connection: close', 'Accept: application/json'];
    $hasContentType = false;
    foreach ($headers as $header) {
        if (stripos($header, 'Content-Type:') === 0) {
            $hasContentType = true;
        }
        $headerLines[] = $header;
    }
    if ($bodyText !== null && !$hasContentType) {
        $headerLines[] = 'Content-Type: application/json';
    }
    if ($auth !== null) {
        $headerLines[] = 'Authorization: Basic ' . base64_encode($auth);
    }
    $context = stream_context_create([
        'http' => [
            'method' => $method,
            'header' => implode("\r\n", $headerLines),
            'content' => $bodyText ?? '',
            'ignore_errors' => true,
            'follow_location' => 0,
            'timeout' => 15,
            'protocol_version' => 1.1,
        ],
    ]);
    $responseBody = @file_get_contents($testBaseUrl . $path, false, $context);
    $rawHeaders = $http_response_header ?? [];
    if ($rawHeaders === []) {
        throw new TestFailure('No HTTP response for ' . $method . ' ' . $path . ': ' . (error_get_last()['message'] ?? 'unknown'));
    }
    $status = 0;
    $parsedHeaders = [];
    foreach ($rawHeaders as $index => $line) {
        if ($index === 0 && preg_match('#^HTTP/\S+\s+(\d+)#', $line, $matches) === 1) {
            $status = (int) $matches[1];
            continue;
        }
        $position = strpos($line, ':');
        if ($position !== false) {
            $parsedHeaders[strtolower(trim(substr($line, 0, $position)))] = trim(substr($line, $position + 1));
        }
    }
    $decoded = null;
    if ($responseBody !== false && $responseBody !== '') {
        $decoded = json_decode($responseBody, true);
    }
    return [
        'status' => $status,
        'headers' => $parsedHeaders,
        'body' => $responseBody === false ? '' : $responseBody,
        'json' => is_array($decoded) ? $decoded : null,
    ];
}

function testAdminGet(string $path): array
{
    return testHttp('GET', $path, null, [], 'teacher:test-password');
}

function testAdminDelete(string $path): array
{
    return testHttp('DELETE', $path, null, [], 'teacher:test-password');
}

function testResetStore(): void
{
    global $testDataFile;
    file_put_contents($testDataFile, json_encode(emptyStore(), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

function testRunCli(array $command, array $environment = []): array
{
    global $testRoot;
    $descriptors = [
        0 => ['pipe', 'r'],
        1 => ['pipe', 'w'],
        2 => ['pipe', 'w'],
    ];
    $env = array_merge(getenv(), $environment);
    $process = proc_open($command, $descriptors, $pipes, $testRoot, $env);
    if (!is_resource($process)) {
        throw new TestFailure('Could not start CLI process');
    }
    fclose($pipes[0]);
    $stdout = stream_get_contents($pipes[1]);
    $stderr = stream_get_contents($pipes[2]);
    fclose($pipes[1]);
    fclose($pipes[2]);
    $exit = proc_close($process);
    return ['exit' => $exit, 'stdout' => (string) $stdout, 'stderr' => (string) $stderr];
}

function dummyUnitConfig(): array
{
    return [
        'unitId' => 're-l3-u1b',
        'title' => 'Grammar Lab · All Exercise Types',
        'description' => 'Test fixture unit: choice, inline_pill, multi_choice, text, order, open_chips and open_text.',
        'maxStudents' => 30,
        'sessionMaxStudents' => ['small' => 1, 'pair' => 2],
        'sessionLabels' => ['default' => 'Default class', 'small' => 'Small group', 'pair' => 'Pair work'],
        'exercises' => [
            'choice' => [
                'type' => 'choice',
                'label' => 'Choose the form',
                'group' => 'Grammar',
                'part' => 'Part A',
                'items' => [
                    '1' => [
                        'answer' => 'b',
                        'prompt' => 'She ___ to school every day.',
                        'options' => ['a' => 'go', 'b' => 'goes', 'c' => 'went'],
                    ],
                    '2' => ['answer' => 'went', 'expected' => 'went'],
                ],
            ],
            'inline' => [
                'type' => 'inline_pill',
                'label' => 'Inline prepositions',
                'group' => 'Grammar',
                'part' => 'Part A',
                'items' => ['1' => 'in', '2' => 'on'],
            ],
            'multi' => [
                'type' => 'multi_choice',
                'label' => 'Select all that apply',
                'group' => 'Grammar',
                'part' => 'Part B',
                'items' => [
                    '1' => ['a', 'c'],
                    '2' => [
                        'answer' => ['b', 'd'],
                        'prompt' => 'Select the polite requests.',
                        'options' => ['a' => 'One', 'b' => 'Two', 'c' => 'Three', 'd' => 'Four'],
                    ],
                ],
            ],
            'text' => [
                'type' => 'text',
                'label' => 'Gap fill',
                'group' => 'Vocabulary',
                'part' => 'Part A',
                'stripPunctuation' => true,
                'maxLength' => 300,
                'items' => [
                    '1' => ['answer' => ['colour', 'color'], 'expected' => 'colour / color'],
                    '2' => ['answer' => ['took off', 'take off'], 'expected' => 'took off'],
                    '3' => str_repeat('a', 300),
                    '4' => [
                        'answer' => ['socialise', 'socialize'],
                        'expected' => 'socialise / socialize',
                        'stripPunctuation' => false,
                    ],
                ],
            ],
            'order' => [
                'type' => 'order',
                'label' => 'Sentence order',
                'group' => 'Writing',
                'part' => 'Part B',
                'ignorePunctuation' => true,
                'items' => [
                    '1' => ['answer' => 'The quick brown fox jumps over the lazy dog.', 'prompt' => 'Arrange the sentence.'],
                    '2' => ['Today', 'we', 'review', 'the', 'present', 'perfect.'],
                ],
            ],
            'brainstorm' => [
                'type' => 'open_chips',
                'label' => 'Brainstorm',
                'group' => 'Critical Thinking',
                'maxItems' => 20,
                'maxLength' => 100,
            ],
            'keywords' => [
                'type' => 'open_chips',
                'label' => 'Keywords',
                'group' => 'Critical Thinking',
                'maxItems' => 10,
                'maxLength' => 60,
            ],
            'reflection' => [
                'type' => 'open_text',
                'label' => 'Reflection',
                'group' => 'Critical Thinking',
                'maxLength' => 2500,
            ],
            'justification' => [
                'type' => 'open_text',
                'label' => 'Justification',
                'group' => 'Critical Thinking',
                'maxLength' => 500,
            ],
        ],
    ];
}

function allTypesPayload(string $studentId, int $seq, array $overrides = []): array
{
    $payload = [
        'studentId' => $studentId,
        'clientSeq' => $seq,
        'name' => 'All Types Student',
        'sessionId' => 'default',
        'checked' => ['choice' => true, 'inline' => true, 'multi' => true, 'text' => true, 'order' => true],
        'responses' => [
            'choice' => ['1' => 'B', '2' => ' Went '],
            'inline' => ['1' => 'IN', '2' => 'on'],
            'multi' => ['1' => ['c', 'a', 'c'], '2' => ['D', 'b']],
            'text' => [
                '1' => 'Colour!!',
                '2' => '  TAKE   OFF ',
                '3' => str_repeat('a', 300),
                '4' => 'SOCIALISE!',
            ],
            'order' => [
                '1' => '  the   QUICK brown fox jumps over the lazy dog  ',
                '2' => ['today', 'we', 'Review', 'the', 'present', 'perfect'],
            ],
            'brainstorm' => ['idea one', ' idea   two ', 'idea one', ''],
            'keywords' => ['colour', 'grammar'],
            'reflection' => str_repeat('R', 2500),
            'justification' => str_repeat('J', 500),
            // Client-provided scores must be ignored.
            'totalCorrect' => 999,
        ],
        'totalCorrect' => 999,
        'percentage' => 100,
    ];
    foreach ($overrides as $key => $value) {
        $payload[$key] = $value;
    }
    return $payload;
}

function findUnit(array $units, string $unitId): array
{
    foreach ($units as $unit) {
        if (($unit['unitId'] ?? null) === $unitId) {
            return $unit;
        }
    }
    throw new TestFailure('Unit not found in /api/units: ' . $unitId);
}

function sectionByKey(array $student, string $key): array
{
    foreach ($student['sections'] ?? [] as $section) {
        if (($section['key'] ?? null) === $key) {
            return $section;
        }
    }
    throw new TestFailure('Section not found: ' . $key);
}

function openByKey(array $student, string $key): array
{
    foreach ($student['openResponses'] ?? [] as $open) {
        if (($open['key'] ?? null) === $key) {
            return $open;
        }
    }
    throw new TestFailure('Open exercise not found: ' . $key);
}

function removeTree(string $path): void
{
    if (is_dir($path)) {
        $entries = scandir($path);
        if ($entries !== false) {
            foreach ($entries as $entry) {
                if ($entry === '.' || $entry === '..') {
                    continue;
                }
                removeTree($path . DIRECTORY_SEPARATOR . $entry);
            }
        }
        @rmdir($path);
    } elseif (file_exists($path)) {
        @unlink($path);
    }
}

$testRoot = dirname(__DIR__);
$testTemp = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'unit12a-tests-' . bin2hex(random_bytes(5));
$testUnitsDir = $testTemp . DIRECTORY_SEPARATOR . 'units';
$testDataDir = $testTemp . DIRECTORY_SEPARATOR . 'data';
$testDataFile = $testDataDir . DIRECTORY_SEPARATOR . 'answers.json';
$testBaseUrl = '';
$serverProcess = null;
$serverPipes = [];
$testExitCode = 1;

try {
    mkdir($testUnitsDir, 0770, true);
    mkdir($testDataDir, 0770, true);
    copy($testRoot . '/units/re-l3-u12a.json', $testUnitsDir . '/re-l3-u12a.json');
    copy($testRoot . '/units/example-unit.json', $testUnitsDir . '/example-unit.json');
    file_put_contents(
        $testUnitsDir . '/re-l3-u1b.json',
        json_encode(dummyUnitConfig(), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
    );
    testResetStore();

    $probe = stream_socket_server('tcp://127.0.0.1:0', $probeErrno, $probeErrstr);
    if ($probe === false) {
        throw new RuntimeException('Could not reserve a localhost port: ' . $probeErrstr);
    }
    $probeName = stream_socket_get_name($probe, false);
    fclose($probe);
    $port = (int) substr((string) $probeName, strrpos((string) $probeName, ':') + 1);
    $testBaseUrl = 'http://127.0.0.1:' . $port;
    $serverLog = $testTemp . '/server.log';
    $serverProcess = proc_open(
        [PHP_BINARY, '-d', 'display_errors=0', '-d', 'log_errors=1', '-S', '127.0.0.1:' . $port, __DIR__ . '/router.php'],
        [
            0 => ['pipe', 'r'],
            1 => ['file', $serverLog, 'a'],
            2 => ['file', $serverLog, 'a'],
        ],
        $serverPipes,
        $testRoot,
        array_merge(getenv(), [
            'UNIT_API_DATA_FILE' => $testDataFile,
            'UNIT_API_UNITS_DIR' => $testUnitsDir,
            'UNIT_API_ADMIN_USER' => 'teacher',
        ])
    );
    if (!is_resource($serverProcess)) {
        throw new RuntimeException('Could not start PHP built-in server');
    }
    $ready = false;
    for ($attempt = 0; $attempt < 100; $attempt++) {
        usleep(50000);
        try {
            $probeResponse = testHttp('GET', '/api/health');
            if ($probeResponse['status'] === 200) {
                $ready = true;
                break;
            }
        } catch (Throwable $error) {
            // Still starting.
        }
    }
    if (!$ready) {
        throw new RuntimeException('Test server did not become ready. Log: ' . @file_get_contents($serverLog));
    }

    $runner = new TestRunner();
    fwrite(STDOUT, "Unit submissions API tests\n");

    $runner->test('health, config loading, teacher route protection and computed totals', function (TestRunner $t): void {
        $health = testHttp('GET', '/api/health');
        $t->status(200, $health, 'health');
        $t->same(2, $health['json']['version'] ?? null, 'health version');
        $t->ok(($health['json']['unitsConfigured'] ?? 0) >= 3, 'all three unit files should load');
        $t->same(0, $health['json']['configErrors'] ?? null, 'config errors');
        $t->same('re-l3-u12a', $health['json']['legacyUnitId'] ?? null, 'legacy unit id');

        $unauthorizedUnits = testHttp('GET', '/api/units');
        $t->status(401, $unauthorizedUnits, 'units without auth');
        $t->same('unauthorized', $unauthorizedUnits['json']['error'] ?? null, 'unauthorized code');
        $t->status(401, testHttp('GET', '/api/units/re-l3-u12a/submissions'), 'unit list without auth');
        $t->status(401, testHttp('GET', '/api/admin/submissions'), 'legacy admin without auth');

        $units = testAdminGet('/api/units');
        $t->status(200, $units, 'units with auth');
        $legacy = findUnit($units['json']['units'], 're-l3-u12a');
        $t->same(38, $legacy['totalItems'], 'legacy totalItems');
        $t->same(4, $legacy['maxStudents'], 'legacy maxStudents');
        $t->same(1, count($legacy['sessions']), 'legacy session count');
        $dummy = findUnit($units['json']['units'], 're-l3-u1b');
        $t->same(12, $dummy['totalItems'], 'computed dummy totalItems');
        $t->same(30, $dummy['maxStudents'], 'dummy maxStudents');
        $dummySessions = [];
        foreach ($dummy['sessions'] as $session) {
            $dummySessions[$session['sessionId']] = $session;
        }
        $t->same(1, $dummySessions['small']['maxStudents'] ?? null, 'small session cap');
        $t->same(2, $dummySessions['pair']['maxStudents'] ?? null, 'pair session cap');
        $example = findUnit($units['json']['units'], 'example-unit');
        $t->same(11, $example['totalItems'], 'example totalItems computed');
        foreach (['choice', 'inline_pill', 'multi_choice', 'text', 'order', 'open_chips', 'open_text'] as $type) {
            $t->ok(in_array($type, $example['exerciseTypes'], true), 'example should use type ' . $type);
        }

        $empty = testAdminGet('/api/units/re-l3-u12a/submissions');
        $t->status(200, $empty, 'empty unit list');
        $t->same(0, $empty['json']['count'], 'empty count');
        $t->same(38, $empty['json']['totalItems'], 'list totalItems');
        $t->same(4, $empty['json']['maxStudents'], 'list maxStudents');
        $t->same('default', $empty['json']['sessionId'], 'default teacher session');
        $unknown = testAdminGet('/api/units/no-such-unit/submissions');
        $t->status(404, $unknown, 'unknown unit');
        $t->same('unknown_unit', $unknown['json']['error'] ?? null, 'unknown unit code');
        $invalid = testAdminGet('/api/units/Not_A_Slug/submissions');
        $t->status(422, $invalid, 'invalid unit slug');
        $t->same('invalid_unit_id', $invalid['json']['error'] ?? null, 'invalid unit code');
    });

    $runner->test('legacy alias: partial section, update, stale POST/DELETE, clear and revive', function (TestRunner $t): void {
        testResetStore();
        $studentId = 'LegacyStudentId001';
        $payload = [
            'studentId' => $studentId,
            'clientSeq' => 1,
            'name' => '  Legacy   Student ',
            'checked' => ['vocabA' => true],
            'responses' => [
                'vocabA' => ['1' => 'venture', '2' => ' DEMANDING ', '3' => '', '4' => 'wrong'],
                'ctChips' => ['Focus', 'Time', 'Focus'],
                'ctNotes' => "  Hello\nworld  ",
            ],
        ];
        $created = testHttp('POST', '/api/submissions', $payload, ['Origin: https://gnatho.github.io']);
        $t->status(201, $created, 'legacy create');
        $t->same('re-l3-u12a', $created['json']['unitId'] ?? null, 'legacy unit response');
        $t->same('default', $created['json']['sessionId'] ?? null, 'legacy session response');
        $t->same(2, $created['json']['totalCorrect'] ?? null, 'partial section score');
        $t->same(38, $created['json']['totalItems'] ?? null, 'legacy total');
        $t->same(5, $created['json']['checkedItems'] ?? null, 'checked items count');
        $t->same(1, $created['json']['revision'] ?? null, 'revision');

        $admin = testAdminGet('/api/admin/submissions');
        $t->status(200, $admin, 'legacy admin read');
        $t->same(1, $admin['json']['count'] ?? null, 'legacy admin count');
        $t->same('re-l3-u12a', $admin['json']['unitId'] ?? null, 'legacy admin unit id');
        $t->same(4, $admin['json']['maxStudents'] ?? null, 'legacy max');
        $student = $admin['json']['students'][0];
        $t->same('Legacy Student', $student['name'], 'name cleaned');
        $t->same(2, $student['totalCorrect'], 'admin score');
        $t->same(1, $student['checkedSections'], 'checked sections');
        $section = sectionByKey($student, 'vocabA');
        $t->same(true, $section['checked'], 'section checked');
        $t->same(2, $section['score'], 'section score');
        $t->same(5, $section['total'], 'section total');
        $t->same(5, count($section['items']), 'missing items still represented');
        $t->same('1', $section['items'][0]['id'], 'item id remains a string');
        $t->same(true, $section['items'][0]['correct'], 'item 1 correct');
        $t->same('wrong', $section['items'][3]['response'], 'wrong response retained');
        $t->same(false, $section['items'][3]['correct'], 'item 4 wrong');
        $t->same('accumulated', $section['items'][4]['expected'], 'expected answer');
        $t->same(['Focus', 'Time'], $student['reflection']['chips'], 'legacy reflection chips');
        $t->same("Hello\nworld", $student['reflection']['notes'], 'legacy reflection notes');
        $t->same(['Focus', 'Time'], openByKey($student, 'ctChips')['value'], 'generic open chips');
        $t->same("Hello\nworld", openByKey($student, 'ctNotes')['value'], 'generic open text');

        $etag = $admin['headers']['etag'] ?? '';
        $t->ok($etag !== '', 'admin ETag present');
        $notModified = testHttp('GET', '/api/admin/submissions', null, ['If-None-Match: ' . $etag], 'teacher:test-password');
        $t->status(304, $notModified, 'ETag 304');

        $payload['clientSeq'] = 2;
        $payload['name'] = 'Updated Legacy';
        $payload['checked'] = ['vocabA' => true, 'mc' => true];
        $payload['responses'] = [
            'vocabA' => ['1' => 'venture', '2' => 'demanding', '3' => 'internal', '4' => 'familiarize', '5' => 'accumulated'],
            'mc' => ['1' => 'D', '2' => 'c'],
            'ctChips' => ['Focus'],
            'ctNotes' => 'Updated reflection',
        ];
        $updated = testHttp('POST', '/api/submissions', $payload, ['Origin: https://gnatho.github.io']);
        $t->status(200, $updated, 'legacy update');
        $t->same(2, $updated['json']['revision'] ?? null, 'updated revision');
        $t->same(7, $updated['json']['totalCorrect'] ?? null, 'vocabA + partial mc');
        $t->same(10, $updated['json']['checkedItems'] ?? null, 'two checked sections');
        $afterUpdate = testAdminGet('/api/admin/submissions');
        $student = $afterUpdate['json']['students'][0];
        $t->same(7, $student['totalCorrect'], 'admin updated score');
        $t->same(2, sectionByKey($student, 'mc')['score'], 'partial mc score');
        $t->same(false, sectionByKey($student, 'mc')['items'][4]['correct'], 'missing mc item is incorrect');
        $t->same('Updated Legacy', $student['name'], 'updated name');
        $t->same(2, $student['revision'], 'stored revision');
        $t->ok(($afterUpdate['headers']['etag'] ?? '') !== $etag, 'ETag changes after update');

        $stale = testHttp('POST', '/api/submissions', ['studentId' => $studentId, 'clientSeq' => 1, 'name' => 'Stale', 'checked' => ['vocabA' => true], 'responses' => []], ['Origin: https://gnatho.github.io']);
        $t->status(409, $stale, 'stale legacy post');
        $t->same('stale_operation', $stale['json']['error'] ?? null, 'stale error');
        $t->same(2, $stale['json']['currentSeq'] ?? null, 'stale currentSeq');
        $staleDelete = testHttp('DELETE', '/api/submissions/' . $studentId, ['clientSeq' => 1], ['Origin: https://gnatho.github.io']);
        $t->status(409, $staleDelete, 'stale legacy delete');
        $t->same(2, $staleDelete['json']['currentSeq'] ?? null, 'delete stale currentSeq');
        $t->same(1, testAdminGet('/api/admin/submissions')['json']['count'] ?? null, 'stale calls changed nothing');

        $deleted = testHttp('DELETE', '/api/submissions/' . $studentId, ['clientSeq' => 3], ['Origin: https://gnatho.github.io']);
        $t->status(204, $deleted, 'legacy delete');
        $t->same(0, testAdminGet('/api/admin/submissions')['json']['count'] ?? null, 'record removed');
        $staleAfterClear = testHttp('POST', '/api/submissions', ['studentId' => $studentId, 'clientSeq' => 3, 'name' => 'Old', 'checked' => ['vocabA' => true], 'responses' => []], ['Origin: https://gnatho.github.io']);
        $t->status(409, $staleAfterClear, 'post after clear same seq');
        $t->same(3, $staleAfterClear['json']['currentSeq'] ?? null, 'tombstone currentSeq');
        $payload['clientSeq'] = 4;
        $payload['name'] = 'Revived Legacy';
        $payload['checked'] = ['scan' => true, 'pvDef' => true, 'vocabC' => true];
        $payload['responses'] = [
            'scan' => ['1' => 'floating', '2' => 'weightlessness', '3' => 'path', '4' => 'monitor', '5' => 'overheating', '6' => 'jetpack'],
            'pvDef' => ['1' => 'take off', '2' => 'find out', '3' => 'carry out', '4' => 'deal with', '5' => 'go over', '6' => 'pass out', '7' => 'grow up'],
            'vocabC' => ['1' => 'socialise', '2' => 'hospitalised', '3' => 'modernise', '4' => 'popularise'],
        ];
        $revived = testHttp('POST', '/api/submissions', $payload, ['Origin: https://gnatho.github.io']);
        $t->status(201, $revived, 'revive after clear');
        $t->same(17, $revived['json']['totalCorrect'] ?? null, 'Unit 12A accepted variants still score');
        $t->same(1, $revived['json']['revision'] ?? null, 'revived revision resets');

        $unknownDelete = testHttp('DELETE', '/api/submissions/NeverExistedStudent1', ['clientSeq' => 0], ['Origin: https://gnatho.github.io']);
        $t->status(204, $unknownDelete, 'delete nonexistent is clean');
        $t->status(204, testHttp('DELETE', '/api/submissions/NeverExistedStudent1', ['clientSeq' => 0], ['Origin: https://gnatho.github.io']), 'idempotent delete');
        testHttp('DELETE', '/api/submissions/NeverExistedStudent1', ['clientSeq' => 5], ['Origin: https://gnatho.github.io']);
        $staleDeleteUnknown = testHttp('DELETE', '/api/submissions/NeverExistedStudent1', ['clientSeq' => 4], ['Origin: https://gnatho.github.io']);
        $t->status(409, $staleDeleteUnknown, 'stale delete against tombstone');
        $t->same(5, $staleDeleteUnknown['json']['currentSeq'] ?? null, 'unknown delete currentSeq');
    });

    $runner->test('two units with the same studentId share zero state', function (TestRunner $t): void {
        testResetStore();
        $studentId = 'CrossUnitStudent01';
        $a = ['studentId' => $studentId, 'clientSeq' => 1, 'name' => 'Unit A Student', 'checked' => ['mc' => true], 'responses' => ['mc' => ['1' => 'd']]];
        $b = ['studentId' => $studentId, 'clientSeq' => 1, 'name' => 'Unit B Student', 'checked' => ['choice' => true], 'responses' => ['choice' => ['1' => 'b', '2' => 'went']]];
        $t->status(201, testHttp('POST', '/api/units/re-l3-u12a/submissions', $a, ['Origin: https://gnatho.github.io']), 'unit A create');
        $t->status(201, testHttp('POST', '/api/units/re-l3-u1b/submissions', $b, ['Origin: https://gnatho.github.io']), 'unit B create');
        $aLegacy = testHttp('POST', '/api/submissions', $a, ['Origin: https://gnatho.github.io']);
        $t->status(200, $aLegacy, 'legacy alias hits same Unit 12A record');
        $t->same(2, $aLegacy['json']['revision'] ?? null, 'legacy update revision');

        $aAdmin = testAdminGet('/api/units/re-l3-u12a/submissions');
        $bAdmin = testAdminGet('/api/units/re-l3-u1b/submissions');
        $t->same(1, $aAdmin['json']['count'] ?? null, 'unit A count');
        $t->same(1, $bAdmin['json']['count'] ?? null, 'unit B count');
        $t->same('Unit A Student', $aAdmin['json']['students'][0]['name'], 'unit A name');
        $t->same('Unit B Student', $bAdmin['json']['students'][0]['name'], 'unit B name');
        $t->same(1, $bAdmin['json']['students'][0]['revision'], 'unit B revision unaffected');

        $b['clientSeq'] = 2;
        $b['name'] = 'Unit B Updated';
        $t->status(200, testHttp('POST', '/api/units/re-l3-u1b/submissions', $b, ['Origin: https://gnatho.github.io']), 'unit B update');
        $aAdmin2 = testAdminGet('/api/units/re-l3-u12a/submissions');
        $t->same(2, $aAdmin2['json']['students'][0]['revision'], 'unit A revision unaffected');
        $t->same('Unit A Student', $aAdmin2['json']['students'][0]['name'], 'unit A name unaffected');
        $t->same('Unit B Updated', testAdminGet('/api/units/re-l3-u1b/submissions')['json']['students'][0]['name'], 'unit B changed');

        $t->status(204, testHttp('DELETE', '/api/units/re-l3-u12a/submissions/' . $studentId, ['clientSeq' => 2], ['Origin: https://gnatho.github.io']), 'delete unit A');
        $t->same(0, testAdminGet('/api/units/re-l3-u12a/submissions')['json']['count'] ?? null, 'unit A cleared');
        $t->same(1, testAdminGet('/api/units/re-l3-u1b/submissions')['json']['count'] ?? null, 'unit B survives A delete');
        $t->same(0, testAdminGet('/api/admin/submissions')['json']['count'] ?? null, 'legacy admin only reads Unit 12A default, so it is empty after the delete');
        $unknown = testHttp('POST', '/api/units/no-such-unit/submissions', $a, ['Origin: https://gnatho.github.io']);
        $t->status(404, $unknown, 'unknown unit POST');
        $t->same('unknown_unit', $unknown['json']['error'] ?? null, 'unknown unit POST code');
    });

    $runner->test('Unit 12A complete canonical and alternate key scores 38/38', function (TestRunner $t): void {
        testResetStore();
        $payload = [
            'studentId' => 'Unit12AFullScore001',
            'clientSeq' => 1,
            'name' => 'Full Score',
            'checked' => [
                'mc' => true, 'scan' => true, 'pvDef' => true, 'pvComp' => true,
                'vocabA' => true, 'vocabB' => true, 'vocabC' => true,
            ],
            'responses' => [
                'mc' => ['1' => 'D', '2' => 'c', '3' => 'C', '4' => 'b', '5' => 'A'],
                'scan' => ['1' => 'floating', '2' => 'weightlessness', '3' => 'route', '4' => 'monitor', '5' => 'overheat', '6' => 'jetpack'],
                'pvDef' => ['1' => 'take off', '2' => 'find out', '3' => 'carry out', '4' => 'deal with', '5' => 'go over', '6' => 'pass out', '7' => 'grow up'],
                'pvComp' => ['1' => 'IN', '2' => 'with', '3' => 'off', '4' => 'on', '5' => 'up', '6' => 'UP'],
                'vocabA' => ['1' => 'venture', '2' => 'demanding', '3' => 'internal', '4' => 'familiarize', '5' => 'accumulated'],
                'vocabB' => ['1' => 'impressive', '2' => 'pioneer', '3' => 'detached', '4' => 'concerns', '5' => 'consciousness'],
                'vocabC' => ['1' => 'socialise', '2' => 'hospitalised', '3' => 'modernise', '4' => 'popularise'],
                'ctChips' => ['Reflection idea'],
                'ctNotes' => 'A full-score reflection.',
            ],
        ];
        $created = testHttp('POST', '/api/units/re-l3-u12a/submissions', $payload, ['Origin: https://gnatho.github.io']);
        $t->status(201, $created, 'full Unit 12A submission');
        $t->same(38, $created['json']['totalCorrect'] ?? null, 'all 38 canonical/alternate answers accepted');
        $t->same(38, $created['json']['totalItems'] ?? null, 'Unit 12A total remains 38');
        $t->same(38, $created['json']['checkedItems'] ?? null, 'all graded items checked');
        $student = testAdminGet('/api/units/re-l3-u12a/submissions')['json']['students'][0];
        $t->same(100, $student['percentage'], 'full unit percentage');
        foreach (['mc', 'scan', 'pvDef', 'pvComp', 'vocabA', 'vocabB', 'vocabC'] as $key) {
            $section = sectionByKey($student, $key);
            $t->same($section['total'], $section['score'], $key . ' full section score');
        }
        $t->same('Critical Thinking', openByKey($student, 'ctChips')['label'], 'legacy critical-thinking label');
        $t->same('Reflection idea', $student['reflection']['chips'][0], 'legacy reflection alias still populated');
        $t->same(1000, openByKey($student, 'ctNotes')['maxLength'], 'Unit 12A notes cap preserved');
    });

    $runner->test('session isolation, higher caps, class_full and slot freeing', function (TestRunner $t): void {
        testResetStore();
        $minimal = static function (string $studentId, string $name, string $sessionId, int $seq = 1): array {
            return [
                'studentId' => $studentId,
                'clientSeq' => $seq,
                'name' => $name,
                'sessionId' => $sessionId,
                'checked' => ['choice' => true],
                'responses' => ['choice' => ['1' => 'b', '2' => 'went']],
            ];
        };
        $post = static function (array $payload) {
            return testHttp('POST', '/api/units/re-l3-u1b/submissions', $payload, ['Origin: https://gnatho.github.io']);
        };
        for ($i = 1; $i <= 5; $i++) {
            $t->status(201, $post($minimal('DefaultStudent00' . $i, 'Default ' . $i, 'default')), 'default student ' . $i);
        }
        $t->same(5, testAdminGet('/api/units/re-l3-u1b/submissions')['json']['count'] ?? null, 'default has five, more than old four cap');

        $t->status(201, $post($minimal('SharedStudentSmall1', 'Shared Small', 'small')), 'small first');
        $full = $post($minimal('SmallSecondStudent01', 'Small Second', 'small'));
        $t->status(409, $full, 'small second is full');
        $t->same('class_full', $full['json']['error'] ?? null, 'class_full code');
        $t->same(1, $full['json']['maxStudents'] ?? null, 'class_full maxStudents');
        $t->same('small', $full['json']['sessionId'] ?? null, 'class_full session');
        $t->status(200, $post($minimal('SharedStudentSmall1', 'Shared Small Updated', 'small', 2)), 'existing student update in full session');

        $t->status(201, $post($minimal('SharedStudentSmall1', 'Shared Default', 'default')), 'same id in another session');
        $t->status(204, testHttp('DELETE', '/api/units/re-l3-u1b/submissions/SharedStudentSmall1?session=small', ['clientSeq' => 3], ['Origin: https://gnatho.github.io']), 'delete only small session');
        $smallAfterDelete = testAdminGet('/api/units/re-l3-u1b/submissions?session=small');
        $t->same(0, $smallAfterDelete['json']['count'] ?? null, 'small freed');
        $defaultAfterDelete = testAdminGet('/api/units/re-l3-u1b/submissions?session=default');
        $t->same(6, $defaultAfterDelete['json']['count'] ?? null, 'default copy survived small delete');
        $names = array_column($defaultAfterDelete['json']['students'], 'name');
        $t->ok(in_array('Shared Default', $names, true), 'same id default record intact');
        $t->status(201, $post($minimal('SmallSecondStudent01', 'Small Second', 'small')), 'class full clears after delete');

        $t->status(201, $post($minimal('PairStudent0000001', 'Pair One', 'pair')), 'pair one');
        $t->status(201, $post($minimal('PairStudent0000002', 'Pair Two', 'pair')), 'pair two');
        $pairFull = $post($minimal('PairStudent0000003', 'Pair Three', 'pair'));
        $t->status(409, $pairFull, 'pair third is full');
        $t->same(2, $pairFull['json']['maxStudents'] ?? null, 'pair cap');
        $t->status(204, testHttp('DELETE', '/api/units/re-l3-u1b/submissions/PairStudent0000001?session=pair', ['clientSeq' => 2], ['Origin: https://gnatho.github.io']), 'free pair slot');
        $t->status(201, $post($minimal('PairStudent0000003', 'Pair Three', 'pair')), 'awaiting student retries into freed slot');
        $t->same(2, testAdminGet('/api/units/re-l3-u1b/submissions?session=pair')['json']['count'] ?? null, 'pair count back to two');

        $all = testAdminGet('/api/units/re-l3-u1b/submissions?session=*');
        $t->status(200, $all, 'all sessions');
        $t->same(9, $all['json']['count'] ?? null, 'all sessions count');
        $t->same(6, count(array_filter($all['json']['students'], static fn(array $s): bool => $s['sessionId'] === 'default')), 'default count in all');
        $t->same(1, testAdminGet('/api/units/re-l3-u1b/submissions?session=small')['json']['count'] ?? null, 'filter small');
        $t->same(0, testAdminGet('/api/admin/submissions')['json']['count'] ?? null, 'legacy admin stays on legacy default');
        $summary = findUnit(testAdminGet('/api/units')['json']['units'], 're-l3-u1b');
        $t->same(9, $summary['count'], 'unit summary total');
        $summarySessions = [];
        foreach ($summary['sessions'] as $session) {
            $summarySessions[$session['sessionId']] = $session;
        }
        $t->same(6, $summarySessions['default']['count'], 'summary default count');
        $t->same(1, $summarySessions['small']['count'], 'summary small count');
        $t->same(2, $summarySessions['pair']['count'], 'summary pair count');

        for ($i = 1; $i <= 4; $i++) {
            $legacyPayload = $minimal('LegacyCapStudent0' . $i, 'Legacy Cap ' . $i, 'default');
            $legacyPayload['checked'] = ['vocabA' => true];
            $legacyPayload['responses'] = ['vocabA' => ['1' => 'venture']];
            $t->status(201, testHttp('POST', '/api/units/re-l3-u12a/submissions', $legacyPayload, ['Origin: https://gnatho.github.io']), 'Unit 12A cap student ' . $i);
        }
        $fifthPayload = $minimal('FifthLegacyStudent01', 'Fifth', 'default');
        $fifthPayload['checked'] = ['vocabA' => true];
        $fifthPayload['responses'] = ['vocabA' => ['1' => 'venture']];
        $legacyFull = testHttp('POST', '/api/units/re-l3-u12a/submissions', $fifthPayload, ['Origin: https://gnatho.github.io']);
        $t->status(409, $legacyFull, 'Unit 12A fifth student full');
        $t->same(4, $legacyFull['json']['maxStudents'] ?? null, 'Unit 12A cap remains four');
    });

    $runner->test('all exercise types, unordered sets, UK/US variants and long text at maxLength', function (TestRunner $t): void {
        testResetStore();
        $studentId = 'AllTypesStudent0001';
        $payload = allTypesPayload($studentId, 1);
        $created = testHttp('POST', '/api/units/re-l3-u1b/submissions', $payload, ['Origin: https://gnatho.github.io']);
        $t->status(201, $created, 'all-types create');
        $t->same(11, $created['json']['totalCorrect'] ?? null, 'server score ignores client score');
        $t->same(12, $created['json']['totalItems'] ?? null, 'all-types total');
        $admin = testAdminGet('/api/units/re-l3-u1b/submissions');
        $student = $admin['json']['students'][0];
        $t->same(11, $student['totalCorrect'], 'admin all-types score');
        $t->same(92, $student['percentage'], 'percentage rounds to 92');
        $t->same(12, $student['checkedItems'], 'all graded items counted');
        foreach (['choice' => 2, 'inline' => 2, 'multi' => 2, 'text' => 3, 'order' => 2] as $key => $expectedScore) {
            $section = sectionByKey($student, $key);
            $t->same($expectedScore, $section['score'], $key . ' score');
            $t->same(true, $section['checked'], $key . ' checked');
        }
        $text = sectionByKey($student, 'text');
        $t->same(true, $text['items'][0]['correct'], 'colour with punctuation is accepted');
        $t->same(true, $text['items'][1]['correct'], 'whitespace/case normalization');
        $t->same(true, $text['items'][2]['correct'], '300-char accepted answer at maxLength');
        $t->same(false, $text['items'][3]['correct'], 'per-item stripPunctuation override');
        $multi = sectionByKey($student, 'multi');
        $t->same(['c', 'a'], $multi['items'][0]['response'], 'multi response stored as cleaned array');
        $t->same(true, $multi['items'][1]['correct'], 'unordered set match with uppercase/reversed order');
        $order = sectionByKey($student, 'order');
        $t->same(true, $order['items'][0]['correct'], 'order string normalization');
        $t->same(true, $order['items'][1]['correct'], 'order array normalization and punctuation ignore');
        $t->same(['today', 'we', 'Review', 'the', 'present', 'perfect'], $order['items'][1]['response'], 'order array preserved');
        $t->same(['idea one', 'idea two'], openByKey($student, 'brainstorm')['value'], 'first open_chips key');
        $t->same(['colour', 'grammar'], openByKey($student, 'keywords')['value'], 'second open_chips key');
        $t->same(2500, strlen(openByKey($student, 'reflection')['value']), 'open_text at 2500');
        $t->same(500, strlen(openByKey($student, 'justification')['value']), 'second open_text at 500');

        $us = allTypesPayload('UsVariantStudent001', 1, [
            'name' => 'US Variant',
            'checked' => ['text' => true],
            'responses' => [
                'text' => [
                    '1' => 'color.',
                    '2' => 'take off',
                    '3' => str_repeat('a', 300),
                    '4' => 'socialize',
                ],
                'reflection' => 'short',
            ],
        ]);
        unset($us['responses']['choice'], $us['responses']['inline'], $us['responses']['multi'], $us['responses']['order']);
        unset($us['responses']['brainstorm'], $us['responses']['keywords'], $us['responses']['justification']);
        $usResult = testHttp('POST', '/api/units/re-l3-u1b/submissions', $us, ['Origin: https://gnatho.github.io']);
        $t->status(201, $usResult, 'US variants student');
        $t->same(4, $usResult['json']['totalCorrect'] ?? null, 'US spelling variants all accepted');
        $usStudent = testAdminGet('/api/units/re-l3-u1b/submissions')['json']['students'][1];
        $t->same(true, sectionByKey($usStudent, 'text')['items'][0]['correct'], 'US color accepted');

        $tooLongText = allTypesPayload('TooLongTextStudent01', 1, [
            'name' => 'Too Long Text',
            'checked' => ['text' => true],
            'responses' => ['text' => ['1' => 'colour', '2' => 'take off', '3' => str_repeat('a', 301), '4' => 'socialize']],
        ]);
        $tooLongTextResult = testHttp('POST', '/api/units/re-l3-u1b/submissions', $tooLongText, ['Origin: https://gnatho.github.io']);
        $t->status(422, $tooLongTextResult, 'graded maxLength enforced');
        $t->same('invalid_payload', $tooLongTextResult['json']['error'] ?? null, 'graded maxLength error');
        $t->same('response_too_long', $tooLongTextResult['json']['reason'] ?? null, 'graded maxLength reason');
        $t->same(300, $tooLongTextResult['json']['maxLength'] ?? null, 'graded maxLength reported');

        $tooLongOpen = allTypesPayload('TooLongOpenStudent01', 1, [
            'name' => 'Too Long Open',
            'checked' => ['choice' => true],
            'responses' => [
                'choice' => ['1' => 'b', '2' => 'went'],
                'reflection' => str_repeat('R', 2501),
            ],
        ]);
        $tooLongOpenResult = testHttp('POST', '/api/units/re-l3-u1b/submissions', $tooLongOpen, ['Origin: https://gnatho.github.io']);
        $t->status(422, $tooLongOpenResult, 'open_text maxLength enforced');
        $t->same('invalid_payload', $tooLongOpenResult['json']['error'] ?? null, 'open maxLength error');
        $t->same('response_too_long', $tooLongOpenResult['json']['reason'] ?? null, 'open maxLength reason');
        $t->same(2500, $tooLongOpenResult['json']['maxLength'] ?? null, 'open maxLength reported');
        $t->same(2, testAdminGet('/api/units/re-l3-u1b/submissions')['json']['count'] ?? null, 'rejected writes left no records');
    });

    $runner->test('structured errors, body limit, CORS and CSV export', function (TestRunner $t): void {
        testResetStore();
        $origin = ['Origin: https://gnatho.github.io'];
        $valid = allTypesPayload('ErrorsStudent000001', 1, [
            'name' => '=2+2',
            'sessionId' => 'default',
        ]);
        $invalidJson = testHttp('POST', '/api/units/re-l3-u1b/submissions', '{bad', ['Origin: https://gnatho.github.io', 'Content-Type: application/json']);
        $t->status(400, $invalidJson, 'invalid JSON');
        $t->same('invalid_payload', $invalidJson['json']['error'] ?? null, 'invalid JSON code');
        $t->same('invalid_json', $invalidJson['json']['reason'] ?? null, 'invalid JSON reason');
        $arrayBody = testHttp('POST', '/api/units/re-l3-u1b/submissions', '[]', $origin);
        $t->status(400, $arrayBody, 'non-object JSON');
        $t->same('not_an_object', $arrayBody['json']['reason'] ?? null, 'non-object reason');

        $missingName = $valid;
        unset($missingName['name']);
        $r = testHttp('POST', '/api/units/re-l3-u1b/submissions', $missingName, $origin);
        $t->status(422, $r, 'name required');
        $t->same('name_required', $r['json']['error'] ?? null, 'name required code');
        $longName = $valid;
        $longName['name'] = str_repeat('N', 51);
        $r = testHttp('POST', '/api/units/re-l3-u1b/submissions', $longName, $origin);
        $t->status(422, $r, 'name invalid');
        $t->same('invalid_name', $r['json']['error'] ?? null, 'invalid name code');
        $badStudent = $valid;
        $badStudent['studentId'] = 'short';
        $r = testHttp('POST', '/api/units/re-l3-u1b/submissions', $badStudent, $origin);
        $t->status(422, $r, 'student id invalid');
        $t->same('invalid_student_id', $r['json']['error'] ?? null, 'student id code');
        $badSeq = $valid;
        $badSeq['clientSeq'] = -1;
        $r = testHttp('POST', '/api/units/re-l3-u1b/submissions', $badSeq, $origin);
        $t->status(422, $r, 'client seq invalid');
        $t->same('invalid_client_seq', $r['json']['error'] ?? null, 'client seq code');
        $badSession = $valid;
        $badSession['sessionId'] = 'Bad Session!';
        $r = testHttp('POST', '/api/units/re-l3-u1b/submissions', $badSession, $origin);
        $t->status(422, $r, 'session invalid');
        $t->same('invalid_session_id', $r['json']['error'] ?? null, 'session invalid code');
        $noChecked = $valid;
        $noChecked['checked'] = [];
        $r = testHttp('POST', '/api/units/re-l3-u1b/submissions', $noChecked, $origin);
        $t->status(422, $r, 'no checked sections');
        $t->same('no_checked_answers', $r['json']['error'] ?? null, 'no checked code');

        $badShape = $valid;
        $badShape['studentId'] = 'ErrorsStudent000002';
        $badShape['responses']['choice'] = 'not-an-object';
        $r = testHttp('POST', '/api/units/re-l3-u1b/submissions', $badShape, $origin);
        $t->status(422, $r, 'section response wrong shape');
        $t->same('invalid_payload', $r['json']['error'] ?? null, 'invalid payload code');
        $t->same('section_response_must_be_object', $r['json']['reason'] ?? null, 'invalid payload reason');
        $badType = $valid;
        $badType['studentId'] = 'ErrorsStudent000003';
        $badType['responses']['choice']['1'] = 42;
        $r = testHttp('POST', '/api/units/re-l3-u1b/submissions', $badType, $origin);
        $t->status(422, $r, 'item response wrong type');
        $t->same('invalid_payload', $r['json']['error'] ?? null, 'item invalid payload');
        $t->same('response_must_be_string', $r['json']['reason'] ?? null, 'item invalid reason');
        $t->same('1', $r['json']['item'] ?? null, 'item id in error');

        $huge = $valid;
        $huge['studentId'] = 'HugeStudent00000001';
        $huge['responses']['reflection'] = str_repeat('x', 33000);
        $r = testHttp('POST', '/api/units/re-l3-u1b/submissions', $huge, $origin);
        $t->status(413, $r, 'oversize request');
        $t->same('body_too_large', $r['json']['error'] ?? null, 'oversize code');

        $evil = testHttp('POST', '/api/units/re-l3-u1b/submissions', $valid, ['Origin: https://evil.example']);
        $t->status(403, $evil, 'evil origin post');
        $t->same('origin_not_allowed', $evil['json']['error'] ?? null, 'origin code');
        $preflight = testHttp('OPTIONS', '/api/units/re-l3-u1b/submissions', null, ['Origin: https://gnatho.github.io', 'Access-Control-Request-Method: POST']);
        $t->status(204, $preflight, 'allowed preflight');
        $t->same('https://gnatho.github.io', $preflight['headers']['access-control-allow-origin'] ?? null, 'preflight allow origin');
        $t->contains('POST', $preflight['headers']['access-control-allow-methods'] ?? '', 'preflight methods');
        $t->status(403, testHttp('OPTIONS', '/api/units/re-l3-u1b/submissions', null, ['Origin: https://evil.example']), 'evil preflight');

        $t->status(422, testHttp('POST', '/api/units/Bad%20Unit/submissions', $valid, $origin), 'invalid path slug');
        $t->status(404, testHttp('POST', '/api/units/no-such-unit/submissions', $valid, $origin), 'unknown unit');
        $t->status(404, testHttp('GET', '/api/nope'), 'missing route');

        $t->status(201, testHttp('POST', '/api/units/re-l3-u1b/submissions', array_merge($valid, ['studentId' => 'CsvExportStudent001']), $origin), 'create CSV row');
        $csvNoAuth = testHttp('GET', '/api/units/re-l3-u1b/export.csv?session=default');
        $t->status(401, $csvNoAuth, 'CSV requires teacher auth');
        $csv = testAdminGet('/api/units/re-l3-u1b/export.csv?session=default');
        $t->status(200, $csv, 'CSV export');
        $t->contains('text/csv', $csv['headers']['content-type'] ?? '', 'CSV content type');
        $t->contains('unitId,sessionId,studentId,name,totalCorrect', $csv['body'], 'CSV header');
        $t->contains("'=2+2", $csv['body'], 'CSV formula neutralization');
        $t->contains('choice.1.response', $csv['body'], 'CSV graded column');
        $t->contains('reflection.text', $csv['body'], 'CSV open text column');
        $legacyCsv = testAdminGet('/api/admin/export.csv');
        $t->status(200, $legacyCsv, 'legacy CSV export alias');
        $t->contains('re-l3-u12a-default.csv', $legacyCsv['headers']['content-disposition'] ?? '', 'legacy CSV filename');
    });

    $runner->test('automatic unit reload, invalid-config isolation and validation CLI', function (TestRunner $t): void {
        global $testUnitsDir, $testRoot;
        $latePath = $testUnitsDir . '/late-unit.json';
        $late = [
            'unitId' => 'late-unit',
            'title' => 'Late Added Unit',
            'maxStudents' => 2,
            'exercises' => [
                'quick' => ['type' => 'choice', 'label' => 'Quick check', 'items' => ['1' => 'yes']],
            ],
        ];
        file_put_contents($latePath, json_encode($late, JSON_PRETTY_PRINT));
        $units = testAdminGet('/api/units');
        $t->status(200, $units, 'units after drop-in');
        $lateUnit = findUnit($units['json']['units'], 'late-unit');
        $t->same(1, $lateUnit['totalItems'], 'late unit total');
        $payload = ['studentId' => 'LateUnitStudent0001', 'clientSeq' => 1, 'name' => 'Late', 'checked' => ['quick' => true], 'responses' => ['quick' => ['1' => 'YES']]];
        $t->status(201, testHttp('POST', '/api/units/late-unit/submissions', $payload, ['Origin: https://gnatho.github.io']), 'post to late unit without restart');

        $late['title'] = 'Late Added Unit Renamed';
        file_put_contents($latePath, json_encode($late, JSON_PRETTY_PRINT));
        $t->same('Late Added Unit Renamed', findUnit(testAdminGet('/api/units')['json']['units'], 'late-unit')['title'], 'modified config seen immediately');

        file_put_contents($testUnitsDir . '/bad-unit.json', '{"unitId":"bad-unit","title":');
        $unitsWithBad = testAdminGet('/api/units');
        $t->status(200, $unitsWithBad, 'invalid file does not take down API');
        $t->same(1, $unitsWithBad['json']['configErrors'] ?? null, 'bad config counted');
        $ids = array_column($unitsWithBad['json']['units'], 'unitId');
        $t->ok(!in_array('bad-unit', $ids, true), 'bad unit is omitted');
        $t->status(404, testAdminGet('/api/units/bad-unit/submissions'), 'bad unit not routable');
        $t->same(1, testHttp('GET', '/api/health')['json']['configErrors'] ?? null, 'health reports config error count');

        $validation = testRunCli([PHP_BINARY, $testRoot . '/tools/validate-units.php', $testUnitsDir]);
        $t->same(1, $validation['exit'], 'validation CLI fails on bad file');
        $t->contains('bad-unit.json', $validation['stderr'], 'validation CLI names bad file');
        unlink($testUnitsDir . '/bad-unit.json');
        $validation = testRunCli([PHP_BINARY, $testRoot . '/tools/validate-units.php', $testUnitsDir]);
        $t->same(0, $validation['exit'], 'validation CLI passes after removal: ' . $validation['stderr']);
        $t->same(0, testHttp('GET', '/api/health')['json']['configErrors'] ?? null, 'config error count clears');
    });

    $runner->test('v1 to v2 migration preserves rows, scores, clientSeq, timestamps and makes a verified backup', function (TestRunner $t): void {
        global $testTemp, $testRoot;
        $migrationDir = $testTemp . '/migration';
        mkdir($migrationDir, 0770, true);
        $source = $migrationDir . '/answers.json';
        $backup = $migrationDir . '/answers.before.json';
        $legacy = [
            'version' => 1,
            'legacyNote' => 'preserve top-level fields',
            'students' => [
                [
                    'id' => 'MigrationStudent01',
                    'name' => 'Migration One',
                    'checked' => ['vocabA' => true, 'vocabC' => true],
                    'responses' => [
                        'vocabA' => ['1' => 'venture', '2' => 'demanding'],
                        'vocabC' => ['1' => 'socialise'],
                        'ctChips' => ['Focus'],
                        'ctNotes' => 'Old note',
                    ],
                    'clientSeq' => 7,
                    'createdAt' => '2026-01-02T03:04:05Z',
                    'updatedAt' => '2026-01-02T03:05:06Z',
                    'revision' => 3,
                    'extra' => 'preserve unknown row field',
                ],
                [
                    'id' => 'MigrationStudent02',
                    'name' => 'Migration Two',
                    'checked' => ['mc' => true],
                    'responses' => ['mc' => ['1' => 'D', '2' => 'wrong']],
                    'clientSeq' => 2,
                    'createdAt' => '2026-01-03T03:04:05Z',
                    'updatedAt' => '2026-01-03T03:05:06Z',
                    'revision' => 1,
                ],
            ],
            'tombstones' => ['TombstonedStudent1' => 9],
        ];
        $originalText = json_encode($legacy, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        file_put_contents($source, $originalText);
        $originalHash = hash('sha256', $originalText);

        $run = testRunCli([PHP_BINARY, $testRoot . '/tools/migrate-store.php', '--data=' . $source, '--backup=' . $backup]);
        $t->same(0, $run['exit'], 'migration exit: ' . $run['stderr'] . $run['stdout']);
        $t->ok(is_file($backup), 'backup exists');
        $t->same($originalHash, hash_file('sha256', $backup), 'backup byte-for-byte original');
        $t->contains('Migrated 2 student row', $run['stdout'], 'migration summary');
        $migratedRaw = file_get_contents($source);
        $migrated = json_decode($migratedRaw, true);
        $t->same(2, $migrated['version'] ?? null, 'store version 2');
        $t->same('preserve top-level fields', $migrated['legacyNote'] ?? null, 'top-level fields preserved');
        $t->same(2, count($migrated['students']), 'row count preserved');
        $one = $migrated['students'][0];
        $t->same('MigrationStudent01', $one['id'] ?? null, 'legacy id preserved');
        $t->same('MigrationStudent01', $one['student_id'] ?? null, 'student_id added');
        $t->same('re-l3-u12a', $one['unit_id'] ?? null, 'unit_id added as legacy default');
        $t->same('default', $one['session_id'] ?? null, 'session_id added as default');
        $t->same(7, $one['clientSeq'] ?? null, 'clientSeq preserved');
        $t->same(3, $one['revision'] ?? null, 'revision preserved');
        $t->same('2026-01-02T03:04:05Z', $one['createdAt'] ?? null, 'createdAt preserved');
        $t->same('2026-01-02T03:05:06Z', $one['updatedAt'] ?? null, 'updatedAt preserved');
        $t->same($legacy['students'][0]['checked'], $one['checked'], 'checked preserved');
        $t->same($legacy['students'][0]['responses'], $one['responses'], 'responses preserved');
        $t->same('preserve unknown row field', $one['extra'] ?? null, 'unknown row field preserved');
        $t->same(1, count($migrated['tombstones']), 'tombstone migrated');
        $tombstone = $migrated['tombstones'][0];
        $t->same('re-l3-u12a', $tombstone['unit_id'] ?? null, 'tombstone unit');
        $t->same('default', $tombstone['session_id'] ?? null, 'tombstone session');
        $t->same('TombstonedStudent1', $tombstone['student_id'] ?? null, 'tombstone student id');
        $t->same(9, $tombstone['clientSeq'] ?? null, 'tombstone seq');

        $registry = loadUnitRegistry($testRoot . '/units');
        $unit = $registry['units']['re-l3-u12a'];
        $evaluationOne = evaluateRecord(normalizeStoreData($migrated)['students'][0], $unit);
        $evaluationTwo = evaluateRecord(normalizeStoreData($migrated)['students'][1], $unit);
        $t->same(3, $evaluationOne['totalCorrect'], 'migrated row one score');
        $t->same(9, $evaluationOne['checkedItems'], 'migrated row one checked items');
        $t->same(2, $evaluationOne['checkedSections'], 'migrated row one checked sections');
        $t->same(['Focus'], $evaluationOne['reflection']['chips'], 'migrated reflection chips');
        $t->same('Old note', $evaluationOne['reflection']['notes'], 'migrated reflection notes');
        $t->same(1, $evaluationTwo['totalCorrect'], 'migrated row two score');

        $beforeSecond = hash('sha256', $migratedRaw);
        $second = testRunCli([PHP_BINARY, $testRoot . '/tools/migrate-store.php', '--data=' . $source]);
        $t->same(0, $second['exit'], 'second migration exits cleanly');
        $t->contains('already version 2', $second['stdout'], 'second migration no-op');
        $t->same($beforeSecond, hash_file('sha256', $source), 'second migration does not rewrite');
        $t->same($originalHash, hash_file('sha256', $backup), 'backup remains unchanged');
    });

    fwrite(STDOUT, "\n{$runner->passed} passed, {$runner->failed} failed\n");
    if ($runner->failed > 0) {
        fwrite(STDERR, "\nFAILURES:\n - " . implode("\n - ", $runner->failures) . "\n");
    }
    $testExitCode = $runner->failed > 0 ? 1 : 0;
} finally {
    if (is_resource($serverProcess)) {
        proc_terminate($serverProcess);
        foreach ($serverPipes as $pipe) {
            if (is_resource($pipe)) {
                fclose($pipe);
            }
        }
        proc_close($serverProcess);
    }
    if (isset($testTemp)) {
        removeTree($testTemp);
    }
}
exit($testExitCode);
