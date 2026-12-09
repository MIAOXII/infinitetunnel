# Infinite Tunnel
Interactive six-dimension web experience by [Miaoxii](https://miaoxii.vercel.app).

## Structure
```
index.html            page + SEO meta + JSON-LD
css/style.css         all styles
js/main.js            entry point + animation loop
js/config.js          dimensions, constants, storage keys, sound styles
js/state.js           shared state
js/storage.js         localStorage helpers (speed, unlocked, sound style)
js/renderer.js        canvas drawing (arches, particles, ripples)
js/input.js           wheel, keys, drag, hold, fling
js/ui.js              HUD, dots, buttons (sound, sound style, drift, speed)
js/audio/engine.js    AudioContext + master volume
js/audio/effects.js   hold-rush + click chime (both styles)
js/audio/ambient.js   Sound style 1: ambient whoosh
js/audio/glass.js     Sound style 2: glass notes while dragging
js/audio/index.js     audio exports + applySoundMode()
assets/               icons + og-image
```

## Sound style button
"Sound style" button switches Ambient <-> Glass. Choice is saved in localStorage.

## Run locally
ES modules need a server (not file://):
`npx serve .`  or  `python3 -m http.server`

## Before deploy
Replace `infinitetunnel.vercel.app` in index.html, robots.txt, sitemap.xml.
