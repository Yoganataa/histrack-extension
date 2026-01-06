import { DomScraper } from './infrastructure/scraper';

chrome.runtime.onMessage.addListener(async (msg, _sender, sendResponse) => {
  if (msg.type === 'PARSE_SCHEDULE') {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(msg.html, 'text/html');

      const scheduleData = DomScraper.parseSchedulePage(doc);

      sendResponse({ success: true, data: scheduleData });
    } catch (error) {
      console.error('Offscreen Parsing Error:', error);
      sendResponse({ success: false, error: String(error) });
    }
  }

  return true;
});
