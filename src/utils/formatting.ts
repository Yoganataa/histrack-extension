export const getSlug = (url: string): string => {
  if (!url) return '';
  try {
    const cleanUrl = url.endsWith('/') ? url.slice(0, -1) : url;
    const parts = cleanUrl.split('/');

    return parts[parts.length - 1] || '';
  } catch {
    return '';
  }
};

export const formatRelativeTime = (timestamp: number, locale: string = 'id'): string => {
  if (!timestamp) return '';

  const now = Date.now();
  const diffInSeconds = (timestamp - now) / 1000;

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  const absSeconds = Math.abs(diffInSeconds);
  const absMinutes = absSeconds / 60;
  const absHours = absMinutes / 60;
  const absDays = absHours / 24;

  if (absSeconds < 60) return rtf.format(Math.round(diffInSeconds), 'second');
  if (absMinutes < 60) return rtf.format(Math.round(diffInSeconds / 60), 'minute');
  if (absHours < 24) return rtf.format(Math.round(diffInSeconds / 3600), 'hour');
  if (absDays < 7) return rtf.format(Math.round(diffInSeconds / 86400), 'day');

  return new Date(timestamp).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const extractEpisodeNumber = (title: string): number => {
  const explicitMatch = title.match(/(?:Episode|Ep\.?|Eps\.?)\s*(\d+(\.\d+)?)/i);
  if (explicitMatch) {
    return parseFloat(explicitMatch[1]);
  }

  const match = title.match(/(\d+(\.\d+)?)/);
  return match ? parseFloat(match[0]) : 0;
};
