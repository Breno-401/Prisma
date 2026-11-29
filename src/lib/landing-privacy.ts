// These are presentation preferences, not consent to optional tracking.
export const landingPreferenceKeys = ['prisma-theme','prisma-locale'] as const;
export const privacyNoticeKey = 'prisma-privacy-notice-v1';
// Acknowledgement of information only. No optional tracking consent is collected.
export function isPrivacyNoticeDismissed(storage: Pick<Storage,'getItem'>) {
  try { return storage.getItem(privacyNoticeKey)==='dismissed'; } catch { return false; }
}
export function dismissPrivacyNotice(storage: Pick<Storage,'setItem'>) {
  try { storage.setItem(privacyNoticeKey,'dismissed'); } catch { /* Session dismissal still works. */ }
}
export function clearLandingPreferences(storage: Pick<Storage,'removeItem'>) {
  for (const key of landingPreferenceKeys) storage.removeItem(key);
}
