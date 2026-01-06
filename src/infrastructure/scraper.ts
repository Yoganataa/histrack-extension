import { getSlug, extractEpisodeNumber } from '../utils/formatting';
import type {
  Anime,
  WatchLog,
  Episode,
  ScheduleState,
  DayName,
  ScheduleAnime,
} from '../domain/models';

const queryText = (parent: Document | Element, selectors: string[]): string => {
  for (const s of selectors) {
    const el = parent.querySelector(s);
    if (el && el.textContent) return el.textContent.trim();
  }
  return '';
};

export const DomScraper = {
  parseEpisodePage: (doc: Document) => {
    const postTitle = queryText(doc, ['.posttl', '.entry-title', 'h1']);

    const animeTitle = postTitle
      .replace(/Episode\s+\d+(\.\d+)?.*$/i, '')
      .replace(/Subtitle Indonesia/i, '')
      .trim();

    const allEpLink = doc.querySelector('.flir a[href*="/anime/"]');
    const animeUrl = allEpLink?.getAttribute('href') || '';
    const parentSlug = getSlug(animeUrl);

    if (!parentSlug) {
      console.warn('[Histrack] Failed to find parent slug. Scraper might need an update.');
    }

    const episodeTitleMatch = postTitle.match(/(Episode\s+\d+(\.\d+)?)/i);
    const episodeTitle = episodeTitleMatch ? episodeTitleMatch[0] : 'Episode ?';

    const coverUrl =
      doc.querySelector('.cukder img')?.getAttribute('src') ||
      doc.querySelector('.fotoanime img')?.getAttribute('src') ||
      doc.querySelector('meta[property="og:image"]')?.getAttribute('content') ||
      '';

    const currentUrl = window.location.href;
    const episodeSlug = getSlug(currentUrl);

    return {
      animeUpdate: {
        slug: parentSlug,
        title: animeTitle,
        coverUrl,
        lastWatchedEpisode: episodeTitle,
        lastWatchedUrl: currentUrl,
        lastInteractAt: Date.now(),
      } as Partial<Anime>,

      watchLog: {
        animeSlug: parentSlug,
        animeTitle,
        animeCover: coverUrl,
        episodeSlug,
        episodeTitle,
        url: currentUrl,
        lastWatchedAt: Date.now(),
      } as WatchLog,
    };
  },

  parseDetailPage: (doc: Document) => {
    const currentUrl = window.location.href;
    const slug = getSlug(currentUrl);

    const title = queryText(doc, ['.jdlrx h1', '.posttl', 'h1'])
      .replace('Subtitle Indonesia', '')
      .trim();

    const coverUrl = doc.querySelector('.fotoanime img')?.getAttribute('src') || '';

    let status: 'Ongoing' | 'Completed' | 'Unknown' = 'Unknown';
    const infoParagraphs = Array.from(doc.querySelectorAll('.infozingle p'));
    infoParagraphs.forEach((p) => {
      const text = p.textContent || '';
      if (text.includes('Status')) {
        if (text.toLowerCase().includes('ongoing')) status = 'Ongoing';
        else if (text.toLowerCase().includes('completed')) status = 'Completed';
      }
    });

    const episodes: Episode[] = [];
    const episodeLists = doc.querySelectorAll('.episodelist');

    episodeLists.forEach((list) => {
      const titleEl = list.querySelector('.monktit');
      const listTitle = titleEl?.textContent?.toLowerCase() || '';

      if (listTitle.includes('batch')) {
        return;
      }

      const listItems = list.querySelectorAll('ul li');

      listItems.forEach((li) => {
        const anchor = li.querySelector('a');
        const url = anchor?.getAttribute('href') || '';
        const epTitle = anchor?.textContent?.trim() || '';

        if (url && epTitle) {
          if (
            url.includes('/batch/') ||
            epTitle.toLowerCase().includes('[batch]') ||
            epTitle.toLowerCase().includes(' batch ')
          ) {
            return;
          }

          episodes.push({
            slug: getSlug(url),
            title: epTitle,
            url,
            number: extractEpisodeNumber(epTitle),
          });
        }
      });
    });

    return {
      slug,
      title,
      coverUrl,
      status,
      episodes,
      totalEpisodes: episodes.length,
      lastInteractAt: Date.now(),
    } as Partial<Anime>;
  },

  parseSchedulePage: (doc: Document): ScheduleState => {
    const days: Record<string, ScheduleAnime[]> = {};

    const dayBlocks = doc.querySelectorAll('.kglist321');

    dayBlocks.forEach((block) => {
      const dayHeader = block.querySelector('h2');
      const rawDayName = dayHeader?.textContent?.trim() || '';

      const validDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu', 'Random'];
      const dayName = validDays.find(
        (d) => d.toLowerCase() === rawDayName.toLowerCase()
      ) as DayName;

      if (dayName) {
        const animeList: ScheduleAnime[] = [];
        const links = block.querySelectorAll('ul li a');

        links.forEach((link) => {
          const url = link.getAttribute('href') || '';
          const title = link.textContent?.trim() || '';

          if (url && title) {
            animeList.push({
              title,
              url,
              slug: getSlug(url),
            });
          }
        });

        if (animeList.length > 0) {
          days[dayName] = animeList;
        }
      }
    });

    return {
      lastSyncedAt: Date.now(),
      days: days as Record<DayName, ScheduleAnime[]>,
    };
  },
};
