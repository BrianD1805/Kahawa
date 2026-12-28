/* Capture the browser's one-use install event before React hydration. */
(() => {
  if (window.__kahawaInstallCapture) return;
  window.__kahawaInstallCapture = true;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    window.__kahawaInstallPrompt = event;
    window.dispatchEvent(new Event("kahawa:install-ready"));
  });
  window.addEventListener("appinstalled", () => {
    window.__kahawaInstallPrompt = null;
    window.__kahawaInstalled = true;
    window.dispatchEvent(new Event("kahawa:install-ready"));
  });
})();
