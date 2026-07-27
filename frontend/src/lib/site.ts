/** Prefer env brand name so local/frontend overrides stale API settings. */
export function getSiteName(settingsSiteName?: string | null): string {
  return process.env.NEXT_PUBLIC_SITE_NAME || settingsSiteName || 'Amd Marketing';
}
