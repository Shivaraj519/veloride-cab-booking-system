export interface MapCoordinates {
  lat: number;
  lng: number;
}

export interface PlaceSuggestion {
  id: string;
  label: string;
  subLabel: string;
  coords: MapCoordinates;
}

export interface RouteResult {
  distanceKm: number;
  durationMinutes: number;
  geometry: [number, number][]; // [lng, lat] pairs
  estimated: boolean;
  providerName: string;
}

export type MapLayerMode = 'satellite' | 'road';

export interface IMapProvider {
  readonly providerId: string;
  reverseGeocode(coords: MapCoordinates): Promise<string>;
  searchPlaces(query: string, proximity?: MapCoordinates): Promise<PlaceSuggestion[]>;
  calculateRoute(origin: MapCoordinates, destination: MapCoordinates): Promise<RouteResult>;
}
