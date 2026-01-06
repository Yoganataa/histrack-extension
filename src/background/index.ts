import { StorageAdapter } from '../infrastructure/storage';
import { isNewerVersion } from '../utils/version';

const ALARM_SCHEDULE = 'fetch_schedule';
const ALARM_UPDATE = 'check_update';

const SCHEDULE_URL = 'https://otakudesu.best/jadwal-rilis/';
const SCHEDULE_INTERVAL = 360;

const GITHUB_REPO = {
  owner: 'yoganataa',
  name: 'histrack-extension',
};
const UPDATE_INTERVAL = 720;

chrome.runtime.onInstalled.addListener(() => {
  console.log('[Histrack BG] Extension Installed/Updated');
  setupAlarms();
  fetchAndSaveSchedule();
  checkForUpdates();
});

chrome.runtime.onStartup.addListener(() => {
  console.log('[Histrack BG] Browser Startup');
  checkForUpdates();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_SCHEDULE) {
    fetchAndSaveSchedule();
  } else if (alarm.name === ALARM_UPDATE) {
    checkForUpdates();
  }
});

function setupAlarms() {
  chrome.alarms.clearAll(() => {
    chrome.alarms.create(ALARM_SCHEDULE, { periodInMinutes: SCHEDULE_INTERVAL });
    chrome.alarms.create(ALARM_UPDATE, { periodInMinutes: UPDATE_INTERVAL });
  });
}

async function getOffscreenDocument() {
  const path = '/src/offscreen.html';
  const offscreenUrl = chrome.runtime.getURL(path);

  try {
    const res = await fetch(offscreenUrl);
    if (!res.ok) {
      console.error(`[Histrack BG] Offscreen file not found at: ${offscreenUrl}`);
    }
  } catch (e) {
    console.error(`[Histrack BG] Error checking offscreen file:`, e);
  }

  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
    documentUrls: [offscreenUrl],
  });

  if (existingContexts.length > 0) {
    return;
  }

  try {
    await chrome.offscreen.createDocument({
      url: path,
      reasons: [chrome.offscreen.Reason.DOM_PARSER],
      justification: 'Parsing HTML for anime release schedule',
    });
  } catch (err) {
    throw new Error(
      `Failed to create offscreen document (${path}): ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

async function fetchAndSaveSchedule() {
  let htmlText = '';

  try {
    console.log('[Histrack BG] Fetching Schedule HTML...');
    const response = await fetch(SCHEDULE_URL);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
    }

    htmlText = await response.text();
  } catch (fetchError) {
    console.error('[Histrack BG] Failed to download schedule HTML:', fetchError);
    return;
  }

  try {
    await getOffscreenDocument();

    const result = await chrome.runtime.sendMessage({
      type: 'PARSE_SCHEDULE',
      html: htmlText,
    });

    if (result && result.success && result.data) {
      const scheduleData = result.data;
      if (Object.keys(scheduleData.days).length > 0) {
        await StorageAdapter.saveSchedule(scheduleData);
        console.log(
          `[Histrack BG] Schedule updated. Last synced: ${new Date(scheduleData.lastSyncedAt).toLocaleTimeString()}`
        );
      } else {
        console.warn('[Histrack BG] Schedule data empty after parsing.');
      }
    } else {
      console.error('[Histrack BG] Failed parsing in offscreen:', result?.error || 'Unknown error');
    }
  } catch (parsingError) {
    console.error('[Histrack BG] Failed to process/parse schedule:', parsingError);
  }
}

async function checkForUpdates() {
  try {
    const endpoint = `https://api.github.com/repos/${GITHUB_REPO.owner}/${GITHUB_REPO.name}/releases/latest`;
    const response = await fetch(endpoint);

    if (!response.ok) return;

    const data = await response.json();
    const latestVersion = data.tag_name;
    const currentVersion = chrome.runtime.getManifest().version;

    if (latestVersion && isNewerVersion(currentVersion, latestVersion)) {
      await StorageAdapter.saveUpdateInfo({
        available: true,
        version: latestVersion,
        url: data.html_url,
        lastChecked: Date.now(),
      });
    } else {
      await StorageAdapter.saveUpdateInfo({
        available: false,
        version: currentVersion,
        url: '',
        lastChecked: Date.now(),
      });
    }
  } catch (error) {
    console.error('[Histrack BG] Failed update check:', error);
  }
}
