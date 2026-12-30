// worker.js - Service Worker for Mini Games PWA
// Caches all static assets for offline use and updates cache on new deploy

const CACHE_NAME = 'mini-games-v70';

// Dynamically determine base path from service worker location to support
// localhost vs GitHub Pages deployment without hardcoding paths
const getBasePath = () => {
  const pathname = self.location.pathname;
  return pathname.substring(0, pathname.lastIndexOf('/') + 1);
};

const basePath = getBasePath();

const ASSETS = [
  basePath,
  basePath + 'index.html',
  basePath + 'block-drop.html',
  basePath + 'maths-quest.html',
  basePath + 'bunny-hop.html',
  basePath + 'meadow-hop.html',
  basePath + 'meadow-hop/style.css',
  basePath + 'meadow-hop/main.js',
  basePath + 'meadow-hop/controls.js',
  basePath + 'meadow-hop/course.js',
  basePath + 'meadow-hop/tree.js',
  basePath + 'meadow-hop/slide.js',
  basePath + 'meadow-hop/crossing.js',
  basePath + 'meadow-hop/deer-motion.js',
  basePath + 'meadow-hop/hud.js',
  basePath + 'meadow-hop/session.js',
  basePath + 'meadow-hop/state.js',
  basePath + 'meadow-hop/gold.js',
  basePath + 'meadow-hop/audio.js',
  basePath + 'meadow-hop/music.js',
  basePath + 'meadow-hop/entities.js',
  basePath + 'meadow-hop/landscape.js',
  basePath + 'meadow-hop/meadow-models.js',
  basePath + 'meadow-hop/menu.js',
  basePath + 'meadow-hop/particles.js',
  basePath + 'meadow-hop/rabbit-motion.js',
  basePath + 'turtle-tide.html',
  basePath + 'turtle-tide/style.css',
  basePath + 'turtle-tide/main.js',
  basePath + 'turtle-tide/sculpt.js',
  basePath + 'turtle-tide/state.js',
  basePath + 'turtle-tide/turtle/air.js',
  basePath + 'turtle-tide/turtle/beak.js',
  basePath + 'turtle-tide/turtle/carapace.js',
  basePath + 'turtle-tide/turtle/catching.js',
  basePath + 'turtle-tide/turtle/effort.js',
  basePath + 'turtle-tide/turtle/energy.js',
  basePath + 'turtle-tide/turtle/heartbeat.js',
  basePath + 'turtle-tide/turtle/motion.js',
  basePath + 'turtle-tide/turtle/nudge.js',
  basePath + 'turtle-tide/turtle/sensor.js',
  basePath + 'turtle-tide/turtle/shells.js',
  basePath + 'turtle-tide/turtle/steering.js',
  basePath + 'turtle-tide/turtle/swim.js',
  basePath + 'turtle-tide/turtle/turtle.js',
  basePath + 'turtle-tide/turtle/zap-body.js',
  basePath + 'turtle-tide/turtle/zap.js',
  basePath + 'turtle-tide/sea/aloft.js',
  basePath + 'turtle-tide/sea/areas.js',
  basePath + 'turtle-tide/sea/banks.js',
  basePath + 'turtle-tide/sea/bleaching.js',
  basePath + 'turtle-tide/sea/circuits.js',
  basePath + 'turtle-tide/sea/coral-bank.js',
  basePath + 'turtle-tide/sea/coral-forms.js',
  basePath + 'turtle-tide/sea/coral-reef.js',
  basePath + 'turtle-tide/sea/effects.js',
  basePath + 'turtle-tide/sea/gardens.js',
  basePath + 'turtle-tide/sea/glow.js',
  basePath + 'turtle-tide/sea/kelp-bodies.js',
  basePath + 'turtle-tide/sea/kelp.js',
  basePath + 'turtle-tide/sea/night.js',
  basePath + 'turtle-tide/sea/outcrops.js',
  basePath + 'turtle-tide/sea/reef-places.js',
  basePath + 'turtle-tide/sea/reef.js',
  basePath + 'turtle-tide/sea/sand.js',
  basePath + 'turtle-tide/sea/streaks.js',
  basePath + 'turtle-tide/sea/streams.js',
  basePath + 'turtle-tide/sea/surge.js',
  basePath + 'turtle-tide/sea/water.js',
  basePath + 'turtle-tide/sea/wreck-bodies.js',
  basePath + 'turtle-tide/sea/wrecks.js',
  basePath + 'turtle-tide/life/alongside.js',
  basePath + 'turtle-tide/life/bottlenose.js',
  basePath + 'turtle-tide/life/companions.js',
  basePath + 'turtle-tide/life/crabs.js',
  basePath + 'turtle-tide/life/creatures.js',
  basePath + 'turtle-tide/life/curious-bodies.js',
  basePath + 'turtle-tide/life/curious-fish.js',
  basePath + 'turtle-tide/life/danger.js',
  basePath + 'turtle-tide/life/dolphin.js',
  basePath + 'turtle-tide/life/encounters.js',
  basePath + 'turtle-tide/life/face.js',
  basePath + 'turtle-tide/life/family.js',
  basePath + 'turtle-tide/life/faraway.js',
  basePath + 'turtle-tide/life/fish-bodies.js',
  basePath + 'turtle-tide/life/fish.js',
  basePath + 'turtle-tide/life/flying-fish.js',
  basePath + 'turtle-tide/life/gentle-bodies.js',
  basePath + 'turtle-tide/life/harmless.js',
  basePath + 'turtle-tide/life/humpback.js',
  basePath + 'turtle-tide/life/hunting.js',
  basePath + 'turtle-tide/life/jelly-wall.js',
  basePath + 'turtle-tide/life/jellyfish.js',
  basePath + 'turtle-tide/life/leap.js',
  basePath + 'turtle-tide/life/moon-jelly.js',
  basePath + 'turtle-tide/life/nurse-shark.js',
  basePath + 'turtle-tide/life/octopus.js',
  basePath + 'turtle-tide/life/otter-body.js',
  basePath + 'turtle-tide/life/otter-pose.js',
  basePath + 'turtle-tide/life/otter.js',
  basePath + 'turtle-tide/life/parade.js',
  basePath + 'turtle-tide/life/pilot.js',
  basePath + 'turtle-tide/life/pod.js',
  basePath + 'turtle-tide/life/posing.js',
  basePath + 'turtle-tide/life/after-dark.js',
  basePath + 'turtle-tide/life/after-dark-bodies.js',
  basePath + 'turtle-tide/life/reef-fish.js',
  basePath + 'turtle-tide/life/reef-shark.js',
  basePath + 'turtle-tide/life/sharks.js',
  basePath + 'turtle-tide/life/sunfish.js',
  basePath + 'turtle-tide/life/tour.js',
  basePath + 'turtle-tide/life/visit.js',
  basePath + 'turtle-tide/life/turtle-bodies.js',
  basePath + 'turtle-tide/life/turtles.js',
  basePath + 'turtle-tide/life/visitor.js',
  basePath + 'turtle-tide/life/whale-shark.js',
  basePath + 'turtle-tide/life/whale.js',
  basePath + 'turtle-tide/life/wildlife.js',
  basePath + 'turtle-tide/people/diver-bodies.js',
  basePath + 'turtle-tide/people/divers.js',
  basePath + 'turtle-tide/people/litter-bodies.js',
  basePath + 'turtle-tide/people/litter.js',
  basePath + 'turtle-tide/people/rescue.js',
  basePath + 'turtle-tide/people/meeting.js',
  basePath + 'turtle-tide/people/paddler-bodies.js',
  basePath + 'turtle-tide/people/paddlers.js',
  basePath + 'turtle-tide/people/submarine-body.js',
  basePath + 'turtle-tide/people/submarine.js',
  basePath + 'turtle-tide/people/trawler-bodies.js',
  basePath + 'turtle-tide/people/trawler.js',
  basePath + 'turtle-tide/rides/current-bodies.js',
  basePath + 'turtle-tide/rides/current.js',
  basePath + 'turtle-tide/rides/ghost.js',
  basePath + 'turtle-tide/rides/race.js',
  basePath + 'turtle-tide/rides/rainbow.js',
  basePath + 'turtle-tide/rides/ride-bodies.js',
  basePath + 'turtle-tide/rides/rides.js',
  basePath + 'turtle-tide/rides/routes.js',
  basePath + 'turtle-tide/rides/vortex.js',
  basePath + 'turtle-tide/rides/way.js',
  basePath + 'turtle-tide/sound/audio.js',
  basePath + 'turtle-tide/sound/danger-music.js',
  basePath + 'turtle-tide/sound/electricity.js',
  basePath + 'turtle-tide/sound/instruments.js',
  basePath + 'turtle-tide/sound/music.js',
  basePath + 'turtle-tide/sound/race-music.js',
  basePath + 'turtle-tide/sound/ride-music.js',
  basePath + 'turtle-tide/sound/tune.js',
  basePath + 'turtle-tide/sound/whale-song.js',
  basePath + 'turtle-tide/screen/animal-facts.js',
  basePath + 'turtle-tide/screen/arrow.js',
  basePath + 'turtle-tide/screen/book-icon.js',
  basePath + 'turtle-tide/screen/book.js',
  basePath + 'turtle-tide/screen/challenge-card.js',
  basePath + 'turtle-tide/screen/chart.js',
  basePath + 'turtle-tide/screen/compass.js',
  basePath + 'turtle-tide/screen/map-button.js',
  basePath + 'turtle-tide/screen/help.js',
  basePath + 'turtle-tide/screen/hud.js',
  basePath + 'turtle-tide/screen/lesson-view.js',
  basePath + 'turtle-tide/screen/look-closer.js',
  basePath + 'turtle-tide/screen/map-tap.js',
  basePath + 'turtle-tide/screen/map.js',
  basePath + 'turtle-tide/screen/next-goal.js',
  basePath + 'turtle-tide/screen/message.js',
  basePath + 'turtle-tide/screen/nearby.js',
  basePath + 'turtle-tide/screen/palm.js',
  basePath + 'turtle-tide/screen/phone.js',
  basePath + 'turtle-tide/screen/portraits.js',
  basePath + 'turtle-tide/screen/reading.js',
  basePath + 'turtle-tide/screen/ride-card.js',
  basePath + 'turtle-tide/screen/screen.js',
  basePath + 'turtle-tide/screen/show-button.js',
  basePath + 'turtle-tide/screen/sign.js',
  basePath + 'turtle-tide/screen/speech.js',
  basePath + 'turtle-tide/screen/tank.js',
  basePath + 'turtle-tide/screen/test-host.js',
  basePath + 'turtle-tide/screen/try-menu.js',
  basePath + 'turtle-tide/screen/welcome.js',
  basePath + 'turtle-tide/screen/what-box.js',
  basePath + 'turtle-tide/screen/ghost-label.js',
  basePath + 'turtle-tide/screen/what-panel.js',
  basePath + 'turtle-tide/screen/what.js',
  basePath + 'turtle-tide/dive/challenges.js',
  basePath + 'turtle-tide/dive/dives.js',
  basePath + 'turtle-tide/dive/explore.js',
  basePath + 'turtle-tide/dive/seek.js',
  basePath + 'turtle-tide/dive/guide.js',
  basePath + 'turtle-tide/dive/hints.js',
  basePath + 'turtle-tide/dive/homeward.js',
  basePath + 'turtle-tide/dive/lesson.js',
  basePath + 'turtle-tide/dive/preferences.js',
  basePath + 'turtle-tide/dive/saved-dive.js',
  basePath + 'turtle-tide/dive/session.js',
  basePath + 'turtle-tide/dive/turns.js',
  basePath + 'turtle-tide/sounds/breath.m4a',
  basePath + 'turtle-tide/sounds/children.m4a',
  basePath + 'turtle-tide/sounds/count-1.m4a',
  basePath + 'turtle-tide/sounds/count-2.m4a',
  basePath + 'turtle-tide/sounds/count-3.m4a',
  basePath + 'turtle-tide/sounds/dive.m4a',
  basePath + 'turtle-tide/sounds/fish-1.m4a',
  basePath + 'turtle-tide/sounds/fish-2.m4a',
  basePath + 'turtle-tide/sounds/fish-3.m4a',
  basePath + 'turtle-tide/sounds/fizz-1.m4a',
  basePath + 'turtle-tide/sounds/fizz-2.m4a',
  basePath + 'turtle-tide/sounds/nose-1.m4a',
  basePath + 'turtle-tide/sounds/nose-2.m4a',
  basePath + 'turtle-tide/sounds/nose-3.m4a',
  basePath + 'turtle-tide/sounds/plunge.m4a',
  basePath + 'turtle-tide/sounds/scuba-in.m4a',
  basePath + 'turtle-tide/sounds/scuba-out.m4a',
  basePath + 'turtle-tide/sounds/stream.m4a',
  basePath + 'turtle-tide/sounds/sweep-1.m4a',
  basePath + 'turtle-tide/sounds/sweep-2.m4a',
  basePath + 'turtle-tide/sounds/sweep-3.m4a',
  basePath + 'turtle-tide/sounds/urgent.m4a',
  // Meadow Hop and Turtle Tide share this copy of Three.js.
  basePath + 'third-party/three-0.180.0/three.module.min.js',
  basePath + 'third-party/three-0.180.0/three.core.min.js',
  basePath + 'manifest.webmanifest',
  basePath + 'worker.js',
  basePath + 'icon.svg',
  basePath + 'screenshots/block-drop/block-drop-light-desktop.webp',
  basePath + 'screenshots/block-drop/block-drop-dark-desktop.webp',
  basePath + 'screenshots/block-drop/block-drop-light-mobile.webp',
  basePath + 'screenshots/block-drop/block-drop-dark-mobile.webp',
  basePath + 'screenshots/maths-quest/maths-quest-desktop.webp',
  basePath + 'screenshots/bunny-hop/bunny-hop.webp',
  basePath + 'screenshots/meadow-hop/meadow-hop.webp',
  basePath + 'screenshots/turtle-tide/turtle-tide.webp',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      // A new cache must use the deployed files even when the old ones are still fresh in the HTTP cache.
      cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    // Other sites on the same domain share this list of caches, so only delete our own old ones
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('mini-games-') && k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(async cached => {
      if (cached) return cached;

      // For navigation requests (HTML pages), try the URL with index.html appended
      // This handles cases like /games/ resolving to /games/index.html
      if (event.request.mode === 'navigate') {
        const url = new URL(event.request.url);
        if (url.pathname.endsWith('/')) {
          const indexMatch = await caches.match(url.pathname + 'index.html');
          if (indexMatch) return indexMatch;
        }
      }

      return fetch(event.request).catch(() => {
        // If offline and we have no cache match, serve index.html as a fallback
        // for navigation requests so the app shell loads instead of a browser error
        if (event.request.mode === 'navigate') {
          return caches.match(basePath + 'index.html');
        }
      });
    })
  );
});
