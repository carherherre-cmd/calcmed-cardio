/**
 * Caché de CalcMed para uso sin conexión.
 *
 * Al publicar cualquier cambio (HTML, CSS, JS, iconos o manifest):
 * 1. Agregue o quite rutas en PRECACHE si cambió el conjunto de archivos.
 * 2. Aumente CACHE_VERSION. Eso cambia este archivo, el navegador instala
 *    una caché nueva y borra la anterior.
 */
const CACHE_VERSION = "2";
const CACHE = `calcmed-v${CACHE_VERSION}`;

const PRECACHE = [
  "./index.html",
  "./manifest.webmanifest",
  "./css/app.css",
  "./js/aviso.js",
  "./js/gesto-calcular.js",
  "./js/inicio.js",
  "./js/plantilla.js",
  "./js/registrar-sw.js",
  "./js/registro.js",
  "./lib/redondeo.js",
  "./lib/validar.js",
  "./lib/formulas/bsa.js",
  "./calculadoras/bsa/index.html",
  "./calculadoras/bsa/main.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(
          claves.filter((clave) => clave !== CACHE).map((clave) => caches.delete(clave)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const peticion = event.request;
  if (peticion.method !== "GET") return;

  const url = new URL(peticion.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/sw.js")) return;

  event.respondWith(responder(peticion));
});

async function responder(peticion) {
  const cache = await caches.open(CACHE);
  const directa = await cache.match(peticion, { ignoreSearch: true });
  if (directa) return conTipo(peticion, directa);

  const url = new URL(peticion.url);
  const sinExtension = !/\.[a-z0-9]+$/i.test(url.pathname);
  const pareceDirectorio =
    url.pathname.endsWith("/") || (peticion.mode === "navigate" && sinExtension);

  if (pareceDirectorio) {
    const conBarra = url.pathname.endsWith("/")
      ? url
      : new URL(`${url.pathname}/`, url);
    const indice = await cache.match(new URL("index.html", conBarra), { ignoreSearch: true });
    if (indice) return indice;
  }

  try {
    return await fetch(peticion);
  } catch (error) {
    if (peticion.mode === "navigate") {
      const inicio = await cache.match(new URL("./index.html", self.location), {
        ignoreSearch: true,
      });
      if (inicio) return inicio;
    }
    throw error;
  }
}

async function conTipo(peticion, respuesta) {
  const url = new URL(peticion.url);
  if (!url.pathname.endsWith(".webmanifest")) return respuesta;

  const cuerpo = await respuesta.blob();
  const encabezados = new Headers(respuesta.headers);
  encabezados.set("Content-Type", "application/manifest+json");
  return new Response(cuerpo, {
    status: respuesta.status,
    statusText: respuesta.statusText,
    headers: encabezados,
  });
}
