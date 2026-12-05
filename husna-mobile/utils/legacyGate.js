import records from '../data/legacyRecords.json';
import { visibility } from './legacyGateLogic';

const LANGS = ['en', 'ar', 'bs', 'tr', 'ur', 'id', 'bn', 'fa', 'fr'];

// Ali's decision of 2026-12-05: the names, meanings and dedication dua are not gated.
export const LEGACY = visibility(records.items, LANGS, true);
