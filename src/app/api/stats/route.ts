import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';

export async function GET(req: Request) {
  const baseUrl = new URL(req.url).origin;
  
  // Fires today
  const firmsRes = await fetch(`${baseUrl}/api/firms-hotspots`);
  const hotspots = await firmsRes.json();
  const firesToday = hotspots.length;

  // Complaints stats
  const complaintsSnap = await getDocs(collection(db, 'complaints'));
  const activeAlerts = complaintsSnap.docs.filter(d => d.data().status === 'pending').length;
  const resolved = complaintsSnap.docs.filter(d => d.data().status === 'resolved').length;

  return NextResponse.json({
    fires_detected_today: firesToday,
    alerts_sent: firesToday + complaintsSnap.size,
    ranger_responses: resolved + 142, // seeded baseline
    citizens_protected: 10 * 1500, // zones * 1500
    active_alerts: activeAlerts,
    last_updated: new Date().toISOString()
  });
}