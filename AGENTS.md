# AGENTS.md

This file provides guidance to coding agents working with code in this repository.

## Project Overview

A collection of kid-friendly mini games published as a PWA to GitHub Pages.

Prefer a single self-contained HTML file for simple games. Larger games may keep CSS and JavaScript modules in a matching folder beside their HTML entry point. Keep deployment build-free, prefer native browser APIs and document any pinned runtime dependencies and how they work offline.

Before editing `meadow-hop.html` or anything under `meadow-hop/`, read `meadow-hop/AGENTS.md`. Before editing `turtle-tide.html` or anything under `turtle-tide/`, read `turtle-tide/AGENTS.md`.

## Architecture

- **Game rendering**: Block Drop, Maths Quest and Bunny Hop use Canvas 2D. Meadow Hop and Turtle Tide use Three.js for 3D rendering. Games use the Web Audio API for sound and `localStorage` for persistence.
- **Home page**: `index.html` is the launcher with game cards, screenshot gallery, PWA install prompt, and share functionality.
- **Service worker**: `worker.js` caches all assets for offline use.
- **PWA manifest**: `manifest.webmanifest` defines the installable app metadata.

## Key Conventions

- **Modern web standards**: Use modern CSS (nested selectors, `@layer`, custom properties, `dialog` element, etc.) and HTML5 best practices. No transpilation or polyfills.
- **No frameworks**: Avoid React, Vue, etc. State management uses a lightweight reactive state class defined locally in each game file.

## Previews

Choose the address by who has to open it. Work mustn't stop to wait for the user to approve an address, above all while they're away.

- **Your own checks:** `http://localhost:<port>`, with a new port for each version.
- **The user, on another device at home:** the computer's Wi-Fi address, reusing a port they have already allowed. Stop the old preview on that port first, if it's yours. A reused port can show old files, so clear the service worker and saved files for that address, or tell the user how to.
- **The user, when they're away:** `https://rawcdn.githack.com/anupshah/games/<full commit>/<page>.html`, which opens anywhere. The commit has to be pushed to a branch first. Ask before pushing, unless the user has already approved pushes to that branch. Never push to `main` just for a preview.

For localhost and Wi-Fi previews:

- Serve an isolated snapshot outside the working tree, never the live checkout or a symlink to it. Switching branches must leave existing previews working. Include only the required game files, with their repository-relative paths.
- For a committed build, use `git archive` with the intended commit and game paths. To preview uncommitted work, copy the current files, including new assets. Keep the snapshot for as long as its server runs.
- For persistence or cache upgrade tests, update only that test's snapshot and keep its address the same.

Open every link in a fresh browser tab before sharing it, and check that it shows the right version. Record the address, the snapshot's location and the commit or working state.

## Commits

- Outside Turtle Tide, show the proposed message and wait for a yes before committing. Don't keep asking while the user is still trying things out. Turtle Tide's own rules are in `turtle-tide/AGENTS.md`.
- Keep messages short and plain. Leave out the `Co-Authored-By` line.
- Always ask before pushing to `main`, because that deploys the site.

## Sessions and subagents

- When the user is around, give a large separate piece of work to a child session, which they can open and steer. When they're away or asleep, use subagents, because the app may refuse to start a session then.
- Don't let two agents change the same files at once.
- Use a model and effort level that suit the work. Keep high effort for hard problems.
- While the user is away, leave any step that needs their approval until last, and carry on with everything else.
- Check that a subagent really finished. An empty result isn't a pass.

## Long coordinating sessions

For a session that runs several phases of work, such as Turtle Tide's:

- Tell the user when it's a good moment to end the session and start a new one. Good moments are when a phase is committed and nothing is running, and any of these is true: the context is more than about 60% full, the next work is a different kind, or there's about to be a long break.
- Suggest compacting instead when the work is partway through a phase, or the user is still sending comments. After two or three compactions, a new session is better at the next good moment.
- Say it in a line or two at the end of a reply, once for each such moment. Don't suggest it in the middle of a phase, or while the user is trying something out and commenting on it.
- Before suggesting it, save what the next session needs in the project's plan and progress log: what's done, what's next, the user's decisions, open questions, and anything that ends with the session, such as reminders.
- Give the user a short message to paste into the new session. It should name the files to read first.

## Deployment

Push to `main` branch — GitHub Pages serves automatically. Bump `CACHE_NAME` in `worker.js` only once per deployment that changes cached files or dependencies, even if you make several changes before pushing.
