import { NextResponse } from "next/server";
import { parseNearbyInput } from "@/lib/nearby";
import { getNearby } from "@/lib/public-directory";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control":"private, no-store, max-age=0", "Netlify-CDN-Cache-Control":"no-store" };
export async function POST(request: Request) {
  // Coordinates belong in a short-lived POST body, never in a URL or cookie.
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    return NextResponse.json({error:"Expected JSON."},{status:415,headers});
  if (Number(request.headers.get("content-length")) > 2048)
    return NextResponse.json({error:"Request too large."},{status:413,headers});
  let input;
  try {
    const raw = await request.text();
    if (raw.length > 2048) return NextResponse.json({error:"Request too large."},{status:413,headers});
    input = parseNearbyInput(JSON.parse(raw));
  } catch { input = null; }
  if (!input) return NextResponse.json({error:"Invalid location or search radius."},{status:400,headers});
  const result = await getNearby(input);
  if (result.status !== "ready")
    return NextResponse.json({error:"Nearby search is temporarily unavailable."},{status:503,headers});
  return NextResponse.json({shops:result.shops},{headers});
}
