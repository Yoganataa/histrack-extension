import { DomScraper } from '../infrastructure/scraper';
import { StorageAdapter } from '../infrastructure/storage';
import type { RobloxUser } from '../domain/models';

/**
 * Utilitas sleep standar
 */
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Utilitas untuk menunggu elemen spesifik muncul di DOM
 */
const waitForElement = (selector: string, timeout = 20000): Promise<Element | null> => {
  return new Promise((resolve) => {
    if (document.querySelector(selector)) return resolve(document.querySelector(selector));

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const observer = new MutationObserver((_mutations) => {
      if (document.querySelector(selector)) {
        resolve(document.querySelector(selector));
        observer.disconnect();
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, timeout);
  });
};

/**
 * [UPDATED] Menunggu sampai DATA profil PENTING benar-benar terisi.
 * Validasi meliputi:
 * 1. Gambar Avatar (.profile-avatar-thumb img) harus ada src-nya.
 * 2. Statistik (.profile-header-social-counts) harus sudah muncul.
 * 3. Nama user harus ter-parse.
 */
const waitForProfileDataLoad = async (timeout = 20000): Promise<boolean> => {
  const startTime = Date.now();

  return new Promise((resolve) => {
    const checkInterval = setInterval(() => {
      // 1. Cek Avatar Image (Sesuai request user)
      // Mencari img di dalam container thumbnail
      const avatarImg = document.querySelector('.profile-avatar-thumb img, .avatar-card-image img') as HTMLImageElement;
      const isAvatarReady = avatarImg && avatarImg.src && avatarImg.src.length > 0;

      // 2. Cek Social Counts (Connections/Friends)
      // Memastikan elemen <ul> class 'profile-header-social-counts' ada dan memiliki child <li>
      const socialCounts = document.querySelector('.profile-header-social-counts');
      const isSocialReady = socialCounts && socialCounts.querySelectorAll('li').length > 0;

      // 3. Cek Data Text (Nama & Username) via Scraper
      const userData = DomScraper.parseProfileHeader(document);
      const isTextReady = userData && 
                          userData.displayName && 
                          userData.displayName.trim().length > 0 &&
                          userData.username;

      // --- DEBUG LOG (Opsional: untuk memantau status loading di console) ---
      // console.log('[Stalblox] Loading check:', { isAvatarReady, isSocialReady, isTextReady });

      // Jika KETIGANYA sudah siap, baru kita lanjut
      if (isAvatarReady && isSocialReady && isTextReady) {
        clearInterval(checkInterval);
        resolve(true);
      }

      // Timeout safety
      if (Date.now() - startTime > timeout) {
        clearInterval(checkInterval);
        console.warn('[Stalblox] Timeout waiting for full profile data load.');
        resolve(false); 
      }
    }, 500); // Cek setiap 0.5 detik
  });
};

/**
 * Helper: Mengambil ID user pertama yang terlihat di list teman.
 */
const getFirstVisibleFriendId = (): string | null => {
  const firstCard = document.querySelector('li.list-item.avatar-card');
  return firstCard ? (firstCard.id || firstCard.getAttribute('id')) : null;
};

/**
 * Helper: Menunggu halaman teman berubah isinya setelah klik Next.
 */
const waitForNextPageLoad = async (oldFirstId: string | null): Promise<boolean> => {
  return new Promise((resolve) => {
    const checkInterval = setInterval(() => {
      const currentFirstId = getFirstVisibleFriendId();
      if (currentFirstId && currentFirstId !== oldFirstId) {
        clearInterval(checkInterval);
        resolve(true);
      }
    }, 200);

    setTimeout(() => {
      clearInterval(checkInterval);
      resolve(false);
    }, 15000); // Naikkan timeout sedikit untuk safety
  });
};

/**
 * Handler Halaman Profile (Otomatis Scrape Cover)
 */
const handleProfilePage = async () => {
  console.log('[Stalblox] Profile page detected. Initializing checks...');

  // 1. Tunggu container utama muncul dulu
  const container = await waitForElement('.profile-header-content, .profile-display-name, .header-title');
  if (!container) return;

  // 2. [KRUSIAL] Tunggu elemen-elemen spesifik (Avatar & Social Counts)
  console.log('[Stalblox] Container found. Waiting for Avatar and Social Counts...');
  const isDataReady = await waitForProfileDataLoad(20000); // Tunggu maks 20 detik

  if (isDataReady) {
    // Beri napas sedikit lagi untuk memastikan visual stabil
    await sleep(500);
    
    try {
      const user = DomScraper.parseProfileHeader(document);
      if (user && user.userId) {
        await StorageAdapter.upsertProfileMetadata(user);
        console.log(`[Stalblox] Success! Updated cover for: ${user.displayName} (${user.username})`);
      }
    } catch (e) {
      console.error('[Stalblox] Error scraping profile:', e);
    }
  } else {
    console.warn('[Stalblox] Failed to get valid profile data after waiting.');
  }
};

/**
 * Logika Scraping Teman (Dijalankan via Tombol Fetch)
 */
const executeScrapeProcess = async (): Promise<{ success: boolean; count: number }> => {
  const targetUserId = DomScraper.getUserIdFromUrl();
  if (!targetUserId) return { success: false, count: 0 };

  console.log('[Stalblox] Starting Friend Scrape Process...');

  const listEl = await waitForElement('.avatar-cards, .friends-content');
  if (!listEl) {
    console.warn('[Stalblox] Friends list container not found.');
    return { success: false, count: 0 };
  }

  // Cek Cache Profil (Cover Data) - Skip scrape header jika sudah ada
  try {
    const existing = await StorageAdapter.getProfile(targetUserId);
    if (!existing) {
       console.log('[Stalblox] Profile not in cache. Creating basic placeholder.');
       const pageTitle = document.title.replace("'s Connections - Roblox", "").replace("Connections - Roblox", "").trim();
       const newUser: RobloxUser = {
          userId: targetUserId,
          username: pageTitle,
          displayName: pageTitle,
          avatarUrl: '', 
          profileUrl: `https://www.roblox.com/users/${targetUserId}/profile`,
          isOnline: false
       };
       await StorageAdapter.upsertProfileMetadata(newUser);
    } else {
        console.log('[Stalblox] Profile found in cache. Using existing cover data.');
    }
  } catch (e) {
    console.error('Metadata check error', e);
  }

  const allFriends: RobloxUser[] = [];
  const processedIds = new Set<string>();
  let hasNext = true;
  let pageCount = 1;

  while (hasNext) {
    const currentBatch = DomScraper.parseVisibleFriends(document);
    
    let newInPage = 0;
    currentBatch.forEach(friend => {
      if (!processedIds.has(friend.userId)) {
        processedIds.add(friend.userId);
        allFriends.push(friend);
        newInPage++;
      }
    });

    console.log(`[Stalblox] Page ${pageCount}: Got ${newInPage} new items.`);

    const nextBtn = DomScraper.getNextButton(document);
    
    if (nextBtn) {
      const currentFirstId = getFirstVisibleFriendId();

      nextBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await sleep(300); 
      nextBtn.click();
      
      console.log('[Stalblox] Loading next page...');
      const loaded = await waitForNextPageLoad(currentFirstId);
      
      if (loaded) {
          // Beri jeda 1.5 detik agar gambar avatar di halaman baru sempat load
          // User bilang "kurang lebih 2 detik", jadi kita pakai 1.5s - 2s
          await sleep(1500); 
          pageCount++;
      } else {
          console.warn('[Stalblox] Pagination stopped (No change detected).');
          hasNext = false;
      }
    } else {
      hasNext = false;
      console.log('[Stalblox] No "Next" button found. Reached end.');
    }
  }

  if (allFriends.length > 0) {
    await StorageAdapter.addSnapshot(targetUserId, allFriends);
    console.log(`[Stalblox] Finished. Saved ${allFriends.length} connections.`);
    return { success: true, count: allFriends.length };
  }

  return { success: false, count: 0 };
};

// --- Message Listener ---
chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.type === 'START_SCRAPE') {
    executeScrapeProcess().then((result) => {
      sendResponse(result);
    });
    return true; 
  }
});

// --- Auto-Run Logic ---
const init = () => {
  const path = window.location.pathname;
  if (path.includes('/profile')) {
    handleProfilePage();
  }
};

let lastUrl = location.href;
new MutationObserver(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    init();
  }
}).observe(document, { subtree: true, childList: true });

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}