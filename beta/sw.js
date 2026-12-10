// 寶哥畫空間 平板版 — 離線快取（版本 1.21.1-beta-202612101330）
// 第一次開啟時把整個 App 存到平板上，之後沒有網路也能用；有新版本時自動下載，回案場列表時套用。
const CACHE = 'glbg-beta-1.21.1-beta-202612101330';
const FILES = [
  "./",
  "./app.css",
  "./app.js",
  "./chunks/bedroom-CGHKPKNI.js",
  "./chunks/chunk-3QAJGOCR.js",
  "./chunks/chunk-3XRKTXMT.js",
  "./chunks/chunk-7Z6ETPUS.js",
  "./chunks/chunk-A3DYBFDV.js",
  "./chunks/chunk-FCPHGU7T.js",
  "./chunks/chunk-H5ORZQY3.js",
  "./chunks/chunk-HWUTIRQE.js",
  "./chunks/chunk-NGT7ZEJQ.js",
  "./chunks/chunk-P7OLMDFP.js",
  "./chunks/chunk-PP5NXC5D.js",
  "./chunks/chunk-UTY7AQCZ.js",
  "./chunks/chunk-VVQE2S3S.js",
  "./chunks/drawing-R4TI7X5Q.js",
  "./chunks/dxf-MNBQ47UE.js",
  "./chunks/export-DASY7SP2.js",
  "./chunks/kitchen-G4GPIT5E.js",
  "./chunks/living-OKOYRIUS.js",
  "./chunks/pdf-OC6QNGSP.js",
  "./chunks/photowall-R57WSBYU.js",
  "./chunks/qstair-JC3M3SRO.js",
  "./chunks/render-2HHZHN74.js",
  "./chunks/report-6PBXFII7.js",
  "./chunks/reportview-2RXLLZXT.js",
  "./chunks/shoot-B63CLCJ6.js",
  "./chunks/stylelib-CY6CTRU5.js",
  "./chunks/xlsx-7QA7UQLJ.js",
  "./dxf_template.dxf",
  "./icons/favicon-32.png",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512-maskable.png",
  "./icons/icon-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./sounds/click.wav",
  "./sounds/click_bell.wav",
  "./sounds/click_pop.wav",
  "./sounds/click_tick.wav",
  "./sounds/click_wood.wav"
];
// PDF 用的中文字型（3.8 MB）：放在固定名稱的快取，改版不用重新下載
const FONT_CACHE = 'glbg-fonts-v1';
const FONTS = [
  "./fonts/tc-bold.ttf.gz",
  "./fonts/tc-regular.ttf.gz"
];

self.addEventListener('install', (e) => {
  e.waitUntil(Promise.all([
    caches.open(CACHE).then((c) => c.addAll(FILES)),
    caches.open(FONT_CACHE).then(async (c) => {
      for (const f of FONTS) {
        if (!(await c.match(f))) await c.add(f);
      }
    }),
  ]).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('glbg-beta-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html'))),
  );
});
