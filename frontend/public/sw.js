const CACHE_NAME = 'nexio-shell-v3'
const OFFLINE_URL = '/offline.html'
const CORE_ASSETS = [
  OFFLINE_URL,
  '/nl/v1/img/logo-mono.svg',
  '/nl/v1/img/keys/enter_0.webp',
  '/nl/v1/fonts/commissioner-cyrillic.woff2',
  '/nl/v1/fonts/commissioner-latin.woff2',
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  // API answers must stay fresh: a cached CSRF token breaks every form after the session changes.
  if (new URL(event.request.url).pathname.startsWith('/api/')) return
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE_URL)))
    return
  }
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
    if (response.ok && new URL(event.request.url).origin === self.location.origin) {
      const copy = response.clone()
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy))
    }
    return response
  })))
})
