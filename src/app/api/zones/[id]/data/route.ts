import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const zoneId = params.id;
  const zoneSnap = await getDoc(doc(db, 'zones', zoneId));
  if (!zoneSnap.exists()) return NextResponse.json({ error: 'Zone not found' }, { status: 404 });
  
  const zone: any = zoneSnap.data();
  const { lat, lng } = zone;

  // 1. Weather
  const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=Asia%2FKolkata&forecast_days=7`);
  const weatherData = await weatherRes.json();

  // 2. Hotspots (from our internal cache/proxy)
  const baseUrl = new URL(req.url).origin;
  const hotspotsRes = await fetch(`${baseUrl}/api/firms-hotspots`);
  const allHotspots: any[] = await hotspotsRes.json();
  
  const nearbyHotspots = allHotspots.filter(h => {
    const dist = Math.sqrt(Math.pow(h.lat - lat, 2) + Math.pow(h.lng - lng, 2));
    return dist < 1.0; // ~100km radius for context
  });

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const currentMonth = months[new Date().getMonth()];

  return NextResponse.json({
    zone,
    weather: {
      temp: weatherData.current.temperature_2m,
      humidity: weatherData.current.relative_humidity_2m,
      wind: weatherData.current.wind_speed_10m,
      wind_direction: weatherData.current.wind_direction_10m
    },
    forecast: weatherData.daily,
    nearby_hotspots: nearbyHotspots.length,
    hotspot_details: nearbyHotspots,
    current_month: currentMonth,
    data_timestamp: new Date().toISOString()
  });
}