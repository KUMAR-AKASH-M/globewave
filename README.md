# GlobeWave

Explore free live TV and radio from around the world on an interactive globe. No account, no signup.

**Live:** https://kumar-akash-m.github.io/globewave/

## Features
- Draggable dotted globe, huge-type hero, expanding notch navigation
- Live TV by country (24 countries) and category, HLS playback via hls.js
- Radio by country, native audio playback
- Search, favorites saved in your browser, clear error state with next-channel suggestion when a stream is offline
- Webcams mode is curated-next: honest placeholder until embeddable public cameras are verified

## Data sources
- TV: [IPTV-org](https://github.com/iptv-org/iptv) community playlists
- Radio: [Radio Browser](https://www.radio-browser.info/) API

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
