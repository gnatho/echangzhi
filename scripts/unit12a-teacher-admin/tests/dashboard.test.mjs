/*
 * Headless-Chrome safety/rendering test for the teacher dashboard.
 *
 * It serves admin/index.html with a mocked fetch (no backend/auth needed),
 * injects hostile student/config strings, and verifies through the dumped DOM
 * that every value was escaped and that the generic sections, open responses
 * and common-mistakes panel rendered.
 *
 * Run: node tests/dashboard.test.mjs
 * Set CHROME_PATH to override browser discovery. If no Chrome/Chromium is
 * installed, the test reports SKIP and exits successfully.
 */

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const adminDir = path.join(root, 'admin');
const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'unit-dashboard-chrome-'));

const unitsFixture = {
  ok: true,
  units: [
    {
      unitId: 're-l3-u12a',
      title: '<img src=x onerror="window.__xss=101">Unit title',
      description: '<script>window.__xss=102</script> description',
      totalItems: 2,
      maxStudents: 4,
      exerciseTypes: ['choice', 'open_chips', 'open_text'],
      count: 1,
      sessions: [
        { sessionId: 'default', label: '<img src=x onerror="window.__xss=103">Default', maxStudents: 4, count: 1 },
        { sessionId: 'second', label: 'Second session', maxStudents: 10, count: 0 }
      ]
    },
    {
      unitId: 'other-unit',
      title: 'Other unit',
      description: 'Not selected',
      totalItems: 3,
      maxStudents: 30,
      exerciseTypes: ['text'],
      count: 0,
      sessions: [{ sessionId: 'default', label: 'Default class', maxStudents: 30, count: 0 }]
    }
  ],
  count: 2,
  configErrors: 0,
  serverTime: '2026-12-19T15:00:00Z'
};

const submissionsFixture = {
  ok: true,
  unitId: 're-l3-u12a',
  unit: {
    unitId: 're-l3-u12a',
    title: unitsFixture.units[0].title,
    description: unitsFixture.units[0].description,
    totalItems: 2,
    maxStudents: 4
  },
  sessionId: 'default',
  students: [
    {
      id: 'student1234567890',
      studentId: 'student1234567890',
      unitId: 're-l3-u12a',
      sessionId: 'default',
      name: '<img src=x onerror="window.__xss=1">Student',
      clientSeq: 1,
      createdAt: '2026-12-19T15:00:00Z',
      updatedAt: '2026-12-19T15:00:01Z',
      revision: 1,
      totalCorrect: 1,
      totalItems: 2,
      checkedItems: 2,
      checkedSections: 1,
      percentage: 50,
      sections: [
        {
          key: 'choice',
          label: '<img src=x onerror="window.__xss=2">Choice',
          group: '<svg onload="window.__xss=3">Group</svg>',
          part: '<img src=x onerror="window.__xss=4">Part',
          type: 'choice',
          total: 2,
          checked: true,
          score: 1,
          items: [
            {
              id: '1',
              type: 'choice',
              response: '<img src=x onerror="window.__xss=5">',
              correct: false,
              expected: 'a',
              expectedTokens: ['a'],
              prompt: '<img src=x onerror="window.__xss=6">Prompt',
              options: { a: '<svg onload="window.__xss=7">Option A</svg>', b: 'Option B' }
            },
            {
              id: '2',
              type: 'choice',
              response: 'b',
              correct: true,
              expected: 'b',
              expectedTokens: ['b'],
              prompt: 'Second prompt',
              options: { a: 'Option A', b: 'Option B' }
            }
          ]
        }
      ],
      openResponses: [
        {
          key: 'brainstorm',
          type: 'open_chips',
          graded: false,
          label: '<img src=x onerror="window.__xss=8">Ideas',
          group: '<script>window.__xss=9</script>',
          part: '',
          prompt: '<img src=x onerror="window.__xss=10">Prompt chips',
          value: ['<img src=x onerror="window.__xss=11">', '<svg onload="window.__xss=12">'],
          maxLength: 100
        },
        {
          key: 'reflection',
          type: 'open_text',
          graded: false,
          label: '<script>window.__xss=13</script>Reflection',
          group: 'Critical Thinking',
          part: '',
          prompt: '<img src=x onerror="window.__xss=14">Prompt text',
          value: '<img src=x onerror="window.__xss=15">\nLine 2',
          maxLength: 2500
        }
      ],
      reflection: { chips: [], notes: '' }
    }
  ],
  count: 1,
  maxStudents: 4,
  totalItems: 2,
  sessions: unitsFixture.units[0].sessions
};

function inlineJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

const mockScript = `
(function () {
  var units = ${inlineJson(unitsFixture)};
  var submissions = ${inlineJson(submissionsFixture)};
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function makeResponse(data, status, etag) {
    return Promise.resolve({
      ok: status >= 200 && status < 300,
      status: status,
      headers: { get: function (name) { return String(name).toLowerCase() === 'etag' ? (etag || null) : null; } },
      json: function () { return Promise.resolve(clone(data)); }
    });
  }
  window.__xss = 0;
  window.__fetched = [];
  window.fetch = function (input) {
    var url = typeof input === 'string' ? input : input.url;
    window.__fetched.push(url);
    if (url === '/api/units') return makeResponse(units, 200, null);
    if (url.indexOf('/api/units/re-l3-u12a/submissions?') === 0) return makeResponse(submissions, 200, '"mock-etag-1"');
    if (url.indexOf('/api/admin/units/') === 0) return makeResponse({ ok: true, removed: true }, 200, null);
    return makeResponse({ ok: false, error: 'not_found' }, 404, null);
  };
})();
`;

const checkScript = `
window.addEventListener('load', function () {
  setTimeout(function () {
    var lt = String.fromCharCode(60);
    var hostileImg = lt + 'img src=x';
    var hostileScript = lt + 'script>';
    var title = document.getElementById('unit-title');
    var description = document.getElementById('unit-description');
    var studentName = document.querySelector('.student-identity h2');
    var most = document.querySelector('.mistake-detail strong');
    var textResponse = document.querySelector('.reflection-text');
    var hostileNodes = document.querySelectorAll(
      '#students-grid img, #students-grid svg, #students-grid script, ' +
      '#mistakes-panel img, #mistakes-panel svg, #mistakes-panel script, ' +
      '#unit-description img, #unit-description svg, #unit-description script'
    ).length;
    var root = document.documentElement;
    root.dataset.xssState = String(window.__xss || 0);
    root.dataset.injectedNodes = String(hostileNodes);
    root.dataset.cards = String(document.querySelectorAll('.student-card').length);
    root.dataset.mistakes = String(document.querySelectorAll('.mistake-row').length);
    root.dataset.units = String(document.querySelectorAll('#unit-select option').length);
    root.dataset.sessions = String(document.querySelectorAll('#session-select option').length);
    root.dataset.live = document.getElementById('live-status').dataset.state;
    root.dataset.nameEscaped = String(!!studentName && studentName.textContent.indexOf(hostileImg) !== -1);
    root.dataset.titleEscaped = String(!!title && title.textContent.indexOf(hostileImg) !== -1);
    root.dataset.descriptionEscaped = String(!!description && description.textContent.indexOf(hostileScript) !== -1);
    root.dataset.chipEscaped = String(Array.from(document.querySelectorAll('.reflection-chip')).some(function (node) {
      return node.textContent.indexOf(hostileImg) !== -1;
    }));
    root.dataset.textEscaped = String(!!textResponse && textResponse.textContent.indexOf(hostileImg) !== -1);
    root.dataset.mistakeEscaped = String(!!most && most.textContent.indexOf(hostileImg) !== -1);
    root.dataset.checked = document.querySelectorAll('.answer-row').length;
    root.dataset.openCards = String(document.querySelectorAll('.open-response').length);
  }, 1200);
});
`;

let html = fs.readFileSync(path.join(adminDir, 'index.html'), 'utf8');
const scriptTag = '<script src="admin.js" defer></script>';
if (!html.includes(scriptTag)) throw new Error('admin.js script tag not found in index.html');
html = html.replace(
  scriptTag,
  '<script>' + mockScript + '</script>\n  <script>' + checkScript + '</script>\n  ' + scriptTag
);

