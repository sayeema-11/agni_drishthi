
"use client";

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function SetViewOnSelect({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 8, { animate: true });
  }, [center, map]);
  return null;
}

export default function MapClient({ zones, hotspots, complaints, onZoneSelect, selectedZoneCenter }: any) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="w-full h-full bg-[#0a0f0a] animate-pulse" />;

  return (
    <MapContainer 
      center={[20.5937, 78.9629]} 
      zoom={5} 
      className="w-full h-full z-0"
      zoomControl={false}
      preferCanvas={true} // Crucial for performance with many markers
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      
      {selectedZoneCenter && <SetViewOnSelect center={selectedZoneCenter} />}

      {/* Zone Markers */}
      {zones.map((zone: any) => (
        <CircleMarker 
          key={zone.id}
          center={[zone.lat, zone.lng]}
          radius={12}
          pathOptions={{ 
            color: '#FF5C1A', 
            fillColor: '#FF5C1A', 
            fillOpacity: 0.6,
            weight: 2
          }}
          eventHandlers={{
            click: () => onZoneSelect(zone)
          }}
        >
          <Popup className="custom-popup">
            <div className="p-2">
              <h3 className="font-bold">{zone.name}</h3>
              <p className="text-xs">{zone.state}</p>
            </div>
          </Popup>
        </CircleMarker>
      ))}

      {/* NASA FIRMS Hotspots - limited for performance */}
      {hotspots.map((h: any, i: number) => (
        <CircleMarker 
          key={`hotspot-${i}`}
          center={[h.lat, h.lng]}
          radius={4}
          pathOptions={{ 
            color: '#FFB830', 
            fillColor: '#FFB830', 
            fillOpacity: 1,
            stroke: false
          }}
        />
      ))}

      {/* Citizen Complaints */}
      {complaints.map((c: any) => (
        <Marker 
          key={c.id} 
          position={[c.lat, c.lng]} 
          icon={icon}
        >
          <Popup>
            <div className="p-2">
              <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-bold">CITIZEN REPORT</span>
              <h3 className="font-bold mt-1">{c.description}</h3>
              <p className="text-xs text-gray-500">Urgency: {c.urgency}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
