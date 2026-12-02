/* PULAAR — Web Push & Notification Click Handlers */
self.addEventListener('push', function (event) {
  var payload = {
    title: 'Pulaagu',
    body: 'Nouvelle mise à jour disponible sur Pulaagu.',
    url: '/',
    tag: 'pulaar-general',
  };

  if (event.data) {
    try {
      var parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.title === 'string' && parsed.title.trim()) {
          payload.title = parsed.title.trim().slice(0, 120);
        }
        if (typeof parsed.body === 'string' && parsed.body.trim()) {
          payload.body = parsed.body.trim().slice(0, 260);
        }
        if (typeof parsed.url === 'string' && parsed.url.startsWith('/')) {
          payload.url = parsed.url;
        }
        if (typeof parsed.tag === 'string' && parsed.tag.trim()) {
          payload.tag = parsed.tag.trim().slice(0, 64);
        }
      }
    } catch (_err) {
      var text = event.data.text();
      if (text) {
        payload.body = text.slice(0, 260);
      }
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: payload.tag,
      renotify: true,
      data: { url: payload.url },
    })
  );
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  var rawUrl =
    event.notification &&
    event.notification.data &&
    typeof event.notification.data.url === 'string'
      ? event.notification.data.url
      : '/';

  // Only allow safe same-origin relative navigation paths
  var safePath = rawUrl.startsWith('/') && !rawUrl.startsWith('//') ? rawUrl : '/';
  var targetUrl = new URL(safePath, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      for (var i = 0; i < clientList.length; i++) {
        var client = clientList[i];
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if ('navigate' in client && safePath !== '/') {
            return client.navigate(targetUrl).then(function (navigated) {
              return navigated ? navigated.focus() : client.focus();
            });
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
