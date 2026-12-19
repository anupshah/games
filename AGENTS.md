# AGENTS.md

This file provides guidance to coding agents working with code in this repository.

## Project Overview

A collection of kid-friendly mini games published as a PWA to GitHub Pages.

Prefer a single self-contained HTML file for simple games. Larger games may keep CSS and JavaScript modules in a matching folder beside their HTML entry point. Keep deployment build-free, prefer native browser APIs and document any pinned runtime dependencies and how they work offline.

Before editing `meadow-hop.html` or anything under `meadow-hop/`, read `meadow-hop/AGENTS.md`.

## Architecture

- **Game rendering**: Block Drop, Maths Quest and Bunny Hop use Canvas 2D. Meadow Hop uses Three.js for 3D rendering. Games use the Web Audio API for sound and `localStorage` for persistence.
- **Home page**: `index.html` is the launcher with game cards, screenshot gallery, PWA install prompt, and share functionality.
- **Service worker**: `worker.js` caches all assets for offline use. Uses a versioned `CACHE_NAME` (e.g., `mini-games-v12`) — **bump this version whenever any cached file changes** so users get updates.
- **PWA manifest**: `manifest.webmanifest` defines the installable app metadata.

## Key Conventions

- **Modern web standards**: Use modern CSS (nested selectors, `@layer`, custom properties, `dialog` element, etc.) and HTML5 best practices. No transpilation or polyfills.
- **No frameworks**: Avoid React, Vue, etc. State management uses a lightweight reactive state class defined locally in each game file.

## Deployment

Push to `main` branch — GitHub Pages serves automatically. After any content change, remember to bump the `CACHE_NAME` version in `worker.js`.
