// SitarGuru offline service worker (hand-written; see README "Web release").
//
// - The page itself (index.html, version.json, manifest.json) is
//   network-first, with the cached copy used when offline or when the
//   network has not answered within a few seconds.
// - flutter_bootstrap.js, main.dart.js and the engine are pre-cached at
//   install and served from the cache, so the loader, the app and the engine
//   always come from the same release. A new release installs a new worker,
//   which gets the new set before it takes over. Sounds, fonts and the engine
//   that did not change are copied from the cache of the release before.
// - Flutter's own flutter_service_worker.js is not registered: the custom
//   web/flutter_bootstrap.js leaves out serviceWorkerSettings.
// - The bundled assets (audio, data, fonts) are cached at install too, and
//   anything else under this folder is cached the first time it is used.
//   After the first frame, index.html also hands over every file the visit
//   loads, including those fetched before this worker took over.
//
// tools/build_web.sh replaces the version placeholder below with the commit
// it built, so each release gets a cache of its own and old caches are removed.
'use strict';

const APP = 'sitarguru';
const VERSION = '95fab09';
const CACHE = `${APP}-${VERSION}`;

const SCOPE = new URL(self.registration.scope);
const local = (path) => new URL(path, SCOPE).href;

// Network-first: these change with every release.
const SHELL = ['./', 'index.html', 'version.json', 'manifest.json'].map(local);

// Must be cached for the app to start offline.
const CORE = ['./', 'flutter_bootstrap.js', 'flutter.js', 'main.dart.js'].map(local);

// Nice to have offline; a missing file does not block the install.
const EXTRA = [
  'manifest.json',
  'version.json',
  'favicon.png',
  'icons/Icon-192.png',
].map(local);

