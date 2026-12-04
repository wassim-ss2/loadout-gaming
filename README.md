# LOADOUT

A gaming-only social network and organized library for publishing and discovering games, mods, maps, save files, skins, gaming tools, clips, and player discussions.

## Run locally

No build step is required. Open `index.html` in a browser, or serve this folder with any static server:

```bash
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.

## Included in this prototype

- Gaming-only English-first UI with an Arabic language toggle
- Responsive dark gaming interface
- X-inspired social feed with For You, Following, and Media views
- Composer for player posts, gaming tags, media affordances, likes, replies, shares, and bookmarks
- Game library for PC, mobile, and console content
- Filters for full games, mods, maps, save files, skins, and game tools
- Free and paid publishing options with demo pricing
- Clickable game-content detail modal with platform, creator, rating, downloads, and download/buy actions
- File-name preview after choosing an upload
- Search, category filters, trending/newest/top-rated sorting
- Local favorites and post likes/bookmarks using `localStorage`
- Demo publish flow with file selection UI and instant local card creation
- No external backend or account connection required

## To turn it into a production platform

The current publishing flow is intentionally local/demo-only. The next integration would need:

1. Authentication and player/creator profiles
2. Database for games, posts, files, versions, ratings, follows, and downloads
3. Object storage for ZIP/RAR/APK/media uploads with upload progress
4. Server-side validation, malware scanning, game-only moderation, and size limits
5. Free/paid access control, checkout, creator payouts, and purchase history
6. Reporting, version history, content discovery, and analytics
7. CDN delivery for popular game files and media

The UI is already separated into `index.html`, `styles.css`, and `app.js`, so a backend or frontend framework can be connected without changing the visual direction.
