# HisTrack - Anime Tracker Extension

![Version](https://img.shields.io/badge/version-0.0.1-blue)
![License](https://img.shields.io/badge/license-MIT-green)

**HisTrack** is a sophisticated Chrome Extension built to automate your anime watching experience on [Otakudesu](https://otakudesu.best). It seamlessly tracks your progress, manages your library, and keeps you updated with the latest release schedules without requiring a third-party account login.

## ✨ Features


### 🎯 Automated Tracking
- **Smart Detection**: Automatically detects when you visit an episode page and logs it to your history.
- **Progress Sync**: Updates the "Last Watched" status for specific anime in your collection immediately.
- **Resume Playback**: One-click button to jump exactly to the episode you were watching or the next available one.

### 📚 Library & History
- **Local Collection**: Bookmark your favorite anime. Data is stored locally in your browser via Chrome Storage API.
- **Detailed History**: View a chronological log of every episode you've watched.
- **Bulk Actions**: Long-press (or click and hold) to enter selection mode to delete multiple items at once.

### 📅 Live Schedule
- **Weekly Updates**: Fetches the latest release schedule from the source.
- **Today's Highlight**: Automatically highlights anime releasing on the current day.
- **Integration**: Shows checkmarks for anime that are already in your collection.

### ⚙️ Technical Highlights
- **Privacy First**: No external servers. All data lives in your browser's `local` storage.
- **Performance**: Uses `chrome.offscreen` API for parsing HTML in the background without affecting browsing performance.
- **Localization**: Fully localized in **English** and **Indonesian**.

## 🛠️ Tech Stack

- **Framework**: [React](https://react.dev/) v19
- **Build Tool**: [Vite](https://vitejs.dev/) + [@crxjs/vite-plugin](https://crxjs.dev/vite-plugin)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Icons**: Lucide React

## 📦 Installation

### For Users (Load Unpacked)
1. Download the latest `histrack-extension-vX.X.X.zip` from the [Releases Page](../../releases).
2. Extract the zip file.
3. Open Chrome and navigate to `chrome://extensions/`.
4. Enable **Developer mode** (toggle in the top right corner).
5. Click **Load unpacked**.
6. Select the extracted folder.

### For Developers
1. **Clone the repository**
   ```bash
   git clone [https://github.com/yoganataa/histrack-extension.git](https://github.com/yoganataa/histrack-extension.git)
   cd histrack-extension