"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, CheckCircle2, Download, Monitor, RefreshCw, Smartphone, WifiOff } from "lucide-react";

interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
  userChoice: Promise<{outcome:"accepted"|"dismissed"}>;
}
declare global {
  interface Window {
    __kahawaInstallCapture?: boolean;
    __kahawaInstallPrompt?: InstallEvent | null;
    __kahawaInstalled?: boolean;
  }
}
type Platform = "ios" | "android" | "desktop";
type PwaState = {
  installed: boolean;
  standalone: boolean;
  canInstall: boolean;
  online: boolean;
  pending: boolean;
  feedback: string;
  platform: Platform;
  install: () => Promise<void>;
};
const PwaContext = createContext<PwaState>({
  installed:false, standalone:false, canInstall:false, online:true, pending:false,
  feedback:"", platform:"desktop", install:async()=>{},
});
const PUBLIC_PAGES = new Set(["/","/coffee-shops","/blog","/about","/install"]);

function devicePlatform(): Platform {
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (/Mac/i.test(navigator.platform) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/i.test(navigator.userAgent)) return "android";
  return "desktop";
}

export function PwaProvider({children}:{children:ReactNode}) {
  const [installed,setInstalled] = useState(false);
  const [standalone,setStandalone] = useState(false);
  const [canInstall,setCanInstall] = useState(false);
  const [online,setOnline] = useState(true);
  const [pending,setPending] = useState(false);
  const [feedback,setFeedback] = useState("");
  const [platform,setPlatform] = useState<Platform>("desktop");
  const [waiting,setWaiting] = useState<ServiceWorker|null>(null);
  const [updating,setUpdating] = useState(false);
  const promptBusy = useRef(false);
  const reachable = useRef(true);
  const reloadRequested = useRef(false);
  const updateTimer = useRef<ReturnType<typeof setTimeout>|null>(null);

  useEffect(() => {
    const display = window.matchMedia("(display-mode: standalone)");
    const syncInstall = () => {
      const isStandalone = display.matches || Boolean((navigator as Navigator & {standalone?:boolean}).standalone);
      setStandalone(isStandalone);
      setInstalled(isStandalone || Boolean(window.__kahawaInstalled));
      setCanInstall(Boolean(window.__kahawaInstallPrompt) && !isStandalone && !window.__kahawaInstalled);
    };
    const capture = (event:Event) => {
      event.preventDefault();
      window.__kahawaInstallPrompt = event as InstallEvent;
      syncInstall();
    };
    const done = () => {
      window.__kahawaInstalled = true;
      window.__kahawaInstallPrompt = null;
      setFeedback("");
      syncInstall();
    };
    let probe:AbortController|null = null;
    let disposed = false;
    const setReachable = (value:boolean) => {
      reachable.current = value;
      setOnline(value);
    };
    const syncOnline = () => {
      probe?.abort();
      if (!navigator.onLine) { setReachable(false); return; }
      const controller = new AbortController();
      probe = controller;
      const timer = setTimeout(()=>controller.abort(),4000);
      // A connected device can still be unable to reach Kahawa. This
      // anonymous, network-only check never touches the database or a session.
      fetch("/pwa-status.txt?check=1",{cache:"no-store",credentials:"omit",signal:controller.signal})
        .then(response=>response.ok && response.text().then(body=>body.trim()==="kahawa-online"))
        .then(ok=>{if (!disposed && probe===controller) setReachable(Boolean(ok));})
        .catch(()=>{if (!disposed && probe===controller) setReachable(false);})
        .finally(()=>clearTimeout(timer));
    };
    const visible = () => { if (document.visibilityState==="visible") syncOnline(); };
    setPlatform(devicePlatform());
    syncOnline();
    syncInstall();
    window.addEventListener("kahawa:install-ready",syncInstall);
    // Fallback when the early capture script is unavailable.
    window.addEventListener("beforeinstallprompt",capture);
    window.addEventListener("appinstalled",done);
    display.addEventListener("change",syncInstall);
    window.addEventListener("online",syncOnline);
    window.addEventListener("offline",syncOnline);
    document.addEventListener("visibilitychange",visible);

    // Next's client navigation needs an RSC response. Offline public links
    // instead make a normal navigation so the service worker can use cached HTML.
    const offlineLink = (event:MouseEvent) => {
      if ((navigator.onLine && reachable.current) || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") as HTMLAnchorElement|null : null;
      if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
      const target = new URL(anchor.href,window.location.href);
      if (target.origin !== window.location.origin || target.search || target.hash || !PUBLIC_PAGES.has(target.pathname)) return;
      event.preventDefault();
      event.stopPropagation();
      window.location.assign(target.href);
    };
    document.addEventListener("click",offlineLink,true);
    return () => {
      window.removeEventListener("kahawa:install-ready",syncInstall);
      window.removeEventListener("beforeinstallprompt",capture);
      window.removeEventListener("appinstalled",done);
      display.removeEventListener("change",syncInstall);
      window.removeEventListener("online",syncOnline);
      window.removeEventListener("offline",syncOnline);
      document.removeEventListener("visibilitychange",visible);
      disposed = true;
      probe?.abort();
      document.removeEventListener("click",offlineLink,true);
    };
  },[]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let disposed = false;
    let registration:ServiceWorkerRegistration|undefined;
    let observedWorker:ServiceWorker|null = null;
    const stateChanged = () => {
      if (!disposed && registration?.waiting && navigator.serviceWorker.controller) setWaiting(registration.waiting);
    };
    const observe = () => {
      observedWorker?.removeEventListener("statechange",stateChanged);
      observedWorker = registration?.installing ?? null;
      observedWorker?.addEventListener("statechange",stateChanged);
      stateChanged();
    };
    const controllerChanged = () => {
      setWaiting(null);
      if (reloadRequested.current) window.location.reload();
    };
    const checkForUpdate = () => {
      if (document.visibilityState === "visible" && navigator.onLine) registration?.update().catch(()=>{});
    };
    navigator.serviceWorker.addEventListener("controllerchange",controllerChanged);
    document.addEventListener("visibilitychange",checkForUpdate);
    navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"}).then(reg => {
      if (disposed) return;
      registration = reg;
      reg.addEventListener("updatefound",observe);
      observe();
      reg.update().catch(()=>{});
    }).catch(()=>{});
    return () => {
      disposed = true;
      registration?.removeEventListener("updatefound",observe);
      observedWorker?.removeEventListener("statechange",stateChanged);
      navigator.serviceWorker.removeEventListener("controllerchange",controllerChanged);
      document.removeEventListener("visibilitychange",checkForUpdate);
      if (updateTimer.current) clearTimeout(updateTimer.current);
    };
  },[]);

  async function install() {
    const event = window.__kahawaInstallPrompt;
    if (!event || promptBusy.current) return;
    promptBusy.current = true;
    setPending(true);
    setFeedback("");
    window.__kahawaInstallPrompt = null;
    setCanInstall(false);
    try {
      await event.prompt();
      const result = await event.userChoice;
      if (!window.__kahawaInstalled) setFeedback(result.outcome === "accepted"
        ? "Installation accepted. Look for Kahawa on your device."
        : "No problem. You can install Kahawa later using the steps below.");
    } catch {
      setFeedback("The browser could not open its installation prompt. Use the steps below instead.");
    } finally {
      promptBusy.current = false;
      setPending(false);
    }
  }
  function applyUpdate() {
    if (!waiting || updating) return;
    reloadRequested.current = true;
    setUpdating(true);
    waiting.postMessage({type:"SKIP_WAITING"});
    updateTimer.current = setTimeout(() => {
      reloadRequested.current = false;
      setUpdating(false);
    },15000);
  }
  return <PwaContext.Provider value={{installed,standalone,canInstall,online,pending,feedback,platform,install}}>
    {!online && <div className="pwa-notice" role="status"><WifiOff size={17}/><span>You're offline or Kahawa is unreachable. Saved public pages may be available; account actions require a connection.</span></div>}
    {waiting && <div className="pwa-notice pwa-update" role="status">
      <span>A new Kahawa version is ready. Finish any forms before updating.</span>
      <button type="button" disabled={updating || !online} onClick={applyUpdate}><RefreshCw size={16}/>{updating ? "Updating…" : "Update & reload"}</button>
    </div>}
    {children}
  </PwaContext.Provider>;
}