const server = http.createServer((request, response) => {
  const requestUrl = new URL(request.url, 'http://127.0.0.1');
  if (requestUrl.pathname === '/admin/' || requestUrl.pathname === '/admin/index.html') {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(html);
    return;
  }
  if (requestUrl.pathname === '/admin/admin.js') {
    response.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
    response.end(fs.readFileSync(path.join(adminDir, 'admin.js')));
    return;
  }
  if (requestUrl.pathname === '/admin/admin.css') {
    response.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
    response.end(fs.readFileSync(path.join(adminDir, 'admin.css')));
    return;
  }
  response.writeHead(404, { 'Content-Type': 'text/plain' });
  response.end('not found');
});

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);
  return candidates.find(candidate => fs.existsSync(candidate)) || null;
}

function findJsdomEntry() {
  const candidates = [
    process.env.JSDOM_ENTRY,
    path.join(here, 'node_modules', 'jsdom', 'lib', 'api.js'),
    path.join(root, 'node_modules', 'jsdom', 'lib', 'api.js'),
    path.join(root, '..', '..', 'node_modules', 'jsdom', 'lib', 'api.js')
  ].filter(Boolean);
  return candidates.find(candidate => fs.existsSync(candidate)) || null;
}

function inspectDom(document) {
  const root = document.documentElement;
  const data = root.dataset;
  const checks = {
    'xss state': [data.xssState || '', '0'],
    'injected hostile nodes': [data.injectedNodes || '', '0'],
    'student cards': [data.cards || '', '1'],
    'common mistake rows': [data.mistakes || '', '1'],
    'unit options': [data.units || '', '2'],
    'session options': [data.sessions || '', '3'],
    'live state': [data.live || '', 'live'],
    'student name visible as text': [data.nameEscaped || '', 'true'],
    'unit title visible as text': [data.titleEscaped || '', 'true'],
    'description visible as text': [data.descriptionEscaped || '', 'true'],
    'chip visible as text': [data.chipEscaped || '', 'true'],
    'open text visible as text': [data.textEscaped || '', 'true'],
    'most-chosen mistake visible as text': [data.mistakeEscaped || '', 'true'],
    'graded item rows': [data.checked || '', '2'],
    'open response blocks': [data.openCards || '', '2']
  };
  if (!data.xssState) {
    checks['dashboard rendered'] = ['missing markers', 'rendered'];
  }
  return Object.entries(checks).filter(([, pair]) => pair[0] !== pair[1]);
}

async function runWithJsdom(entry) {
  const { JSDOM } = await import(pathToFileURL(entry).href);
  const dom = await JSDOM.fromURL(url, {
    resources: 'usable',
    runScripts: 'dangerously',
    pretendToBeVisual: true
  });
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('jsdom load timed out')), 8000);
      dom.window.addEventListener('load', () => {
        setTimeout(() => { clearTimeout(timer); resolve(); }, 1600);
      });
    });
    const document = dom.window.document;
    const failures = inspectDom(document);
    const serialized = dom.serialize();
    if (serialized.includes('<img src=x') || serialized.includes('<svg onload=') || serialized.includes('<script>window.__xss')) {
      const marker = serialized.includes('<img src=x') ? '<img src=x'
        : (serialized.includes('<svg onload=') ? '<svg onload=' : '<script>window.__xss');
      const at = serialized.indexOf(marker);
      failures.push(['raw hostile markup', ['absent', 'present in serialized DOM: ' + serialized.slice(Math.max(0, at - 90), at + 170)]]);
    }
    if (failures.length > 0) {
      console.error('Dashboard jsdom test failed:', failures);
      return 1;
    }
    console.log('PASS dashboard.test.mjs (jsdom): generic rendering, escaping and common-mistakes summary');
    return 0;
  } finally {
    dom.window.close();
  }
}

