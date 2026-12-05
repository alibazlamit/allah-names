function buildShareText({ name, meaning, ayah, ayahTranslation, ayahReference, link }) {
  const lines = [name.arabic, name.transliteration];
  if (meaning) lines.push(meaning);
  if (ayah) {
    lines.push('', ayah);
    if (ayahTranslation) lines.push(ayahTranslation);
    if (ayahReference) lines.push(ayahReference);
  }
  if (link) lines.push('', link);
  return lines.join('\n');
}

module.exports = { buildShareText };