// Bundled assets (audio, data, fonts, shaders) and both builds of the engine,
// each with the start of its SHA-256. tools/build_web.sh fills in the list, so
// every sound is available offline after the first visit, not only the ones
// already played.
const FILES = {'assets/AssetManifest.bin': '4bbb4ff435c7f06d', 'assets/AssetManifest.bin.json': 'f7a22433d3481141', 'assets/FontManifest.json': 'c5bc89fffa25a610', 'assets/assets/audio/tanpura/A_ma.wav': '1f0ad0047b515b81', 'assets/assets/audio/tanpura/A_pa.wav': '88cc873c117d7065', 'assets/assets/audio/tanpura/As_ma.wav': '73f2b1a2c41f699e', 'assets/assets/audio/tanpura/As_pa.wav': 'dd6cd2bd73ac62b8', 'assets/assets/audio/tanpura/B_ma.wav': 'c34c514e21aa09e0', 'assets/assets/audio/tanpura/B_pa.wav': '7d49381c723f018f', 'assets/assets/audio/tanpura/C_ma.wav': 'b84c6fd329174a93', 'assets/assets/audio/tanpura/C_pa.wav': '869c1393f9fe7fe0', 'assets/assets/audio/tanpura/Cs_ma.wav': 'dfb6be0151442b28', 'assets/assets/audio/tanpura/Cs_pa.wav': '77b93fcb426d4e7f', 'assets/assets/audio/tanpura/D_ma.wav': 'a3e6c6f4e17458d3', 'assets/assets/audio/tanpura/D_pa.wav': '86b31c62c9a38066', 'assets/assets/audio/tanpura/Ds_ma.wav': '45b796094e69e287', 'assets/assets/audio/tanpura/Ds_pa.wav': '64a46fadeb3cf6d8', 'assets/assets/audio/tanpura/E_ma.wav': '6d8d625168a68da8', 'assets/assets/audio/tanpura/E_pa.wav': 'b7cf6b43ef974677', 'assets/assets/audio/tanpura/F_ma.wav': '76fe5cd16a91ce84', 'assets/assets/audio/tanpura/F_pa.wav': '0132760508f88066', 'assets/assets/audio/tanpura/Fs_ma.wav': '07f16e54ac8d3117', 'assets/assets/audio/tanpura/Fs_pa.wav': 'a9ba883b06c41402', 'assets/assets/audio/tanpura/G_ma.wav': 'ca100cdfa50744b9', 'assets/assets/audio/tanpura/G_pa.wav': '3f6a58668883d1a9', 'assets/assets/audio/tanpura/Gs_ma.wav': '1d9e203ab5c3af45', 'assets/assets/audio/tanpura/Gs_pa.wav': '8d33321d71d34b83', 'assets/assets/data/achievements.json': 'c3c0fe0b549d31fa', 'assets/assets/data/alankars.json': '39a64d931baf9cc5', 'assets/assets/data/lessons.json': '74474cd408f4d9bf', 'assets/assets/data/ragas.json': 'f55a6f4de39083a4', 'assets/assets/data/taals.json': '8b230332d7bd4dbd', 'assets/assets/fonts/Inter-Bold.ttf': '76121a34a606cc8a', 'assets/assets/fonts/Inter-Medium.ttf': '36a36ff7ac46dc2a', 'assets/assets/fonts/Inter-OFL.txt': '5dd548d31a85f756', 'assets/assets/fonts/Inter-Regular.ttf': '15b294b67f2f8bbc', 'assets/assets/fonts/Inter-SemiBold.ttf': '334bb2c51aeba5f5', 'assets/assets/fonts/JetBrainsMono-Bold.ttf': 'b43a7dfebfb8816f', 'assets/assets/fonts/JetBrainsMono-ExtraBold.ttf': '98ea78a2337e1ef2', 'assets/assets/fonts/JetBrainsMono-Medium.ttf': 'ba10286722bd7dc2', 'assets/assets/fonts/JetBrainsMono-OFL.txt': 'b2fe5e8987594e9f', 'assets/assets/fonts/JetBrainsMono-SemiBold.ttf': 'f833596d98e0e021', 'assets/assets/fonts/PlayfairDisplay-Bold.ttf': '529bffba18f383c1', 'assets/assets/fonts/PlayfairDisplay-Regular.ttf': '775cd3f92411b97c', 'assets/assets/fonts/PlayfairDisplay-SemiBold.ttf': '9d28ec9ef0160652', 'assets/assets/fonts/README.md': '08c3b8b281abf3c4', 'assets/assets/fonts/TiroDevanagariHindi-Regular.ttf': '79f9b78b96c3d89b', 'assets/assets/images/.gitkeep': 'e3b0c44298fc1c14', 'assets/fonts/MaterialIcons-Regular.otf': '9cdc7df3e2c7dcc8', 'assets/fonts/fallback/Roboto-Regular.ttf': '79e851404657dac2', 'assets/packages/cupertino_icons/assets/CupertinoIcons.ttf': '3d90c370aa4cf00d', 'assets/packages/material_ui/shaders/ink_sparkle.frag': '2dca5ab93d4ec29e', 'assets/packages/record_web/assets/js/record.fixwebmduration.js': 'c345ad5d2fffb357', 'assets/packages/record_web/assets/js/record.worklet.js': 'ba7e0f4c841480ee', 'assets/packages/surlaya_audio/assets/audio/harmonium/45.wav': '7fb51ffd0816d58e', 'assets/packages/surlaya_audio/assets/audio/harmonium/46.wav': 'e3a09ba0b737eca3', 'assets/packages/surlaya_audio/assets/audio/harmonium/47.wav': '04bc86c992a2c288', 'assets/packages/surlaya_audio/assets/audio/harmonium/48.wav': '94fe29755673c7c2', 'assets/packages/surlaya_audio/assets/audio/harmonium/49.wav': '3ab7c2072b632aab', 'assets/packages/surlaya_audio/assets/audio/harmonium/50.wav': '8c983b74152cd70a', 'assets/packages/surlaya_audio/assets/audio/harmonium/51.wav': '540a1316cf9e1e2d', 'assets/packages/surlaya_audio/assets/audio/harmonium/52.wav': '095f82d1bd1d494d', 'assets/packages/surlaya_audio/assets/audio/harmonium/53.wav': '1b49c49fd9f1c500', 'assets/packages/surlaya_audio/assets/audio/harmonium/54.wav': 'b656475796ab23aa', 'assets/packages/surlaya_audio/assets/audio/harmonium/55.wav': '5118c75635c9f996', 'assets/packages/surlaya_audio/assets/audio/harmonium/56.wav': 'b9c08fd3cb40e8fc', 'assets/packages/surlaya_audio/assets/audio/harmonium/57.wav': '1d5c846c1dd747d3', 'assets/packages/surlaya_audio/assets/audio/harmonium/58.wav': '88cc7f8879d5b15b', 'assets/packages/surlaya_audio/assets/audio/harmonium/59.wav': '68fca62501afde31', 'assets/packages/surlaya_audio/assets/audio/harmonium/60.wav': 'c49410e7b3b42bc1', 'assets/packages/surlaya_audio/assets/audio/harmonium/61.wav': '055827e162f6d7af', 'assets/packages/surlaya_audio/assets/audio/harmonium/62.wav': 'b640a17911c52daa', 'assets/packages/surlaya_audio/assets/audio/harmonium/63.wav': 'd98c9359422ead22', 'assets/packages/surlaya_audio/assets/audio/harmonium/64.wav': '521fa8f925722d59', 'assets/packages/surlaya_audio/assets/audio/harmonium/65.wav': '7182322ca00e3bf0', 'assets/packages/surlaya_audio/assets/audio/harmonium/66.wav': '05237cf9fa3c6d27', 'assets/packages/surlaya_audio/assets/audio/harmonium/67.wav': '2537aaf499dcda2f', 'assets/packages/surlaya_audio/assets/audio/harmonium/68.wav': 'd7dd008ac51b0456', 'assets/packages/surlaya_audio/assets/audio/harmonium/69.wav': '5f9cdcb13aa5eb86', 'assets/packages/surlaya_audio/assets/audio/harmonium/70.wav': 'fc50b2cc513c42bb', 'assets/packages/surlaya_audio/assets/audio/harmonium/71.wav': '7d6ca5b063a40449', 'assets/packages/surlaya_audio/assets/audio/harmonium/72.wav': '3a278a7f863d643a', 'assets/packages/surlaya_audio/assets/audio/harmonium/73.wav': '9935acc9c29a9438', 'assets/packages/surlaya_audio/assets/audio/harmonium/74.wav': '4621e4172ba605db', 'assets/packages/surlaya_audio/assets/audio/harmonium/75.wav': '787e991296e558bc', 'assets/packages/surlaya_audio/assets/audio/harmonium/76.wav': '336a408dc731c0e1', 'assets/packages/surlaya_audio/assets/audio/harmonium/77.wav': '6992505bed1792cf', 'assets/packages/surlaya_audio/assets/audio/harmonium/78.wav': '6499575fa6b2e595', 'assets/packages/surlaya_audio/assets/audio/harmonium/79.wav': '647b68ebf3e20a35', 'assets/packages/surlaya_audio/assets/audio/harmonium/80.wav': '5ba872f4f8ae98d9', 'assets/packages/surlaya_audio/assets/audio/harmonium/81.wav': '1265642db5712adb', 'assets/packages/surlaya_audio/assets/audio/metronome/accent.wav': 'aa30b13bd857e5ad', 'assets/packages/surlaya_audio/assets/audio/metronome/normal.wav': '54886e5b5254fbe3', 'assets/packages/surlaya_audio/assets/audio/tabla/dha.wav': 'c135a499a294f064', 'assets/packages/surlaya_audio/assets/audio/tabla/dhage.wav': '9ddaaa4e6f452b74', 'assets/packages/surlaya_audio/assets/audio/tabla/dhin.wav': '4f443b074c873446', 'assets/packages/surlaya_audio/assets/audio/tabla/dhit.wav': '13cedb7562c6a841', 'assets/packages/surlaya_audio/assets/audio/tabla/ge.wav': '6a786405355adbe9', 'assets/packages/surlaya_audio/assets/audio/tabla/ka.wav': 'af8f724cfe78c0df', 'assets/packages/surlaya_audio/assets/audio/tabla/kat.wav': 'af8f724cfe78c0df', 'assets/packages/surlaya_audio/assets/audio/tabla/kita.wav': '5db8cdd4bf93af0d', 'assets/packages/surlaya_audio/assets/audio/tabla/na.wav': '8622ffb9ea088042', 'assets/packages/surlaya_audio/assets/audio/tabla/re.wav': 'd37946e55d45ac3d', 'assets/packages/surlaya_audio/assets/audio/tabla/ta.wav': '04051f464241f76f', 'assets/packages/surlaya_audio/assets/audio/tabla/ti.wav': '0736f5e41192b2d4', 'assets/packages/surlaya_audio/assets/audio/tabla/tin.wav': '450ee82ce79c7ec7', 'assets/packages/surlaya_audio/assets/audio/tabla/tirakita.wav': 'd764ebf2802a66ba', 'assets/packages/surlaya_audio/assets/audio/tabla/tita.wav': '5db8cdd4bf93af0d', 'assets/packages/surlaya_audio/assets/audio/tabla/tu.wav': '04051f464241f76f', 'assets/shaders/ink_sparkle.frag': '2dca5ab93d4ec29e', 'assets/shaders/stretch_effect.frag': 'ab412f07a5b9b50b', 'canvaskit/canvaskit.js': 'bb559f6080c7d312', 'canvaskit/canvaskit.wasm': '2898c0795cf4a694', 'canvaskit/chromium/canvaskit.js': '6018b12bd8ed37e6', 'canvaskit/chromium/canvaskit.wasm': 'ba4024133403777f', };

