// src/background/index.ts

// Simply logs installation events for now.
// Can be expanded later for background sync if needed.

chrome.runtime.onInstalled.addListener(() => {
  console.log('[Stalblox BG] Extension Installed');
});

chrome.runtime.onStartup.addListener(() => {
  console.log('[Stalblox BG] Browser Startup');
});