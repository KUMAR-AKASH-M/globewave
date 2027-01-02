# GlobeWave

Explore free live TV, radio and public webcams from around the world on an interactive globe. No account, no signup.

**Live:** https://kumar-akash-m.github.io/globewave/

## Features
- Draggable dotted globe, huge-type hero, expanding notch navigation
- Live TV by country (24 countries) and category, HLS playback via hls.js
- Radio by country, native audio playback
- Search, favorites saved in your browser, clear error state with next-channel suggestion when a stream is offline
- Webcams: 55 curated public cameras across 19 of 24 countries — 40 embedded via the YouTube player (verified live + embeddable 2026-12-28, health-checked 2027-01-02; dead Golden Temple stream replaced with Mahakaleshwar, Ujjain) plus 15 direct HLS operator streams (verified https + CORS + segment 2026-12-29), all in src/cams.js. Countries with no verified cam (UAE, Pakistan, Bangladesh, Sri Lanka, Nigeria — re-hunted 2026-12-29, only loops/news/offline cams) show an honest empty state

## Data sources
- TV: [IPTV-org](https://github.com/iptv-org/iptv) community playlists
- Radio: [Radio Browser](https://www.radio-browser.info/) API
- Webcams: owners' public YouTube live streams embedded with YouTube's player (autoplay muted; unmute in player), plus direct HLS streams from operators (Livespotting, Quanteec, Camsecure, CoastalCOMS, Minnesota DOT and others, credited per cam) found via the community lists [live-tourist-webcams](https://github.com/Sv3nskie/live-tourist-webcams) and [mirostep/webcams](https://github.com/mirostep/webcams)

GlobeWave does not host or restream media. Your browser connects directly to publicly available sources. All streams belong to their respective owners.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```
