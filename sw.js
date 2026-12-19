const CACHE_NAME = "chemistry-1-app-v1";
const APP_SHELL = new URL("./", self.location.href).href;

self.addEventListener("install", event => {
 event.waitUntil((async () => {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll([APP_SHELL,new URL("./manifest.webmanifest",self.location.href).href,new URL("./icon.svg",self.location.href).href,new URL("./icon-192.svg",self.location.href).href,new URL("./icon-512.svg",self.location.href).href]);
  await self.skipWaiting();
 })());
});

self.addEventListener("activate", event => {
 event.waitUntil((async () => {
  const cacheNames = await caches.keys();
  await Promise.all(cacheNames
   .filter(name => name.startsWith("chemistry-1-offline-") && name !== CACHE_NAME)
   .map(name => caches.delete(name)));
  await self.clients.claim();
 })());
});

self.addEventListener("fetch", event => {
 const request = event.request;
 if (request.method !== "GET" || request.mode !== "navigate") return;

 event.respondWith((async () => {
  let response;
  try {
   response = await fetch(request);
  } catch (networkError) {
   const cached = await caches.match(APP_SHELL);
   if (cached) return cached;
   throw networkError;
  }

  if (response.ok) {
   try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(APP_SHELL, response.clone());
   } catch (cacheError) {
    console.error("تعذر تحديث نسخة وضع عدم الاتصال:", cacheError);
   }
  }
  return response;
 })());
});
