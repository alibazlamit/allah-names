function normalizeArabic(s) {
  return s
    .normalize('NFKD')
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ‌-‏]/g, '')
    .replace(/[آأإٱٲٳ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ی/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}
module.exports = { normalizeArabic };
