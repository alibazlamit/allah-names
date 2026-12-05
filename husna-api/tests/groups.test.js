const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const os = require('os');
const path = require('path');
const fs = require('fs');

const dbFile = path.join(os.tmpdir(), `husna-test-${process.pid}.db`);
process.env.HUSNA_DB_PATH = dbFile;
const app = require('../server');
const db = require('../database');

const SECRET = 'husna-secret-key-2026';
let base;
let server;

function sign(code, uuid, offset = 0) {
    const timestamp = String(Math.floor(Date.now() / 1000) + offset);
    const signature = crypto.createHmac('sha256', SECRET).update(`${timestamp}${code}${uuid}`).digest('hex');
    return { 'Content-Type': 'application/json', 'x-husna-timestamp': timestamp, 'x-husna-signature': signature };
}

async function post(pathname, code, body, headers) {
    const res = await fetch(base + pathname, {
        method: 'POST', headers: headers || sign(code, body.user_uuid), body: JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
}

test.before(async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    server = app.listen(0);
    base = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    await new Promise(resolve => db.close(resolve));
    fs.rmSync(dbFile, { force: true });
});

test('health reports ok', async () => {
    const res = await fetch(`${base}/api/groups/health`);
    assert.deepStrictEqual(await res.json(), { ok: true });
});

test('create, join, report progress and leave', async () => {
    const created = await post('/api/groups', '', { user_uuid: 'u1', name: ' Family ', display_name: 'Baba' });
    assert.strictEqual(created.status, 200);
    const code = created.body.code;
    assert.match(code, /^[A-Z2-9]{6}$/);
    assert.strictEqual(created.body.name, 'Family');

    const joined = await post(`/api/groups/${code}/join`, code, { user_uuid: 'u2', display_name: 'Yusuf' });
    assert.strictEqual(joined.body.members.length, 2);

    const progress = await post(`/api/groups/${code}/progress`, code, { user_uuid: 'u2', mastered: 500, streak: 4 });
    assert.strictEqual(progress.body.members[0].display_name, 'Yusuf');
    assert.strictEqual(progress.body.members[0].mastered, 99);
    assert.ok(!('user_uuid' in progress.body.members[0]));

    const outsider = await post(`/api/groups/${code}/progress`, code, { user_uuid: 'u9', mastered: 1, streak: 1 });
    assert.strictEqual(outsider.status, 403);

    await post(`/api/groups/${code}/leave`, code, { user_uuid: 'u1' });
    await post(`/api/groups/${code}/leave`, code, { user_uuid: 'u2' });
    const gone = await post(`/api/groups/${code}/join`, code, { user_uuid: 'u3', display_name: 'X' });
    assert.strictEqual(gone.status, 404);
});

test('unsigned, wrongly signed and stale requests are refused', async () => {
    const body = { user_uuid: 'u1', name: 'A', display_name: 'B' };
    const none = await post('/api/groups', '', body, { 'Content-Type': 'application/json' });
    assert.strictEqual(none.status, 401);
    const wrong = await post('/api/groups', '', body, sign('', 'someone-else'));
    assert.strictEqual(wrong.status, 401);
    const stale = await post('/api/groups', '', body, sign('', 'u1', -1000));
    assert.strictEqual(stale.status, 401);
});

test('joining an unknown code is a 404 and names are required', async () => {
    const missing = await post('/api/groups/ZZZZZZ/join', 'ZZZZZZ', { user_uuid: 'u1', display_name: 'A' });
    assert.strictEqual(missing.status, 404);
    const unnamed = await post('/api/groups', '', { user_uuid: 'u1', name: '', display_name: '' });
    assert.strictEqual(unnamed.status, 400);
});