// Flutter runs its smaller "chromium" engine in Chrome, Edge and other
// browsers built on Chromium, and the full one elsewhere. This is the test of
// its loader, without the ImageDecoder part, which a worker cannot see. After
// a wrong guess on the first visit index.html hands the right engine over, and
// the next releases find it in the cache of the release before.
const ENGINE = Intl.v8BreakIterator && Intl.Segmenter ? 'canvaskit/chromium/' : 'canvaskit/canvaskit.';
const wanted = async (path) =>
  !path.startsWith('canvaskit/') || path.startsWith(ENGINE) || Boolean(await caches.match(local(path)));

const fresh = (url) => new Request(url, { cache: 'reload' });

async function hashOf(response) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', await response.arrayBuffer()));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

// Copies a file from the release before when its content is still right, and
// downloads it otherwise.
async function store(cache, path, hash) {
  const url = local(path);
  const old = await caches.match(url);
  if (old && (await hashOf(old.clone())).startsWith(hash)) return cache.put(url, old);
  return cache.add(fresh(url));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(CORE.map(fresh));
      await Promise.all(
        [
          ...EXTRA.map((url) => cache.add(fresh(url))),
          ...Object.entries(FILES).map(async ([path, hash]) => {
            if (await wanted(path)) await store(cache, path, hash);
          }),
        ].map((stored) => stored.catch(() => {})),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(`${APP}-`) && name !== CACHE)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

// index.html sends the files the first visit loaded before this worker ran.
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'cache-urls' || !Array.isArray(data.urls)) return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      for (const url of data.urls) {
        if (typeof url !== 'string' || !inScope(url) || url.endsWith('.symbols')) continue;
        if (await cache.match(url, { ignoreSearch: false })) continue;
        await cache.add(url).catch(() => {});
      }
    })(),
  );
});

