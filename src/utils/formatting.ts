/**
 * Extracts the User ID from a Roblox profile or friends URL.
 * Expected formats:
 * - https://www.roblox.com/users/9494070018/profile
 * - https://www.roblox.com/users/9494070018/friends
 */
export const extractRobloxUserId = (url: string): string | null => {
  if (!url) return null;
  
  // Regex to catch /users/{id}/
  const match = url.match(/\/users\/(\d+)/);
  return match ? match[1] : null;
};

/**
 * Formats a timestamp into a relative time string (e.g., "2 hours ago").
 */
export const formatRelativeTime = (timestamp: number, locale: string = 'en'): string => {
  if (!timestamp) return '';

  const now = Date.now();
  const diffInSeconds = (timestamp - now) / 1000;

  // Intl.RelativeTimeFormat is standard in modern browsers
  const rtf = new Intl.RelativeTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', { 
    numeric: 'auto' 
  });

  const absSeconds = Math.abs(diffInSeconds);
  const absMinutes = absSeconds / 60;
  const absHours = absMinutes / 60;
  const absDays = absHours / 24;

  if (absSeconds < 60) return rtf.format(Math.round(diffInSeconds), 'second');
  if (absMinutes < 60) return rtf.format(Math.round(diffInSeconds / 60), 'minute');
  if (absHours < 24) return rtf.format(Math.round(diffInSeconds / 3600), 'hour');
  if (absDays < 7) return rtf.format(Math.round(diffInSeconds / 86400), 'day');

  // Fallback to full date for older items
  return new Date(timestamp).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Generates a clean display name combining display name and username.
 * e.g. "Davey (@veynata)"
 */
export const formatUserIdentity = (displayName: string, username: string): string => {
  const cleanDisplay = displayName.trim();
  const cleanUser = username.trim().replace('@', ''); // Ensure no double @
  
  if (cleanDisplay === cleanUser) {
    return cleanDisplay;
  }
  
  return `${cleanDisplay} (@${cleanUser})`;
};