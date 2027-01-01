const CACHE_NAME = 'gym-timer-v1';
const APP_SHELL = './index.html';

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return cache.add(APP_SHELL);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (key) {
              return key !== CACHE_NAME;
            })
            .map(function (key) {
              return caches.delete(key);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.mode !== 'navigate') return;

  event.respondWith(
    fetch(event.request).catch(function () {
      return caches.match(APP_SHELL);
    })
  );
});

self.addEventListener('message', function (event) {
  const data = event.data || {};
  if (data.type !== 'SHOW_REST_NOTIFICATION') return;

  event.waitUntil(
    self.registration.showNotification('Отдых окончен', {
      body: 'Пора к следующему подходу',
      icon: './icon-192.png',
      tag: 'gym-rest-finished',
      renotify: true
    }).catch(function () {})
  );
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(function (clientList) {
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if ('focus' in client) return client.focus();
        }
        if (self.clients.openWindow) return self.clients.openWindow('./');
      })
      .catch(function () {})
  );
});
