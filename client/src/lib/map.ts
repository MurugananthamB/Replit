import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { generateMechanicLocationData } from './utils';

// Initialize map
export function initializeMap(containerId: string, latitude: number, longitude: number): L.Map {
  if (!latitude || !longitude) {
    // Default to Bangalore
    latitude = 12.9716;
    longitude = 77.5946;
  }
  
  // Create map
  const map = L.map(containerId).setView([latitude, longitude], 15);
  
  // Add tile layer
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  
  return map;
}

// Add user marker
export function addUserMarker(map: L.Map, latitude: number, longitude: number): L.Marker {
  const userIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
  
  const marker = L.marker([latitude, longitude], { icon: userIcon }).addTo(map);
  marker.bindPopup('Your Location').openPopup();
  
  return marker;
}

// Add mechanic marker
export function addMechanicMarker(
  map: L.Map, 
  mechanicData: { latitude: number; longitude: number; } | null = null, 
  userLatitude: number,
  userLongitude: number
): {
  marker: L.Marker;
  location: { latitude: number; longitude: number; distance: number; };
} {
  let mechanicLocation;
  
  if (mechanicData) {
    // Use provided mechanic data
    const latDiff = (mechanicData.latitude - userLatitude) * 111;
    const lonDiff = (mechanicData.longitude - userLongitude) * 111 * Math.cos(userLatitude * Math.PI / 180);
    const distance = Math.sqrt(latDiff * latDiff + lonDiff * lonDiff);
    
    mechanicLocation = {
      latitude: mechanicData.latitude,
      longitude: mechanicData.longitude,
      distance: parseFloat(distance.toFixed(1))
    };
  } else {
    // Generate random mechanic location for demo
    mechanicLocation = generateMechanicLocationData(userLatitude, userLongitude);
  }
  
  const mechanicIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
  
  const marker = L.marker([mechanicLocation.latitude, mechanicLocation.longitude], { icon: mechanicIcon }).addTo(map);
  marker.bindPopup('Mechanic').openPopup();
  
  // Draw line between user and mechanic
  const polyline = L.polyline([
    [userLatitude, userLongitude],
    [mechanicLocation.latitude, mechanicLocation.longitude]
  ], { color: 'blue', dashArray: '5, 10' }).addTo(map);
  
  // Set bounds to show both markers
  map.fitBounds([
    [userLatitude, userLongitude],
    [mechanicLocation.latitude, mechanicLocation.longitude]
  ], { padding: [30, 30] });
  
  return { marker, location: mechanicLocation };
}

// Update mechanic position (for simulating movement)
export function updateMechanicPosition(
  map: L.Map,
  marker: L.Marker,
  startLocation: { latitude: number; longitude: number },
  targetLocation: { latitude: number; longitude: number },
  progress: number
): { latitude: number; longitude: number; distance: number } {
  const newLat = startLocation.latitude + (targetLocation.latitude - startLocation.latitude) * progress;
  const newLng = startLocation.longitude + (targetLocation.longitude - startLocation.longitude) * progress;
  
  marker.setLatLng([newLat, newLng]);
  
  // Calculate remaining distance
  const latDiff = (targetLocation.latitude - newLat) * 111;
  const lonDiff = (targetLocation.longitude - newLng) * 111 * Math.cos(newLat * Math.PI / 180);
  const distance = Math.sqrt(latDiff * latDiff + lonDiff * lonDiff);
  
  return {
    latitude: newLat,
    longitude: newLng,
    distance: parseFloat(distance.toFixed(1))
  };
}
