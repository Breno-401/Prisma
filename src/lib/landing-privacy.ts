// These are presentation preferences, not consent to optional tracking.
export const landingPreferenceKeys = ['prisma-theme','prisma-locale'] as const;
export function clearLandingPreferences(storage: Pick<Storage,'removeItem'>) {
  for (const key of landingPreferenceKeys) storage.removeItem(key);
}