let exitCode = 0;
try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  var url = 'http://127.0.0.1:' + address.port + '/admin/?unit=re-l3-u12a&session=default';
  const jsdomEntry = findJsdomEntry();
  const chrome = findChrome();
  if (jsdomEntry) {
    exitCode = await runWithJsdom(jsdomEntry);
  } else if (!chrome) {
    console.log('SKIP dashboard.test.mjs: no Chrome/Chromium or jsdom found (set CHROME_PATH or JSDOM_ENTRY).');
  } else {
    const run = spawnSync(chrome, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-extensions',
      '--disable-background-networking',
      '--no-first-run',
      '--no-default-browser-check',
      '--user-data-dir=' + tempProfile,
      '--virtual-time-budget=5000',
      '--dump-dom',
      url
    ], { encoding: 'utf8', timeout: 45000, maxBuffer: 20 * 1024 * 1024 });
    const dump = String(run.stdout || '');
    const diagnostics = {
      status: run.status,
      error: String(run.error || ''),
      stderr: String(run.stderr || '').slice(-1500),
      dumpStart: dump.slice(0, 500)
    };
    if (run.error) {
      console.error('Dashboard test could not start the browser.', diagnostics);
      exitCode = 1;
    } else
    if (!dump.includes('data-xss-state=')) {
      console.error('Dashboard test did not produce the expected DOM markers.', diagnostics);
      exitCode = 1;
    } else {
      const dataset = {
        xssState: dump.match(/data-xss-state="([^"]*)"/)?.[1] || '',
        injectedNodes: dump.match(/data-injected-nodes="([^"]*)"/)?.[1] || '',
        cards: dump.match(/data-cards="([^"]*)"/)?.[1] || '',
        mistakes: dump.match(/data-mistakes="([^"]*)"/)?.[1] || '',
        units: dump.match(/data-units="([^"]*)"/)?.[1] || '',
        sessions: dump.match(/data-sessions="([^"]*)"/)?.[1] || '',
        live: dump.match(/data-live="([^"]*)"/)?.[1] || '',
        nameEscaped: dump.match(/data-name-escaped="([^"]*)"/)?.[1] || '',
        titleEscaped: dump.match(/data-title-escaped="([^"]*)"/)?.[1] || '',
        descriptionEscaped: dump.match(/data-description-escaped="([^"]*)"/)?.[1] || '',
        chipEscaped: dump.match(/data-chip-escaped="([^"]*)"/)?.[1] || '',
        textEscaped: dump.match(/data-text-escaped="([^"]*)"/)?.[1] || '',
        mistakeEscaped: dump.match(/data-mistake-escaped="([^"]*)"/)?.[1] || '',
        checked: dump.match(/data-checked="([^"]*)"/)?.[1] || '',
        openCards: dump.match(/data-open-cards="([^"]*)"/)?.[1] || ''
      };
      const checks = {
        'xss state': [dataset.xssState, '0'],
        'injected hostile nodes': [dataset.injectedNodes, '0'],
        'student cards': [dataset.cards, '1'],
        'common mistake rows': [dataset.mistakes, '1'],
        'unit options': [dataset.units, '2'],
        'session options': [dataset.sessions, '3'],
        'live state': [dataset.live, 'live'],
        'student name visible as text': [dataset.nameEscaped, 'true'],
        'unit title visible as text': [dataset.titleEscaped, 'true'],
        'description visible as text': [dataset.descriptionEscaped, 'true'],
        'chip visible as text': [dataset.chipEscaped, 'true'],
        'open text visible as text': [dataset.textEscaped, 'true'],
        'most-chosen mistake visible as text': [dataset.mistakeEscaped, 'true'],
        'graded item rows': [dataset.checked, '2'],
        'open response blocks': [dataset.openCards, '2']
      };
      const failures = Object.entries(checks).filter(([, pair]) => pair[0] !== pair[1]);
      if (dump.includes('<img src=x') || dump.includes('<svg onload=') || dump.includes('<script>window.__xss')) {
        failures.push(['raw hostile markup', ['absent', 'present in dump']]);
      }
      if (failures.length > 0) {
        console.error('Dashboard test failed:', failures, diagnostics);
        exitCode = 1;
      } else {
        console.log('PASS dashboard.test.mjs: generic rendering, escaping and common-mistakes summary');
      }
    }
  }
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  await new Promise(resolve => server.close(resolve));
  fs.rmSync(tempProfile, { recursive: true, force: true });
}
process.exit(exitCode);
