# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 0.0.1

### Added
- **Core Tracking**: Automatic detection of watched episodes on `otakudesu.best`.
- **Library System**: Ability to save/bookmark anime into a local collection.
- **History Management**: Comprehensive watch history log with search functionality.
- **Schedule View**: Weekly anime release schedule fetched automatically via Offscreen API.
- **UI/UX**:
  - Modern Dark Mode interface using Tailwind CSS.
  - Responsive popup layout (375x600).
  - "Long Press" interaction for bulk selection on mobile-like environments.
- **Localization**: Support for English (en) and Indonesian (id) languages.
- **Syncing**:
  - Background alarms to sync schedule every 6 hours.
  - Automatic update checks against GitHub Releases.
- **Developer Experience**:
  - Vite + CRXJS setup for hot module replacement (HMR).
  - TypeScript integration.
  - Prettier and ESLint configuration.