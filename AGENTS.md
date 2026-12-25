# AGENTS.md

This file provides guidance to coding agents working with code in this repository.

## Project Overview

A collection of kid-friendly mini games published as a PWA to GitHub Pages.

Prefer a single self-contained HTML file for simple games. Larger games may keep CSS and JavaScript modules in a matching folder beside their HTML entry point. Keep deployment build-free, prefer native browser APIs and document any pinned runtime dependencies and how they work offline.

Before editing `meadow-hop.html` or anything under `meadow-hop/`, read `meadow-hop/AGENTS.md`.

## Architecture

- **Game rendering**: Block Drop, Maths Quest and Bunny Hop use Canvas 2D. Meadow Hop uses Three.js for 3D rendering. Games use the Web Audio API for sound and `localStorage` for persistence.
- **Home page**: `index.html` is the launcher with game cards, screenshot gallery, PWA install prompt, and share functionality.
- **Service worker**: `worker.js` caches all assets for offline use.
- **PWA manifest**: `manifest.webmanifest` defines the installable app metadata.

## Key Conventions

- **Modern web standards**: Use modern CSS (nested selectors, `@layer`, custom properties, `dialog` element, etc.) and HTML5 best practices. No transpilation or polyfills.
- **No frameworks**: Avoid React, Vue, etc. State management uses a lightweight reactive state class defined locally in each game file.

## Wi-Fi previews

- Give each preview its own unused LAN port and an isolated snapshot outside the working tree. Serve only the required game files, preserving their repository-relative paths. Never serve the live checkout or symlink back to it. Switching branches must leave existing previews working.
- For a committed build, use `git archive` with the intended commit and game paths. To preview uncommitted work, copy the current files, including new assets. Keep the snapshot available for the lifetime of its server.
- Verify the Wi-Fi URL in a fresh browser tab before sharing it. Record the port, snapshot location and revision or working state. For persistence or cache upgrade tests, update only that test's isolated snapshot and keep its origin stable.

## Long coordinating sessions

For a session that runs several phases of work, such as Turtle Tide's:

- Tell the user when it's a good moment to end the session and start a new one. Good moments are when a phase is committed and nothing is running, and any of these is true: the context is more than about 60% full, the next work is a different kind, or there's about to be a long break.
- Suggest compacting instead when the work is partway through a phase, or the user is still sending comments. After two or three compactions, a new session is better at the next good moment.
- Say it in a line or two at the end of a reply, once for each such moment. Don't suggest it in the middle of a phase, or while the user is trying something out and commenting on it.
- Before suggesting it, save what the next session needs in the project's plan and progress log: what's done, what's next, the user's decisions, open questions, and anything that ends with the session, such as reminders.
- Give the user a short message to paste into the new session. It should name the files to read first.

## Deployment

Push to `main` branch — GitHub Pages serves automatically. Bump `CACHE_NAME` in `worker.js` only once per deployment that changes cached files or dependencies, even if you make several changes before pushing.
