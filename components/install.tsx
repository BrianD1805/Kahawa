"use client";
import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{outcome:"accepted"|"dismissed"}>;
}
export function InstallApp() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const display = window.matchMedia("(display-mode: standalone)");
    const check = () => setInstalled(display.matches || Boolean((navigator as Navigator & {standalone?:boolean}).standalone));
    check(); display.addEventListener("change", check);
    const handle = (e: Event) => { e.preventDefault(); setEvent(e as InstallEvent); };
    const done = () => { setInstalled(true); setEvent(null); setShow(false); };
    window.addEventListener("beforeinstallprompt", handle);
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", handle); window.removeEventListener("appinstalled", done); display.removeEventListener("change", check); };
  }, []);
  async function install() {
    if (!event) { setShow(!show); return; }
    await event.prompt();
    const result = await event.userChoice; setEvent(null);
    if (result.outcome === "accepted") setInstalled(true);
  }
  if (installed) return <span className="installed-label"><Smartphone size={16}/> App installed</span>;
  return <div className="install-area">
    <button className="install-button" type="button" onClick={install}><Download size={17}/> Install Kahawa</button>
    {show && <div className="install-tip" role="status">
      <button aria-label="Close install instructions" type="button" onClick={() => setShow(false)}><X size={17}/></button>
      <strong>Install Kahawa on your device</strong>
      <p>On iPhone or iPad, open this site in Safari, tap Share, then Add to Home Screen. On other devices, use your browser's Install app or Add to Home Screen option, if available.</p>
    </div>}
  </div>;
}
export function RegisterWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {
        // Browsing remains available if service workers are disabled.
      });
    }
  }, []);
  return null;
}
