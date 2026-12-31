import policeStationsData from '../../../data/policeStations.json';
import type { LocationState } from '../components/LocationSelector';

export async function reverseGeocode(mapPosition: [number, number], setExternalLocation: (value: LocationState) => void) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${mapPosition[0]}&lon=${mapPosition[1]}`,
      {
        headers: {
          'User-Agent': 'LostAndFoundApp/1.0',
        },
      }
    );
    const data = await response.json();
    if (data && data.address) {
      let province = data.address.state || '';
      let district = data.address.state_district || data.address.county || '';
      const city =
        data.address.city ||
        data.address.town ||
        data.address.village ||
        data.address.suburb ||
        '';

      // Clean up mapping strings to match locations.ts format
      province = province.replace(' Province', '').trim();
      district = district.replace(' District', '').trim();

      setExternalLocation({ province, district, city });
    }
  } catch (error) {
    console.error('Reverse geocoding failed', error);
  }
}

// Haversine distance formula
const getDistanceFromLatLonInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export interface NearbyStation {
  name: string;
  lat: number;
  lon: number;
  distance: number;
}

export function findNearestStation([lat, lon]: [number, number]): NearbyStation | null {
  let closest: NearbyStation | null = null;
  for (const station of policeStationsData) {
    if (!station.lat || !station.lon) continue;
    const distance = getDistanceFromLatLonInKm(lat, lon, station.lat, station.lon);
    if (distance < 15 && (!closest || distance < closest.distance)) {
      closest = {
        name: station.name || 'Local Police Station',
        lat: station.lat,
        lon: station.lon,
        distance,
      };
    }
  }
  return closest;
}
