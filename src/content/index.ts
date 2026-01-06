import { DomScraper } from '../infrastructure/scraper';
import { StorageAdapter } from '../infrastructure/storage';

const handleEpisodePage = async () => {
  console.log('[Histrack] Detecting Episode Page...');
  try {
    const data = DomScraper.parseEpisodePage(document);

    if (!data || !data.animeUpdate.slug) {
      console.warn('[Histrack] Failed to parse episode data.');
      return;
    }

    await StorageAdapter.upsertAnime(data.animeUpdate.slug, data.animeUpdate);

    await StorageAdapter.logHistory(data.watchLog);

    console.log(`[Histrack] Success: ${data.animeUpdate.title} - ${data.watchLog.episodeTitle}`);
  } catch (e) {
    console.error('[Histrack] Error scraping episode:', e);
  }
};

const handleDetailPage = async () => {
  console.log('[Histrack] Detecting Anime Detail Page...');
  try {
    const animeData = DomScraper.parseDetailPage(document);

    if (animeData.slug) {
      await StorageAdapter.upsertAnime(animeData.slug, animeData);
      console.log(`[Histrack] Anime Info Updated: ${animeData.title}`);
    }
  } catch (e) {
    console.error('[Histrack] Error scraping anime detail:', e);
  }
};

const path = window.location.pathname;

setTimeout(() => {
  if (path.includes('/episode/')) {
    handleEpisodePage();
  } else if (path.includes('/anime/')) {
    handleDetailPage();
  }
}, 1000);
