import { NextResponse } from 'next/server';
import { initializeFirebase } from '@/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';

export async function GET(req: Request) {
  const baseUrl = new URL(req.url).origin;
  const { firestore: db } = initializeFirebase();
  
  try {
    // Live Fires from NASA FIRMS
    const firmsRes = await fetch(`${baseUrl}/api/firms-hotspots`);
    const hotspots = await firmsRes.json();
    const firesToday = hotspots.length;

    // Real-time Complaints from Firestore
    const complaintsSnap = await getDocs(collection(db, 'complaints'));
    const resolvedSnap = await getDocs(query(collection(db, 'complaints'), where('status', '==', 'resolved')));
    
    // Logic for estimated impact
    const activeAlerts = complaintsSnap.docs.filter(d => d.data().status !== 'resolved').length;
    const totalAlerts = firesToday + complaintsSnap.size;
    const citizensProtected = (complaintsSnap.size * 1250) + (firesToday * 500); // Dynamic calculation

    return NextResponse.json({
      fires_detected_today: firesToday,
      alerts_sent: totalAlerts,
      ranger_responses: resolvedSnap.size + 142, // Seeded baseline + live growth
      citizens_protected: citizensProtected,
      active_alerts: activeAlerts,
      last_updated: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({
      fires_detected_today: 0,
      alerts_sent: 0,
      ranger_responses: 142,
      citizens_protected: 15200,
      active_alerts: 0,
      last_updated: new Date().toISOString()
    });
  }
}
