"use client";
import {useEffect,useRef,useState} from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {tileConfig} from "@/lib/map-tiles";
import {wrapLongitude} from "@/lib/nearby";
export default function LocationMap({lat,lon,onPick}:{lat:number|null;lon:number|null;onPick:(a:number,b:number)=>void}){
  const el=useRef<HTMLDivElement>(null),map=useRef<L.Map|null>(null),marker=useRef<L.CircleMarker|null>(null),cb=useRef(onPick);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{cb.current=onPick;},[onPick]);
  useEffect(()=>{
    if(!el.current)return;
    const m=L.map(el.current,{scrollWheelZoom:false,minZoom:2,maxZoom:19}).setView(lat!==null&&lon!==null?[lat,lon]:[2,20],lat!==null&&lon!==null?14:3);
    map.current=m;
    const conf=tileConfig();
    L.tileLayer(conf.url,{attribution:conf.attribution,maxZoom:19,updateWhenIdle:true,keepBuffer:1}).on("tileerror",()=>setFailed(true)).addTo(m);
    m.on("click",(e:L.LeafletMouseEvent)=>cb.current(Number(e.latlng.lat.toFixed(6)),Number(wrapLongitude(e.latlng.lng).toFixed(6))));
    const obs=new ResizeObserver(()=>m.invalidateSize({pan:false}));obs.observe(el.current);
    return ()=>{obs.disconnect();m.remove();map.current=null;marker.current=null;};
    // Initial centre only; coordinate changes update the marker below without recentering.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  useEffect(()=>{
    if(!map.current)return;
    marker.current?.remove();marker.current=null;
    if(lat!==null&&lon!==null&&Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180)
      marker.current=L.circleMarker([lat,lon],{radius:9,color:"#fff",fillColor:"#543321",fillOpacity:1,weight:3}).addTo(map.current);
  },[lat,lon]);
  return <><div className="listing-map" ref={el} aria-label="Map for choosing the coffee shop location"/>{failed&&<p className="muted" role="status">Some map tiles could not load. You can still enter coordinates manually.</p>}</>;
}
