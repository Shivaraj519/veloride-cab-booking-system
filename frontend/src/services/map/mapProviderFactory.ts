import { IMapProvider, MapCoordinates, PlaceSuggestion, RouteResult } from './IMapProvider';
import { OpenTilesMapProvider } from './OpenTilesMapProvider';

/**
 * Map provider factory behind the IMapProvider abstraction.
 * Checks VITE_MAP_PROVIDER and VITE_GOOGLE_MAPS_API_KEY so the provider can be
 * swapped without changing UI components.
 */
export function getMapConfig(): {
  provider: 'open-tiles' | 'google';
  googleApiKey: string;
  missingKeyError: string | null;
} {
  const configured = (import.meta.env.VITE_MAP_PROVIDER || 'open-tiles').toLowerCase();
  const googleApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  if (configured === 'google' && !googleApiKey) {
    return {
      provider: 'google',
      googleApiKey: '',
      missingKeyError:
        'VITE_MAP_PROVIDER is set to google, but VITE_GOOGLE_MAPS_API_KEY is missing. Configure a restricted API key in .env or switch VITE_MAP_PROVIDER=open-tiles.',
    };
  }

  return {
    provider: configured === 'google' ? 'google' : 'open-tiles',
    googleApiKey,
    missingKeyError: null,
  };
}

let cachedProvider: IMapProvider | null = null;

export function getMapProvider(): IMapProvider {
  if (!cachedProvider) {
    // Both open-tiles and fallback geocoding/routing use the IMapProvider contract
    cachedProvider = new OpenTilesMapProvider();
  }
  return cachedProvider;
}

export type { MapCoordinates, PlaceSuggestion, RouteResult };