export function InstallApp({variant="footer"}:{variant?:"footer"|"home"}) {
  const {installed,standalone} = useContext(PwaContext);
  if (installed) return variant === "footer" ? <span className="installed-label"><CheckCircle2 size={17}/>{standalone ? "Kahawa app" : "App installed"}</span> : null;
  return <Link href="/install" className={variant === "footer" ? "install-button" : "text-link hero-install"}><Download size={17}/> Install Kahawa</Link>;
}

const guides:Record<Platform,{label:string;steps:string[];note?:string}> = {
  ios:{label:"iPhone & iPad",steps:[
    "Open Kahawa in Safari.",
    "Tap Share (in the page menu if needed), then Add to Home Screen.",
    "Turn on Open as Web App if shown, then tap Add."
  ],note:"If Add to Home Screen is missing, scroll through Share actions and choose Edit Actions to add it."},
  android:{label:"Android",steps:[
    "Open Kahawa in Chrome or another browser that supports installing web apps.",
    "Open the browser menu and choose Install app or Add to Home screen.",
    "Confirm installation, then open Kahawa from your home screen."
  ]},
  desktop:{label:"Desktop & laptop",steps:[
    "Open Kahawa in Chrome, Edge or Brave.",
    "Look for the install icon in the address bar, or use the browser menu's install option.",
    "Confirm installation. Kahawa will open in its own app window."
  ],note:"On supported versions of Safari for Mac, choose File → Add to Dock instead."}
};
export function InstallGuide() {
  const {installed,standalone,canInstall,online,pending,feedback,platform,install} = useContext(PwaContext);
  const [choice,setChoice] = useState<Platform|null>(null);
  const selected = choice ?? platform;
  return <div className="pwa-guide">
    <div className="pwa-app-card">
      <img src="/icons/icon-512.png" width="112" height="112" alt="Kahawa app icon"/>
      <div><h2>Kahawa</h2><p>Discover. Sip. Share.</p></div>
      {installed
        ? <div className="pwa-installed" role="status"><CheckCircle2 size={21}/>{standalone ? "You're using the Kahawa app." : "Kahawa has been installed."}</div>
        : <>
          {canInstall || pending ? <button className="btn btn-primary pwa-primary" type="button" onClick={install} disabled={pending || !online}><Download size={20}/>{pending ? "Waiting for the browser…" : "Install Kahawa"}</button>
            : <a className="btn btn-primary pwa-primary" href="#installation-steps"><Smartphone size={19}/> Install on your device <ArrowRight size={17}/></a>}
          <p className="pwa-quiet">Free to install. No app store needed.</p>
        </>}
      {feedback && <p className="pwa-feedback" role="status">{feedback}</p>}
      <div className="pwa-benefits">
        <div><Smartphone size={20}/><span>Open from your home screen or desktop</span></div>
        <div><Monitor size={20}/><span>Enjoy a standalone app window</span></div>
        <div><WifiOff size={20}/><span>Read saved public pages offline</span></div>
      </div>
      <p className="pwa-quiet">An internet connection is needed to sign in, manage your account and submit content.</p>
      {installed && <Link href="/" className="text-link">Back to Kahawa <ArrowRight size={17}/></Link>}
    </div>
    <div className="pwa-steps" id="installation-steps">
      <h2>How to install</h2>
      <p>Choose your device for the browser's installation steps.</p>
      <div className="pwa-platforms" role="group" aria-label="Choose your device">
        {(Object.keys(guides) as Platform[]).map(key=><button key={key} className="pwa-platform" aria-pressed={selected===key} type="button" onClick={()=>setChoice(key)}>{guides[key].label}</button>)}
      </div>
      <ol className="pwa-instructions">{guides[selected].steps.map(step=><li key={step}>{step}</li>)}</ol>
      {guides[selected].note && <p className="pwa-quiet">{guides[selected].note}</p>}
      <p className="pwa-quiet">Installation options depend on your browser and device. You can still use Kahawa in your browser if installation isn't available.</p>
    </div>
  </div>;
}
