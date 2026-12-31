import assert from 'node:assert/strict';
import { inspect } from 'node:util';
import { test } from 'node:test';
import * as api from '../src/index.js';
import { serve } from './server.js';

const { TennisAPI } = api;
const KEY = 'key_test_only';
const ok = (data, meta = {}, headers = {}) => [200, { data, meta }, headers];
const fail = (status, code, headers = {}, more = {}) => [status, { error: { code, message: `Said ${code}.`, docs: 'https://docs.test', ...more } }, headers];

/** A client against our own server, whose waits are noted and not waited. */
async function make(t, answer, options = {}) {
  const { calls, baseUrl } = await serve(t, answer);
  const waits = [];
  return { calls, waits, tennis: new TennisAPI(KEY, { baseUrl, sleep: async ms => { waits.push(ms); }, ...options }) };
}

test('sends the key and reads the answer', async t => {
  const { tennis, calls } = await make(t, [ok({ name: 'A' }, { note: 'b' }, { 'x-ratelimit-limit': '60', 'x-ratelimit-remaining': '59', 'x-quota-remaining': '49' })]);
  const a = await tennis.matches.liveMatch('id_1');
  assert.deepEqual([a.data.name, a.meta.note, a.rows, a.hasMore], ['A', 'b', [], false]);
  assert.equal(calls[0].headers.authorization, `Bearer ${KEY}`);
  assert.match(calls[0].headers['user-agent'], /^tennisdatabaseapi-javascript\//);
  assert.equal(calls[0].path, '/v1/live/id_1');
  assert.deepEqual(a.rateLimit, { limit: 60, remaining: 59, reset: null, quotaRemaining: 49 });
  assert.deepEqual(tennis.lastRateLimit, a.rateLimit);
  assert.deepEqual(JSON.parse(JSON.stringify(a)), { data: { name: 'A' }, meta: { note: 'b' } });
});

test('the key is never shown when the client is printed', () => {
  assert.ok(!inspect(new TennisAPI(KEY), { depth: 9, showHidden: true }).includes(KEY));
  assert.ok(!JSON.stringify(new TennisAPI(KEY)).includes(KEY));
});

test('needs a key, and takes it from the environment', t => {
  const before = process.env.TENNIS_API_KEY;
  t.after(() => { if (before === undefined) delete process.env.TENNIS_API_KEY; else process.env.TENNIS_API_KEY = before; });
  delete process.env.TENNIS_API_KEY;
  assert.throws(() => new TennisAPI(), api.TennisAPIError);
  assert.throws(() => new TennisAPI('  '), api.TennisAPIError);
  process.env.TENNIS_API_KEY = KEY;
  assert.ok(new TennisAPI());
});

test('dates, booleans, lists and blanks become what the API reads', () => {
  const tennis = new TennisAPI(KEY, { baseUrl: 'https://x.test/' });
  const at = new Date('2026-01-02T23:04:05.678Z');
  assert.equal(tennis.buildUrl('/v1/x/{id}/y', { id: 'a/b c', on: at, since: at, women: false, limit: 0, many: ['a', 'b'], q: null, x: undefined }),
    'https://x.test/v1/x/a%2Fb%20c/y?on=2026-01-02&since=2026-01-02T23%3A04%3A05Z&women=false&limit=0&many=a%2Cb');
  assert.throws(() => tennis.buildUrl('/v1/x/{id}'), /id is required/);
});

test('walks every page by cursor, and stops at max', async t => {
  const pages = { '': ok([1, 2], { next_cursor: 'b' }), b: ok([3], { next_cursor: 'c' }), c: ok([4], { next_cursor: null }) };
  const { tennis, calls } = await make(t, c => pages[c.query.cursor ?? '']);
  const all = [];
  for await (const x of await tennis.matches.onDay({ from: '2026-01-01', limit: 2, page: 1 })) all.push(x);
  assert.deepEqual(all, [1, 2, 3, 4]);
  assert.deepEqual(calls[1].query, { from: '2026-01-01', limit: '2', cursor: 'b' });
  calls.length = 0;
  const some = [];
  for await (const x of (await tennis.matches.onDay()).items({ max: 2 })) some.push(x);
  assert.deepEqual([some, calls.length], [[1, 2], 1]);
  for await (const x of (await tennis.matches.onDay()).items({ max: 0 })) assert.fail(String(x));
});

test('walks the lists that count their pages', async t => {
  const { tennis, calls } = await make(t, c => (c.query.page ? ok([2], { next_page: null }) : ok([1], { next_page: 2 })));
  const all = [];
  for await (const x of await tennis.matches.onDay()) all.push(x);
  assert.deepEqual([all, calls.length, calls[1].query.page], [[1, 2], 2, '2']);
});

test('rows kept beside other details are walked too', async t => {
  const { tennis } = await make(t, [ok({ total: 2, weeks: [1, 2] })]);
  const all = [];
  for await (const x of await tennis.matches.liveMatch('id_1')) all.push(x);
  assert.deepEqual(all, [1, 2]);
});

test('a cursor that never moves on does not loop for ever', async t => {
  const { tennis, calls } = await make(t, c => (c.query.cursor ? ok([], { next_cursor: 'y' }) : ok([1], { next_cursor: 'y' })));
  const all = [];
  for await (const x of await tennis.matches.onDay()) all.push(x);
  assert.deepEqual([all, calls.length], [[1], 2]);
});

for (const [status, code, kind] of [
  [401, 'unauthorized', 'AuthenticationError'], [403, 'upgrade_required', 'UpgradeRequiredError'], [404, 'not_found', 'NotFoundError'],
  [400, 'bad_request', 'ValidationError'], [422, 'invalid', 'ValidationError'], [429, 'quota_exceeded', 'QuotaExceededError'], [418, 'teapot', 'APIError'],
]) {
  test(`${status} ${code} throws ${kind} at once`, async t => {
    const { tennis, calls } = await make(t, [fail(status, code, { 'retry-after': '1' }, { plan_needed: 'archive' })]);
    const e = await tennis.markets.accuracy().catch(x => x);
    assert.equal(e.name, kind);
    assert.ok(e instanceof api[kind] && e instanceof api.TennisAPIError);
    assert.deepEqual([e.status, e.code, e.docs, e.message, calls.length], [status, code, 'https://docs.test', `Said ${code}.`, 1]);
    if (kind === 'UpgradeRequiredError') assert.equal(e.planNeeded, 'archive');
  });
}

test('waits as long as the minute limit asks, then answers', async t => {
  const { tennis, waits } = await make(t, [fail(429, 'rate_limited', { 'retry-after': '7' }), ok([])]);
  await tennis.markets.accuracy();
  assert.deepEqual(waits, [7000]);
});

test('a wait longer than allowed is thrown', async t => {
  const { tennis, waits } = await make(t, [fail(429, 'rate_limited', { 'retry-after': '120' })]);
  const e = await tennis.markets.accuracy().catch(x => x);
  assert.deepEqual([e.name, e.retryAfter, waits.length], ['RateLimitError', 120, 0]);
});

test('server errors and lost connections are tried twice more', async t => {
  const { tennis, calls, waits } = await make(t, [[500, 'oops'], [0], ok([])]);
  await tennis.markets.accuracy();
  assert.equal(calls.length, 3);
  assert.ok(waits[0] >= 500 && waits[1] >= 1000);
  const down = await make(t, [[502, '<html>']]);
  const e = await down.tennis.markets.accuracy().catch(x => x);
  assert.deepEqual([e.name, e.code, down.calls.length], ['ServerError', 'http_502', 3]);
});

test('no answer in time is a ConnectionError', async () => {
  const hang = (url, { signal }) => new Promise((_, no) => { signal.addEventListener('abort', () => no(signal.reason)); });
  const tennis = new TennisAPI(KEY, { fetch: hang, timeout: 20, maxRetries: 0 });
  await assert.rejects(tennis.markets.accuracy(), e => e instanceof api.ConnectionError && /within 0.02 seconds/.test(e.message));
});

test('an answer that is not the API is refused', async t => {
  for (const body of ['<html>', 'null', '[]', '{}']) {
    const { tennis } = await make(t, [[200, body]]);
    await assert.rejects(tennis.markets.accuracy(), e => e.code === 'bad_response');
  }
});

test('the key is not carried along a redirect', async t => {
  const { tennis, calls } = await make(t, [[302, '', { location: '/elsewhere' }]]);
  await assert.rejects(tennis.markets.accuracy(), e => e.status === 302);
  assert.equal(calls.length, 1);
});
