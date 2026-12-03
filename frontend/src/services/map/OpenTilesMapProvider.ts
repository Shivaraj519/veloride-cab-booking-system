import { IMapProvider, MapCoordinates, PlaceSuggestion, RouteResult } from './IMapProvider';

/**
 * Open-Tiles map provider backed by Nominatim (geocoding & places) and OSRM (real road routing),
 * paired with MapLibre GL JS rendering Esri World Imagery (satellite) & OpenStreetMap (road) tiles.
 */
export class OpenTilesMapProvider implements IMapProvider {
  readonly providerId = 'open-tiles';

  async reverseGeocode(coords: MapCoordinates): Promise<string> {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.lat}&lon=${coords.lng}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error('Unable to reverse geocode coordinates.');
    }
    const data = await res.json();
    return data.display_name || `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
  }

  async searchPlaces(query: string, proximity?: MapCoordinates): Promise<PlaceSuggestion[]> {
    const trimmed = query.trim();
    if (trimmed.length < 2) return [];

    const params = new URLSearchParams({
      q: trimmed,
      format: 'jsonv2',
      addressdetails: '1',
      limit: '6',
    });
    if (proximity) {
      params.set(
        'viewbox',
        `${proximity.lng - 0.5},${proximity.lat + 0.5},${proximity.lng + 0.5},${proximity.lat - 0.5}`
      );
    }

    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error('Place search service unavailable.');
    }
    const items: Array<{
      place_id: number;
      display_name: string;
      name?: string;
      lat: string;
      lon: string;
    }> = await res.json();

    return items.map((item) => {
      const parts = item.display_name.split(',');
      return {
        id: String(item.place_id),
        label: item.name || parts[0]?.trim() || item.display_name,
        subLabel: parts.slice(1, 4).join(',').trim(),
        coords: {
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
        },
      };
    });
  }

  async calculateRoute(origin: MapCoordinates, destination: MapCoordinates): Promise<RouteResult> {
    const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error('Road routing service is currently unavailable. Please enter distance manually or retry.');
    }
    const data = await res.json();
    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      throw new Error('No drivable road route found between the selected points.');
    }
    const route = data.routes[0];
    return {
      distanceKm: Math.max(0.5, Number((route.distance / 1000).toFixed(2))),
      durationMinutes: Math.max(2, Math.round(route.duration / 60)),
      geometry: route.geometry.coordinates as [number, number][],
      estimated: false,
      providerName: 'OSRM Road Network',
    };
  }
}
