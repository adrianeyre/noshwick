import { ADOPT } from '../src/offline/caches.ts';
import type { Site } from './site.ts';
import { Versions } from './versions.ts';

declare const self: ServiceWorkerGlobalScope;
/** Put here by offline-plugin.ts. */
declare const NOSHWICK_SITE: Site;

const PAGE = '/index.html';
const versions = new Versions(NOSHWICK_SITE, { caches, fetch: (url, init) => fetch(url, init) });

self.addEventListener('install', (event) => event.waitUntil(versions.install()));
// Claiming the open page means that the rest of its code is there without the network from the first visit.
self.addEventListener('activate', (event) => event.waitUntil(versions.activate().then(() => self.clients.claim())));

// A new version waits until every page of the old one is closed, unless the player asks for it.
self.addEventListener('message', ({ data }) => {
  if (data === ADOPT) void self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin) return;
  const path = request.mode === 'navigate' && pathname === '/' ? PAGE : pathname;
  if (!versions.holds(path)) return;
  event.respondWith(versions.find(path).then((found) => found ?? fetch(request)));
});
