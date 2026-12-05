import { LEGACY } from './legacyGate';

const glosses = {
  en: require('../data/translations/en.json'),
  ar: require('../data/translations/ar.json'),
  bs: require('../data/translations/bs.json'),
  tr: require('../data/translations/tr.json'),
  ur: require('../data/translations/ur.json'),
  id: require('../data/translations/id.json'),
  bn: require('../data/translations/bn.json'),
  fa: require('../data/translations/fa.json'),
  fr: require('../data/translations/fr.json'),
};

export function getGloss(lang, nameId) {
  for (const l of [lang, 'en']) {
    if (LEGACY.gloss[l] && glosses[l]?.[nameId]) return glosses[l][nameId];
  }
  return '';
}
