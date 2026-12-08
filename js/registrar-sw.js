if ("serviceWorker" in navigator) {
  const urlSw = new URL("../sw.js", import.meta.url);
  navigator.serviceWorker.register(urlSw, { updateViaCache: "none" }).catch(() => {
    // Sin service worker la aplicación sigue funcionando en línea.
  });
}
