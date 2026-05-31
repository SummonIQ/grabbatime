export function isBetaEnabled() {
  return process.env.NEXT_PUBLIC_BETA_FEATURES_ENABLED === 'true';
}

export function isTeamsBetaEnabled() {
  return (
    process.env.NEXT_PUBLIC_BETA_FEATURES_ENABLED === 'true' &&
    process.env.NEXT_PUBLIC_BETA_TEAMS_ENABLED === 'true'
  );
}

export function isBetaFeatureOptedIn(feature: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(`beta-${feature}`) === 'true';
  } catch {
    return false;
  }
}

export function setBetaFeatureOptedIn(feature: string, enabled: boolean) {
  try {
    localStorage.setItem(`beta-${feature}`, String(enabled));
  } catch {
    // localStorage unavailable
  }
}
