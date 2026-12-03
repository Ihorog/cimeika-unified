const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const script = readFileSync(join(__dirname, '../public/ci_state.js'), 'utf8');

function boot(entries, { blockReads = false, blockWrites = false } = {}) {
    const events = [];
    const localStorage = {
        getItem(key) {
            if (blockReads) throw new Error('storage blocked');
            return entries.get(key) ?? null;
        },
        setItem(key, value) {
            if (blockWrites) throw new Error('quota exceeded');
            entries.set(key, value);
        },
        removeItem(key) { entries.delete(key); }
    };
    const window = { dispatchEvent(event) { events.push(event); } };
    vm.runInNewContext(script, { window, structuredClone, CustomEvent, localStorage });
    return { ci: window.ci, events };
}

test('startup tolerates unavailable storage', () => {
    const { ci } = boot(new Map(), { blockReads: true });
    assert.equal(ci.getManifestSnapshot().runtime.mode, 'local');
});

test('failed migration preserves the legacy URL for a successful retry', () => {
    const url = 'https://ci.example';
    const entries = new Map([['CI_GITAPI_URL', url]]);
    assert.equal(boot(entries, { blockWrites: true }).ci.getState().runtime.ci_gitapi_url, url);
    assert.equal(entries.get('CI_GITAPI_URL'), url);
    assert.equal(entries.has('CI_STATE'), false);
    boot(entries);
    assert.equal(entries.has('CI_GITAPI_URL'), false);
    assert.equal(JSON.parse(entries.get('CI_STATE')).runtime.ci_gitapi_url, url);
});

test('failed commit preserves the observable state and emits no change', () => {
    const entries = new Map();
    const { ci, events } = boot(entries, { blockWrites: true });
    assert.throws(() => ci.commitState({ runtime: { mode: 'remote' } }), /quota/);
    assert.equal(ci.getState().runtime.mode, 'local');
    assert.equal(events.length, 0);
    assert.equal(entries.size, 0);
});

test('successful commit persists across reload and emits the saved state once', () => {
    const entries = new Map();
    const { ci, events } = boot(entries);
    ci.commitState({ runtime: { mode: 'remote' } });
    assert.equal(events.length, 1);
    assert.equal(events[0].type, 'ci:state_changed');
    assert.equal(events[0].detail.runtime.mode, 'remote');
    assert.equal(boot(entries).ci.getState().runtime.mode, 'remote');
});
