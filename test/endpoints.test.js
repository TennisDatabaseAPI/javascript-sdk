import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TennisAPI, VERSION } from '../src/index.js';
import { serve } from './server.js';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const endpoints = JSON.parse(read('./endpoints.json'));

test('every endpoint is asked for by its own path, with every parameter it takes', async t => {
  const { calls, baseUrl } = await serve(t, () => [200, { data: [], meta: {} }]);
  const tennis = new TennisAPI('k', { baseUrl });
  for (const { call, path, required, params } of endpoints) {
    const [group, name] = call.split('.');
    const optional = params.filter(p => !required.includes(p));
    await tennis[group][name](...required.map(p => `v-${p}`), ...(optional.length ? [Object.fromEntries(optional.map(p => [p, `v-${p}`]))] : []));
    const got = calls.at(-1);
    const inPath = [...path.matchAll(/\{(\w+)\}/g)].map(m => m[1]);
    assert.equal(got.path, path.replace(/\{(\w+)\}/g, 'v-$1'), call);
    assert.deepEqual(got.query, Object.fromEntries(params.filter(p => !inPath.includes(p)).map(p => [p, `v-${p}`])), call);
  }
  assert.equal(calls.length, endpoints.length);
});

test('no call is missing from the list, the types or the README', () => {
  const tennis = new TennisAPI('k');
  const has = Object.entries(tennis).filter(([, r]) => r && typeof r === 'object').flatMap(([group, r]) => Object.getOwnPropertyNames(Object.getPrototypeOf(r)).filter(n => n !== 'constructor').map(n => `${group}.${n}`));
  assert.deepEqual(has.sort(), endpoints.map(e => e.call).sort());
  const types = read('../src/index.d.ts');
  const readme = read('../README.md');
  for (const { call, path } of endpoints) {
    assert.ok(types.includes(`\`GET ${path}\``), path);
    assert.ok(readme.includes(`| \`${call}()\` | [\`GET ${path}\`]`), call);
  }
});

test('the version is the same everywhere', () => {
  assert.equal(JSON.parse(read('../package.json')).version, VERSION);
  assert.ok(read('../CHANGELOG.md').includes(`## ${VERSION}`));
});
