const express = require('express');
const crypto = require('crypto');

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const MAX_MEMBERS = 12;
const MAX_NAME = 30;

function makeCode() {
    let code = '';
    for (const byte of crypto.randomBytes(6)) code += CODE_CHARS[byte % CODE_CHARS.length];
    return code;
}

const cleanName = v => (typeof v === 'string' ? v.trim().slice(0, MAX_NAME) : '');
const cleanCount = (v, max) => (Number.isInteger(v) && v >= 0 ? Math.min(v, max) : 0);

module.exports = function groupsRouter(db, apiSecret, limiter) {
    const router = express.Router();
    const run = (sql, params) => new Promise((resolve, reject) =>
        db.run(sql, params, function (err) { err ? reject(err) : resolve(this); }));
    const get = (sql, params) => new Promise((resolve, reject) =>
        db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row))));
    const all = (sql, params) => new Promise((resolve, reject) =>
        db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows))));

    const signed = (req, res, next) => {
        const signature = req.headers['x-husna-signature'];
        const timestamp = req.headers['x-husna-timestamp'];
        const { user_uuid } = req.body || {};
        if (!signature || !timestamp || typeof user_uuid !== 'string' || !user_uuid) {
            return res.status(401).json({ error: 'Security verification failed.' });
        }
        if (Math.abs(Math.floor(Date.now() / 1000) - parseInt(timestamp, 10)) > 300) {
            return res.status(401).json({ error: 'Request expired.' });
        }
        const payload = `${timestamp}${req.params.code || ''}${user_uuid}`;
        const expected = crypto.createHmac('sha256', apiSecret).update(payload).digest('hex');
        if (signature !== expected) return res.status(401).json({ error: 'Signature mismatch.' });
        next();
    };

    const wrap = fn => (req, res) => fn(req, res).catch(err => res.status(500).json({ error: err.message }));

    const members = code => all(
        'SELECT display_name, mastered, streak, updated_at FROM family_members WHERE code = ? ORDER BY mastered DESC, streak DESC, display_name ASC',
        [code]
    );

    router.get('/health', (req, res) => res.json({ ok: true }));

    router.post('/', limiter, signed, wrap(async (req, res) => {
        const groupName = cleanName(req.body.name);
        const displayName = cleanName(req.body.display_name);
        if (!groupName || !displayName) return res.status(400).json({ error: 'Name required.' });
        const code = makeCode();
        await run('INSERT INTO family_groups (code, name) VALUES (?, ?)', [code, groupName]);
        await run('INSERT INTO family_members (code, user_uuid, display_name) VALUES (?, ?, ?)',
            [code, req.body.user_uuid, displayName]);
        res.json({ code, name: groupName, members: await members(code) });
    }));

    router.post('/:code/join', signed, wrap(async (req, res) => {
        const code = req.params.code.toUpperCase();
        const displayName = cleanName(req.body.display_name);
        if (!displayName) return res.status(400).json({ error: 'Name required.' });
        const group = await get('SELECT code, name FROM family_groups WHERE code = ?', [code]);
        if (!group) return res.status(404).json({ error: 'Group not found.' });
        const existing = await get('SELECT 1 FROM family_members WHERE code = ? AND user_uuid = ?', [code, req.body.user_uuid]);
        if (!existing) {
            const { count } = await get('SELECT COUNT(*) as count FROM family_members WHERE code = ?', [code]);
            if (count >= MAX_MEMBERS) return res.status(409).json({ error: 'Group is full.' });
        }
        await run(`INSERT INTO family_members (code, user_uuid, display_name) VALUES (?, ?, ?)
                   ON CONFLICT(code, user_uuid) DO UPDATE SET display_name = excluded.display_name`,
            [code, req.body.user_uuid, displayName]);
        res.json({ code, name: group.name, members: await members(code) });
    }));

    router.post('/:code/progress', signed, wrap(async (req, res) => {
        const code = req.params.code.toUpperCase();
        const result = await run(
            `UPDATE family_members SET mastered = ?, streak = ?, updated_at = CURRENT_TIMESTAMP
             WHERE code = ? AND user_uuid = ?`,
            [cleanCount(req.body.mastered, 99), cleanCount(req.body.streak, 100000), code, req.body.user_uuid]
        );
        if (!result.changes) return res.status(403).json({ error: 'Not a member.' });
        const group = await get('SELECT name FROM family_groups WHERE code = ?', [code]);
        res.json({ code, name: group.name, members: await members(code) });
    }));

    router.post('/:code/leave', signed, wrap(async (req, res) => {
        const code = req.params.code.toUpperCase();
        await run('DELETE FROM family_members WHERE code = ? AND user_uuid = ?', [code, req.body.user_uuid]);
        const { count } = await get('SELECT COUNT(*) as count FROM family_members WHERE code = ?', [code]);
        if (count === 0) await run('DELETE FROM family_groups WHERE code = ?', [code]);
        res.json({ left: true });
    }));

    return router;
};
