"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { longitudeNear, wrapLongitude, type Coordinates, type NearbyShop } from "@/lib/nearby";

type Props={origin:Coordinates|null;radius:number;shops:NearbyShop[];selected:string|null;picking:boolean;onPick:(point:Coordinates)=>void;onSelect:(id:string)=>void};
const OSM_URL="https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_ATTR='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';
const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
function tileConfig(){
  const url=process.env.NEXT_PUBLIC_KAHAWA_MAP_TILE_URL?.trim();
  const attribution=process.env.NEXT_PUBLIC_KAHAWA_MAP_ATTRIBUTION?.trim();
  if(url&&attribution&&url.startsWith("https://")&&["{z}","{x}","{y}"].every(t=>url.includes(t))){
    try {const parsed=new URL(url);if(!parsed.username&&!parsed.password)return {url,attribution:OSM_ATTR+" · "+escapeHtml(attribution)};}catch{}
  }
  return {url:OSM_URL,attribution:OSM_ATTR};
}
export default function NearbyMap({origin,radius,shops,selected,picking,onPick,onSelect}:Props){
  const element=useRef<HTMLDivElement>(null);
  const map=useRef<L.Map|null>(null);
  const layer=useRef<L.LayerGroup|null>(null);
  const markers=useRef(new Map<string,L.Marker>());
  const callbacks=useRef({picking,onPick,onSelect});
  const [tileError,setTileError]=useState(false);
  useEffect(()=>{callbacks.current={picking,onPick,onSelect};},[picking,onPick,onSelect]);
  useEffect(()=>{
    const el=element.current;
    if(!el)return;
    const instance=L.map(el,{scrollWheelZoom:false,worldCopyJump:false,zoomControl:true,attributionControl:true,minZoom:2,maxZoom:19}).setView([4,20],3);
    map.current=instance;
    const config=tileConfig();
    const tiles=L.tileLayer(config.url,{attribution:config.attribution,maxZoom:19,keepBuffer:1,updateWhenIdle:true}).addTo(instance);
    tiles.on("tileerror",()=>setTileError(true));
    tiles.on("tileload",()=>setTileError(false));
    layer.current=L.layerGroup().addTo(instance);
    instance.on("click",(event:L.LeafletMouseEvent)=>{
      if(callbacks.current.picking)callbacks.current.onPick({latitude:event.latlng.lat,longitude:wrapLongitude(event.latlng.lng)});
    });
    const observer=typeof ResizeObserver==="undefined"?null:new ResizeObserver(()=>instance.invalidateSize({pan:false}));
    observer?.observe(el);
    return ()=>{observer?.disconnect();instance.remove();map.current=null;layer.current=null;markers.current.clear();};
  },[]);
  useEffect(()=>{
    const instance=map.current,group=layer.current;
    if(!instance||!group)return;
    group.clearLayers();markers.current.clear();
    if(!origin){instance.setView([4,20],3,{animate:false});return;}
    const centre:L.LatLngExpression=[origin.latitude,origin.longitude];
    const originIcon=L.divIcon({className:"nearby-origin-marker",html:'<span aria-hidden="true"></span>',iconSize:[24,24],iconAnchor:[12,12]});
    L.marker(centre,{icon:originIcon,title:"Search location",alt:"Search location",keyboard:false,zIndexOffset:1000}).addTo(group);
    const circle=L.circle(centre,{radius:radius*1000,color:"#344e41",weight:1,fillColor:"#344e41",fillOpacity:.075,interactive:false}).addTo(group);
    const points:L.LatLngExpression[]=[centre];
    shops.forEach((shop,index)=>{
      const position:L.LatLngExpression=[shop.latitude,longitudeNear(shop.longitude,origin.longitude)];
      points.push(position);
      const icon=L.divIcon({className:"nearby-shop-marker",html:`<span>${index+1}</span>`,iconSize:[33,33],iconAnchor:[16,16]});
      const marker=L.marker(position,{icon,title:shop.name,alt:shop.name,keyboard:true,riseOnHover:true}).addTo(group);
      marker.on("click",()=>callbacks.current.onSelect(shop.id));
      markers.current.set(shop.id,marker);
    });
    const bounds=shops.length?L.latLngBounds(points):circle.getBounds();
    instance.fitBounds(bounds,{padding:[38,38],maxZoom:15,animate:false});
  },[origin,radius,shops]);
  useEffect(()=>{
    for(const [id,marker] of markers.current){
      marker.getElement()?.classList.toggle("is-selected",id===selected);
      marker.setZIndexOffset(id===selected?500:0);
      marker.getElement()?.setAttribute("aria-pressed",id===selected?"true":"false");
    }
  },[selected,origin,radius,shops]);
  return <div className="nearby-map-shell">
    <div ref={element} className={`nearby-map${picking?" nearby-map-picking":""}`} aria-label={picking?"Interactive map; select a search location":"Nearby coffee shops map"}/>
    <div className="nearby-map-legend"><span><i className="nearby-legend-origin"/> Search location</span><span><i className="nearby-legend-shop"/> Coffee shop</span></div>
    {tileError&&<p className="nearby-map-error" role="status">Some map tiles could not load. The list view remains available.</p>}
  </div>;
}
