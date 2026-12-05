import { normalise } from './notifLogic';

export const notificationsSupported = false;
export function initNotifications() {}
export async function getNotifSettings() { return normalise(null, false); }
export async function requestNotifPermission() { return false; }
export async function saveNotifSettings() { return false; }
export async function refreshNotifications() {}
export async function wasNotifPrompted() { return true; }
export async function markNotifPrompted() {}
export function onNotificationOpened() { return () => {}; }
