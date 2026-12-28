# GlobeWave

Explore free live TV, radio and public webcams from around the world on an interactive globe. No account, no signup.

**Live:** https://kumar-akash-m.github.io/globewave/

## Features
- Draggable dotted globe, huge-type hero, expanding notch navigation
- Live TV by country (24 countries) and category, HLS playback via hls.js
- Radio by country, native audio playback
- Search, favorites saved in your browser, clear error state with next-channel suggestion when a stream is offline
- Webcams: 38 curated public cameras across 19 of 24 countries, embedded via the YouTube player; every cam verified live + embeddable on 2026-12-28 (src/cams.js). Countries with no verified cam (UAE, Pakistan, Bangladesh, Sri Lanka, Nigeria) show an honest empty state

## Data sources
- TV: [IPTV-org](https://github.com/iptv-org/iptv) community playlists
- Radio: [Radio Browser](https://www.radio-browser.info/) API
- Webcams: owners' public YouTube live streams, embedded with YouTube's player (autoplay muted; unmute in player)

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
