import AsyncStorage from '@react-native-async-storage/async-storage';
import hmacSHA256 from 'crypto-js/hmac-sha256';
import Hex from 'crypto-js/enc-hex';

const API_URL = 'https://husna.alibazlamit.com';
const API_SECRET = 'husna-secret-key-2026';
const GROUP_KEY = '@family_group';

export async function getUserUuid() {
  let uuid = await AsyncStorage.getItem('user_uuid');
  if (!uuid) {
    uuid = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    await AsyncStorage.setItem('user_uuid', uuid);
  }
  return uuid;
}

export async function groupsAvailable() {
  try {
    const res = await fetch(`${API_URL}/api/groups/health`);
    if (!res.ok) return false;
    return (await res.json()).ok === true;
  } catch (_) {
    return false;
  }
}

async function post(path, code, body) {
  const user_uuid = await getUserUuid();
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = hmacSHA256(`${timestamp}${code}${user_uuid}`, API_SECRET).toString(Hex);
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-husna-signature': signature, 'x-husna-timestamp': timestamp },
    body: JSON.stringify({ ...body, user_uuid }),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export async function getSavedGroup() {
  try {
    const raw = await AsyncStorage.getItem(GROUP_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

async function remember(result) {
  if (result.ok) {
    await AsyncStorage.setItem(GROUP_KEY, JSON.stringify({ code: result.data.code, name: result.data.name }));
  }
  return result;
}

export const createGroup = (name, display_name) =>
  post('/api/groups', '', { name, display_name }).then(remember);

export const joinGroup = (code, display_name) => {
  const c = code.trim().toUpperCase();
  return post(`/api/groups/${c}/join`, c, { display_name }).then(remember);
};

export const reportProgress = (code, mastered, streak) =>
  post(`/api/groups/${code}/progress`, code, { mastered, streak });

export async function leaveGroup(code) {
  const result = await post(`/api/groups/${code}/leave`, code, {});
  await AsyncStorage.removeItem(GROUP_KEY);
  return result;
}
