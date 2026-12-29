const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname, '../js/main.js'), 'utf8');

function setup(response) {
  const els = Object.fromEntries(['lc-total', 'lc-heatmap', 'lc-heatmap-summary', 'banner-heatmap', 'banner-heatmap-tag'].map(id => [id, { textContent: 'stale', innerHTML: '', setAttribute() {} }]));
  const document = { querySelector: s => els[s.slice(1)] || null, querySelectorAll: () => [], addEventListener() {}, documentElement: { setAttribute() {}, getAttribute() {} } };
  const context = { document, window: {}, fetch: response, AbortController, setTimeout, clearTimeout, Date, console };
  vm.runInNewContext(source, context);
  return els;
}
const flush = () => new Promise(resolve => setImmediate(resolve));

test('API failure replaces stale activity with unavailable states', async () => {
  const els = setup(() => Promise.reject(new Error('offline')));
  await flush();
  assert.match(els['lc-total'].textContent, /unavailable|—/i);
  assert.match(els['lc-heatmap-summary'].textContent, /unavailable/i);
  assert.match(els['banner-heatmap-tag'].textContent, /unavailable/i);
});

test('zero submissions is reported as zero, not stale data', async () => {
  const els = setup(url => Promise.resolve({ ok: true, json: async () => url.includes('leetcode') ? { totalSolved: 0, submissionCalendar: {} } : { contributions: [{ date: '2026-01-01', count: 0, level: 0 }] } }));
  await flush();
  assert.equal(els['lc-total'].textContent, '0');
  assert.match(els['lc-heatmap-summary'].textContent || els['lc-heatmap-summary'].innerHTML, /0.*submissions/);
});
