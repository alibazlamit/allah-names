const fs = require('fs');
const path = require('path');

const RAW_DIR = path.join(__dirname, '..', '..', 'sources', 'raw');

async function fetchRaw(url, name) {
  const file = path.join(RAW_DIR, name);
  if (fs.existsSync(file) && !process.env.REFETCH) return fs.readFileSync(file, 'utf8');
  const res = await fetch(url, { headers: { 'User-Agent': 'content-fetch/1.0' } });
  if (!res.ok) throw new Error(`fetch ${url} -> ${res.status}`);
  const text = (await res.text()).replace(/^﻿/, '');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return text;
}

module.exports = { fetchRaw, RAW_DIR };
