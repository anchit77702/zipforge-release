const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

// Exercise the shipped parser without loading any DOM or CDN dependencies.
const html = fs.readFileSync(path.join(__dirname, '..', 'zipforge.html'), 'utf8');
const start = html.indexOf('function parseStructure(');
const end = html.indexOf('// TEMPLATES', start);
assert.ok(start >= 0 && end > start);
const { parseStructure, buildPaths } = new Function(
  html.slice(start, end) + '\nreturn {parseStructure, buildPaths};'
)();
const valid = parseStructure('demo/\n├── README.md\n└── src/\n    └── main.py');
assert.deepEqual(valid.errors, []);
assert.deepEqual(buildPaths(valid.entries).map(e => e.fullPath),
  ['demo', 'demo/README.md', 'demo/src', 'demo/src/main.py']);
for (const name of [
  '../escape.txt', '..', './foo.txt', '/absolute.txt',
  'nested/escape.txt', 'nested\\escape.txt', 'C:drive.txt',
  'NUL.txt', 'trailing.', 'bad\x01.txt'
]) {
  assert.equal(parseStructure('demo/\n└── ' + name).errors.length, 1, name);
}
console.log('ZipForge parser: nested tree + 10 invalid-name regressions passed.');