function inScope(url) {
  return url.startsWith(SCOPE.href) && !url.includes('/sw.js');
}

function withoutHash(url) {
  const u = new URL(url);
  u.hash = '';
  return u.href;
}

// How long a page waits for the network when a cached copy is there.
const NETWORK_LIMIT_MS = 4000;

async function networkFirst(event) {
  const request = event.request;
  const cache = await caches.open(CACHE);
  const network = (async () => {
    const response = await fetch(request);
    if (response.ok && response.type === 'basic') {
      await cache.put(request, response.clone());
    }
    return response;
  })();
  // Lets a slow answer finish, and be stored, after the cached one was used.
  event.waitUntil(network.catch(() => {}));

  let timer;
  const limit = new Promise((resolve) => {
    timer = setTimeout(resolve, NETWORK_LIMIT_MS);
  });
  try {
    const response = await Promise.race([network, limit]);
    if (response) return response;
    // Too slow. Without a cached copy, keep waiting for the network.
    return (await cachedPage(cache, request)) || (await network);
  } catch (error) {
    const cached = await cachedPage(cache, request);
    if (cached) return cached;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function cachedPage(cache, request) {
  return (
    (await cache.match(request, { ignoreSearch: true })) ||
    (request.mode === 'navigate' && isAppPage(request.url)
      ? await cache.match(local('./'))
      : undefined)
  );
}

function isAppPage(url) {
  const u = new URL(url);
  return u.origin === SCOPE.origin && (u.pathname === SCOPE.pathname || u.pathname === `${SCOPE.pathname}index.html`);
}

// Media elements (the tanpura <audio>) ask for byte ranges and do not play a
// full 200 answer from the worker, so a cached file is cut to the range.
async function rangeFrom(request, cached) {
  const body = await cached.arrayBuffer();
  const total = body.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get('range') || '').trim());
  let start = 0;
  let end = total - 1;
  if (match && match[1] !== '') {
    start = Number(match[1]);
    if (match[2] !== '') end = Math.min(Number(match[2]), total - 1);
  } else if (match && match[2] !== '') {
    start = Math.max(0, total - Number(match[2]));
  }
  if (!match || start >= total || start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
  }
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': cached.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request.url);
  if (cached && request.headers.has('range')) return rangeFrom(request, cached);
  if (cached) return cached;
  if (request.headers.has('range')) {
    // Media elements ask for byte ranges. Pass the request on, and keep a
    // full copy for next time (a 206 response cannot be cached).
    const response = await fetch(request);
    cache.add(request.url).catch(() => {});
    return response;
  }
  const response = await fetch(request);
  if (response.ok && response.type === 'basic' && response.status === 200) {
    await cache.put(request.url, response.clone());
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = withoutHash(request.url);
  if (!inScope(url)) return;
  const path = url.split('?')[0];
  if (request.mode === 'navigate' || SHELL.includes(path)) {
    event.respondWith(networkFirst(event));
  } else {
    event.respondWith(cacheFirst(request));
  }
});
