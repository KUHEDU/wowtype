/* WOW 부서 활동 — 알림 전용 서비스 워커(12-10 v3.14)
   알림을 띄우고, 누르면 열린 창으로 가거나 새로 연다. 화면 저장(캐시)·요청 가로채기는 하지 않는다. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  const title = typeof d.t === 'string' && d.t ? d.t : 'WOW 부서 활동';
  e.waitUntil(self.registration.showNotification(title, {
    body: typeof d.b === 'string' ? d.b : '',
    icon: 'icon-192.png',
    badge: 'badge-96.png',
    tag: 'wow-' + (typeof d.g === 'string' && /^[a-z]{1,12}$/.test(d.g) ? d.g : 'note'),
    lang: 'ko',
    data: { u: typeof d.u === 'string' ? d.u : './' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const scope = self.registration.scope;
  let url = scope;
  try { const u = new URL((e.notification.data && e.notification.data.u) || './', scope); if (u.href.indexOf(scope) === 0) url = u.href; } catch (x) {}
  const go = new URL(url).searchParams.get('go') || '';
  const real = w => { try { const u = new URL(w.url); return u.href.indexOf(scope) === 0 && !/\/demo\//.test(u.pathname) && !/[?&]demo(=|&|$)/.test(u.search); } catch (x) { return false; } };
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const w = list.filter(real).sort((a, b) => (b.focused ? 1 : 0) - (a.focused ? 1 : 0))[0];
    if (!w) return self.clients.openWindow(url);
    w.postMessage({ wowgo: go });   // 이동 신호 먼저(앞으로 가져오기가 안 돼도 화면은 그 자리로)
    return w.focus().catch(() => {});
  }));
});
