const CACHE_NAME = 'xiaomi-visual-app-v269';
const urlsToCache = [
    './img/posm/toptable_alcampo_crf_note15.png',
    './img/posm/lightbox_alcampo_crf_note15.png',
    './img/posm/cabecera_crf_premium_note15.png',
  './index.html',
  './i18n_v1.js?v=269',
  './main_v130.js?v=269',
  './style_v128.css?v=269',
  './devices.json',
  './manifest.json',
  './logo.png?v=269',
  './logo.png',
  './favicon.ico?v=269',
  './img/posm/destacador_x18_pro_series.jpg',
  './img/posm/toptable_xiaomi_18_pro.png',
  './img/posm/toptable_redmi_note_17.png',
  './img/posm/lightbox_wall_xiaomi_18_pro.png',
  './img/posm/lightbox_column_xiaomi_18_pro.png',
  './img/posm/lightbox_column_redmi_note_17.png',
  './img/posm/lightbox_column_xiaomi_17t.png',
  './img/posm/cabecera_eci_display.png',
  './img/posm/cabecera_eci_backdrop.png',
  './img/posm/cabecera_eci_fondo.png',
  './img/posm/cabecera_eci_footer.png',
  './img/devices/xiaomi_18_pro_max_front.webp',
  './img/devices/xiaomi_18_pro_max_back.webp',
  './img/devices/xiaomi_18_pro_front.webp',
  './img/devices/xiaomi_18_pro_back.webp',
  './img/devices/xiaomi_17t_pro_front.webp',
  './img/devices/xiaomi_17t_pro_back.webp',
  './img/devices/xiaomi_17t_front.webp',
  './img/devices/xiaomi_17t_back.webp',
  './img/devices/xiaomi_17_front.webp',
  './img/devices/xiaomi_17_back.webp',
  './img/devices/rn17_promax_front.webp',
  './img/devices/rn17_promax_back.webp',
  './img/devices/rn17_pro_front.webp',
  './img/devices/rn17_pro_back.webp',
  './img/devices/rn17_5g_front.webp',
  './img/devices/rn17_5g_back.webp',
  './img/devices/redmi_17_5g_front.webp',
  './img/devices/redmi_17_5g_back.webp',
  './img/devices/redmi_17_4g_front.webp',
  './img/devices/redmi_17_4g_back.webp',
  './img/devices/redmi_15c_front.webp',
  './img/devices/redmi_15c_back.webp',
  './img/devices/pad8_pro_front.webp',
  './img/devices/pad8_pro_back.webp',
  './img/devices/pad8_front.webp',
  './img/devices/pad8_back.webp',
  './img/devices/redmi_pad2_pro_front.webp',
  './img/devices/redmi_pad2_pro_back.webp',
  './img/devices/redmi_pad2_front.webp',
  './img/devices/redmi_pad2_back.webp',
  './img/devices/redmi_pad2_front_vertical.webp',
  './img/devices/redmi_pad2_back_vertical.webp',
  './img/devices/pad8_front_vertical.webp',
  './img/devices/pad8_back_vertical.webp',
  './img/devices/pad8_pro_front_vertical.webp',
  './img/devices/pad8_pro_back_vertical.webp',
  './img/devices/redmi_pad2_pro_front_vertical.webp',
  './img/devices/redmi_pad2_pro_back_vertical.webp',
  './img/devices/redmi_pad2_97_front_vertical.webp',
  './img/devices/redmi_pad2_97_back_vertical.webp',
  './img/devices/redmi_pad2_97_front.webp',
  './img/devices/redmi_pad2_97_back.webp',
  './img/devices/watch_s5_46_front.webp',
  './img/devices/watch_s5_41_front.webp',
  './img/devices/watch_6_front.webp',
  './img/devices/watch_6_active_front.webp',
  './img/devices/watch_6_lite_front.webp',
  './img/devices/band_11_front.webp',
  './img/devices/band_11_active_front.webp',
  './img/devices/band_10_front.webp',
  './img/devices/band_10_pro_front.webp',
  './img/devices/band_9_active_front.webp',
  './img/devices/watch_5_front.webp',
  './img/devices/watch_s4_front.webp',
  './img/devices/watch_5_lite_front.webp',
  './img/devices/xiaomi_buds_6_front.webp',
  './img/devices/buds_8_front.webp',
  './img/devices/buds_8_pro_front.webp',
  './img/devices/buds_clip_front.webp'
];

self.addEventListener('install', event => {
  // No llamar a skipWaiting() aquí para respetar la confirmación del usuario en el banner/modal de actualización
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .catch(err => console.warn('Cache install warning:', err))
  );
});

function offlineResponse(msg, contentType) {
  return new Response(msg || 'Offline', {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': contentType || 'text/plain; charset=utf-8' }
  });
}

self.addEventListener('fetch', event => {
  // En localhost o 127.0.0.1, ir siempre directamente a la red sin usar caché para no bloquear el desarrollo local
  const isLocal = self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';
  if (isLocal) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Excluir peticiones no-GET, llamadas al backend GAS/Google Drive y orígenes externos para nunca cachear APIs ni respuestas opacas
  const reqUrl = event.request.url || '';
  let reqOrigin = '';
  try { reqOrigin = new URL(reqUrl).origin; } catch (e) {}
  if (
    event.request.method !== 'GET' ||
    reqUrl.includes('script.google.com') ||
    reqUrl.includes('script.googleusercontent.com') ||
    reqUrl.includes('drive.google.com') ||
    reqUrl.includes('docs.google.com') ||
    (reqOrigin && reqOrigin !== self.location.origin)
  ) {
    return;
  }

  // Para páginas de navegación (HTML principal), intentar siempre red primero y cachear solo 200 same-origin
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then(cached => cached || offlineResponse('Sin conexión', 'text/html; charset=utf-8')))
    );
    return;
  }

  // Para scripts y estilos: Red primero (para asegurar versiones actualizadas al instante) y fallback a caché si offline
  if (event.request.destination === 'script' || event.request.destination === 'style' || reqUrl.includes('.js') || reqUrl.includes('.css')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: false }).then(cached => cached || offlineResponse('Offline')))
    );
    return;
  }

  // Para el resto de recursos locales: Caché primero, fallback a red con .catch() seguro
  event.respondWith(
    caches.match(event.request, { ignoreSearch: false })
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request)
          .then(netRes => {
            if (netRes && netRes.status === 200 && netRes.type === 'basic') {
              const clone = netRes.clone();
              caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone)).catch(() => {});
            }
            return netRes;
          })
          .catch(() =>
            caches.match(event.request, { ignoreSearch: false })
              .then(cached => cached || caches.match(event.request, { ignoreSearch: true }))
              .then(cachedAny => cachedAny || offlineResponse('Offline'))
          );
      })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    Promise.all([
      caches.keys().then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )),
      self.clients.claim()
    ])
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
