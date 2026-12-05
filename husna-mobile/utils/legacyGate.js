import records from '../data/legacyRecords.json';
import { visibility } from './legacyGateLogic';
import { SHOW_UNVERIFIED } from './showUnverified';

const LANGS = ['en', 'ar', 'bs', 'tr', 'ur', 'id', 'bn', 'fa', 'fr'];

export const LEGACY = visibility(records.items, LANGS, SHOW_UNVERIFIED);
