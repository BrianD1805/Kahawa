"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Coffee, Crosshair, List, LocateFixed, Map as MapIcon, MapPin, RotateCcw, X, LoaderCircle } from "lucide-react";
import { DEFAULT_RADIUS, NEARBY_LIMIT, RADII, parseNearbyShops, roundCoordinates, validCoordinates, type Coordinates, type NearbyShop } from "@/lib/nearby";
import { NearbyResult } from "./result";
const NearbyMap = dynamic(()=>import("./nearby-map"),{ssr:false,loading:()=> <div className="nearby-map-loading" role="status">Loading map…</div>});
type Origin = Coordinates & { source:"device"|"map"; accuracy?:number };
type Status = "idle"|"loading"|"ready"|"error";

export function NearbyExplorer() {
  const [origin,setOrigin]=useState<Origin|null>(null);
  const [radius,setRadius]=useState<number>(DEFAULT_RADIUS);
  const [view,setView]=useState<"list"|"map">("list");
  const [picking,setPicking]=useState(false);
  const [locating,setLocating]=useState(false);
  const [locationError,setLocationError]=useState("");
  const [status,setStatus]=useState<Status>("idle");
  const [shops,setShops]=useState<NearbyShop[]>([]);
  const [selected,setSelected]=useState<string|null>(null);
  const [retry,setRetry]=useState(0);
  const locationSequence=useRef(0);
  useEffect(()=>()=>{locationSequence.current++;},[]);
  useEffect(()=>{
    if (!origin) {setStatus("idle"); setShops([]); setSelected(null); return;}
    let active=true;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),15000);
    setStatus("loading");setShops([]);setSelected(null);
    fetch("/api/nearby-coffee-shops",{
      method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",cache:"no-store",
      body:JSON.stringify({latitude:origin.latitude,longitude:origin.longitude,radiusKm:radius}),
      signal:controller.signal,
    }).then(async response=>{
      if(!response.ok) throw new Error("Unavailable");
      const result=parseNearbyShops((await response.json()).shops);
      if(!result) throw new Error("Invalid response");
      if(active){setShops(result);setSelected(result[0]?.id ?? null);setStatus("ready");}
    }).catch(()=>{if(active){setShops([]);setStatus("error");}}).finally(()=>clearTimeout(timer));
    return ()=>{active=false;clearTimeout(timer);controller.abort();};
  },[origin,radius,retry]);
  const invalidateLocation=()=>{locationSequence.current++;setLocating(false);};
  const clear=()=>{
    invalidateLocation();setOrigin(null);setLocationError("");setPicking(false);setView("list");
  };
  const locate=()=>{
    const token=++locationSequence.current;
    setLocationError("");setPicking(false);setOrigin(null);setView("list");
    if(!window.isSecureContext||!navigator.geolocation){
      setLocating(false);setLocationError("Device location is unavailable in this browser. Choose a location on the map or browse by country and city.");return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(position=>{
      if(token!==locationSequence.current)return;
      setLocating(false);
      const point={latitude:position.coords.latitude,longitude:position.coords.longitude};
      if(!validCoordinates(point)){setLocationError("Your device did not return a valid location. Please try again.");return;}
      setOrigin({...roundCoordinates(point),source:"device",accuracy:position.coords.accuracy});
    },error=>{
      if(token!==locationSequence.current)return;
      setLocating(false);
      setLocationError(error.code===1
        ?"Location access was not granted. You can choose a location on the map or browse by country and city."
        :error.code===3
          ?"Getting your location took too long. Please try again or choose a location on the map."
          :"We could not find your device location. Please try again or choose a location on the map.");
    },{enableHighAccuracy:false,timeout:12000,maximumAge:0});
  };
  const chooseOnMap=()=>{
    invalidateLocation();setLocationError("");setPicking(true);setView("map");
  };
  const pick=useCallback((point:Coordinates)=>{
    if(!validCoordinates(point))return;
    setOrigin({...roundCoordinates(point),source:"map"});setLocationError("");setPicking(false);setView("map");
  },[]);
  const selectedShop=shops.find(shop=>shop.id===selected);
  const showMap=view==="map"&&(picking||!!origin);
  return <div className="nearby-explorer">
    <section className="nearby-control" aria-label="Find coffee shops near a location">
      <div className="nearby-control-main">
        <div className="nearby-location-heading"><div className="nearby-location-icon"><LocateFixed size={24}/></div><div>
          <h2>{origin?(origin.source==="device"?"Your location is set":"Map location selected"):"Search from a location"}</h2>
          <p>{origin?"Distances are measured from your selected location.":"Use your device location, or select a point on the map."}</p>
        </div></div>
        <div className="nearby-location-actions">
          <button type="button" className="btn btn-primary" onClick={locate} disabled={locating}>{locating?<LoaderCircle size={18} className="nearby-spinner"/>:<Crosshair size={18}/>} {locating?"Finding your location…":origin?"Use my location again":"Use my location"}</button>
          <button type="button" className="btn btn-outline" onClick={chooseOnMap}><MapPin size={18}/> {picking?"Choose a point on the map":"Choose on map"}</button>
          {(origin||locating||picking)&&<button type="button" className="nearby-clear" onClick={clear}><X size={16}/> Clear location</button>}
        </div>
        {locationError&&<p className="nearby-message" role="alert">{locationError}</p>}
        <p className="nearby-privacy">Location is requested only when you choose to use it. Kahawa sends rounded coordinates for the search and does not save your location in its application database, URLs or browser storage. Map view loads tiles from a map provider for the area shown.</p>
        <Link href="/coffee-shops" className="text-link">Browse by country or city instead <ArrowRight size={16}/></Link>
      </div>
      <div className="nearby-radius"><label htmlFor="nearby-radius">Search radius</label><select id="nearby-radius" value={radius} onChange={e=>setRadius(Number(e.target.value))}>{RADII.map(r=><option key={r} value={r}>{r} km</option>)}</select><p>Nearby results use straight-line distance, not driving distance.</p></div>
    </section>
    {(origin||picking)&&<div className="nearby-toolbar">
      <div className="nearby-results-meta" aria-live="polite">
        {status==="ready"&&origin?<><h2>{shops.length===NEARBY_LIMIT?"Nearest 100 coffee shops":`${shops.length} ${shops.length===1?"coffee shop":"coffee shops"} within ${radius} km`}</h2><p>Nearest first · Kahawa listings only</p></>:<h2>{picking?"Choose a search location":status==="loading"?"Finding nearby coffee shops…":"Nearby coffee shops"}</h2>}
      </div>
      {origin&&!picking&&<div className="nearby-view-switch" role="group" aria-label="Results view">
        <button type="button" aria-pressed={view==="list"} onClick={()=>setView("list")}><List size={17}/> List</button>
        <button type="button" aria-pressed={view==="map"} onClick={()=>setView("map")}><MapIcon size={17}/> Map</button>
      </div>}
      {picking&&<button type="button" className="btn btn-outline" onClick={()=>{setPicking(false);setView("list");}}>Cancel</button>}
    </div>}
    {showMap&&<section className="nearby-map-panel">
      {picking&&<p className="nearby-map-instruction"><MapPin size={18}/> Zoom in and select a point on the map to search around it.</p>}
      <NearbyMap origin={origin} radius={radius} shops={status==="ready"?shops:[]} selected={selected} picking={picking} onPick={pick} onSelect={setSelected}/>
      <p className="nearby-map-note">The map provider receives map tile requests for the displayed area. <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener noreferrer">Report a map issue</a>.</p>
      {selectedShop&&!picking&&<NearbyResult key={selectedShop.id} compact shop={selectedShop} rank={shops.indexOf(selectedShop)+1}/>}
    </section>}
    {status==="loading"&&<div className="nearby-state" role="status"><LoaderCircle className="nearby-spinner" size={28}/><p>Searching Kahawa’s published coffee shops…</p></div>}
    {status==="error"&&<div className="nearby-state" role="alert"><h3>Nearby search is temporarily unavailable.</h3><p>Please check your connection and try again.</p><button type="button" className="btn btn-primary" onClick={()=>setRetry(n=>n+1)}><RotateCcw size={17}/> Try again</button></div>}
    {status==="ready"&&origin&&!shops.length&&<div className="nearby-state"><Coffee size={36} strokeWidth={1.4}/><h3>No published coffee shops within {radius} km.</h3><p>Try a larger search radius or browse the directory. We’re adding more places as the community grows.</p>{radius<250&&<button className="btn btn-primary" type="button" onClick={()=>setRadius(RADII.find(r=>r>radius)??250)}>Increase search radius <ArrowRight size={17}/></button>}<Link href="/coffee-shops" className="text-link">Browse all coffee shops</Link></div>}
    {status==="ready"&&view==="list"&&shops.length>0&&<div className="nearby-list">{shops.map((shop,index)=><NearbyResult key={shop.id} shop={shop} rank={index+1}/>)}</div>}
    {!origin&&!picking&&!locating&&!locationError&&<div className="nearby-state nearby-initial"><Coffee size={34} strokeWidth={1.4}/><h3>Ready to find your next cup?</h3><p>Choose a location above to discover nearby coffee shops.</p></div>}
  </div>;
}
