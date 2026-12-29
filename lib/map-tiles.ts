const OSM_URL="https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_ATTR='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';
const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
export function tileConfig(){
  const url=process.env.NEXT_PUBLIC_KAHAWA_MAP_TILE_URL?.trim();
  const attribution=process.env.NEXT_PUBLIC_KAHAWA_MAP_ATTRIBUTION?.trim();
  if(url&&attribution&&url.startsWith("https://")&&["{z}","{x}","{y}"].every(t=>url.includes(t))){
    try {const parsed=new URL(url);if(!parsed.username&&!parsed.password)return {url,attribution:OSM_ATTR+" · "+escapeHtml(attribution)};}catch{}
  }
  return {url:OSM_URL,attribution:OSM_ATTR};
}
