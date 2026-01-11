// src/infrastructure/scraper.ts
import { extractRobloxUserId } from '../utils/formatting';
import type { RobloxUser } from '../domain/models';

/**
 * Helper to safely extract text content from a DOM element.
 */
const getText = (parent: Element | Document, selector: string): string => {
  const el = parent.querySelector(selector);
  return el?.textContent?.trim() || '';
};

/**
 * Helper to extract an attribute.
 */
const getAttr = (parent: Element | Document, selector: string, attr: string): string => {
  const el = parent.querySelector(selector);
  return el?.getAttribute(attr)?.trim() || '';
};

export const DomScraper = {
  /**
   * Mengambil User ID dari URL saat ini.
   */
  getUserIdFromUrl: (): string | null => {
    return extractRobloxUserId(window.location.href);
  },

  /**
   * Mengecek apakah tombol Next (kanan) ada dan bisa diklik.
   */
  getNextButton: (doc: Document): HTMLButtonElement | null => {
    // Selector berdasarkan HTML: <button class="btn-generic-right-sm">
    const btn = doc.querySelector('button.btn-generic-right-sm') as HTMLButtonElement;

    // Tombol ada DAN tidak memiliki atribut disabled
    if (btn && !btn.hasAttribute('disabled') && !btn.classList.contains('disabled')) {
      return btn;
    }
    return null;
  },

  /**
   * Parsing hanya LIST teman yang sedang tampil di layar saat ini.
   * Logic penggabungan (pagination) ada di content script.
   */
  parseVisibleFriends: (doc: Document): RobloxUser[] => {
    const friends: RobloxUser[] = [];
    // Selector berdasarkan HTML: <li class="list-item avatar-card">
    const friendCards = doc.querySelectorAll('li.list-item.avatar-card');

    friendCards.forEach((card) => {
      // ID ada di atribut <li id="123">
      const id = card.id || card.getAttribute('id');
      if (!id) return;

      // Avatar: <span class="thumbnail-2d-container ..."><img src="...">
      const avatarUrl = getAttr(card, '.avatar-card-image img', 'src');

      // Display Name: <div class="avatar-name-container"><a ...>Name</a>
      const displayName = getText(card, '.avatar-name');

      // Username & Status ada di .avatar-card-label
      // Label 1: @Username
      // Label 2: Status (Offline/Online)
      let username = '';
      let statusText = 'Offline';
      let isOnline = false;

      const labels = card.querySelectorAll('.avatar-card-label');
      labels.forEach((label) => {
        const text = label.textContent?.trim() || '';
        if (text.startsWith('@')) {
          username = text.replace('@', '');
        } else {
          // Asumsi label yang tidak mulai dengan @ adalah status
          statusText = text;
        }
      });

      // Cek status icon jika text status ambigu
      // <div class="avatar-status"><span class="icon-online">...
      const statusIcon = card.querySelector('.avatar-status span');
      if (statusIcon) {
        if (statusIcon.classList.contains('icon-online')) {
          isOnline = true;
          statusText = 'Online';
        } else if (statusIcon.classList.contains('icon-game')) {
          isOnline = true;
          statusText = 'In Game';
        } else if (statusIcon.classList.contains('icon-studio')) {
          isOnline = true;
          statusText = 'In Studio';
        }
      }

      // Fallback status text check
      if (statusText === 'Online' || statusText === 'In Game') {
        isOnline = true;
      }

      const profileUrl = getAttr(card, '.avatar-card-link', 'href');

      friends.push({
        userId: id,
        username: username || displayName,
        displayName,
        avatarUrl,
        profileUrl: profileUrl.startsWith('http')
          ? profileUrl
          : `https://www.roblox.com${profileUrl}`,
        isOnline,
        statusText,
      });
    });

    return friends;
  },

  /**
   * Parsing halaman profil utama untuk mendapatkan metadata Cover/Header.
   * (Hanya dijalankan jika data belum ada di cache atau sedang di halaman profil).
   */
  parseProfileHeader: (doc: Document): RobloxUser | null => {
    const userId = extractRobloxUserId(window.location.href);
    if (!userId) return null;

    // Selector Header Profile Roblox
    // Mencoba beberapa kemungkinan selector karena Roblox sering update UI
    const displayName =
      getText(doc, '.profile-display-name') ||
      getText(doc, '.profile-header-names .text-heading-large') ||
      getText(doc, 'h1.profile-name');

    const usernameRaw =
      getText(doc, '.profile-username') ||
      getText(doc, '.profile-header-username') ||
      getText(doc, '.profile-display-name'); // Fallback

    const username = usernameRaw.replace('@', '').trim();

    const avatarUrl =
      getAttr(doc, '.profile-avatar-image img', 'src') ||
      getAttr(doc, '.thumbnail-span img', 'src');

    return {
      userId,
      username,
      displayName,
      avatarUrl,
      profileUrl: window.location.href,
      isOnline: false, // Default for target user header
      statusText: '',
    };
  },
};