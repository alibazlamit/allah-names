const ACCEPTED_GRADE = /\b(sahih|hasan)\b/i;
const REJECTED_GRADE = /\b(da'?if|daeef|mawdu|munkar)\b/i;

function isSourced(src) {
  return !!(src && src.source_id && src.reference && src.copied_from);
}

function gradeAccepted(grading) {
  if (!grading) return false;
  return ACCEPTED_GRADE.test(grading) && !REJECTED_GRADE.test(grading);
}

function isVerified(src) {
  return isSourced(src) && !!src.verified_by;
}

function canShow(src, showUnverified) {
  return isSourced(src) && (!!src.verified_by || !!showUnverified);
}

function resolveShowUnverified(flag, isDev) {
  if (flag === '1') return true;
  if (flag === '0') return false;
  return !!isDev;
}

module.exports = { isSourced, gradeAccepted, isVerified, canShow, resolveShowUnverified };
