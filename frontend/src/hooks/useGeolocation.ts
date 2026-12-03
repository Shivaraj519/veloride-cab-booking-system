import { useCallback, useState } from 'react';
import { MapCoordinates } from '../services/map/IMapProvider';

export type GeolocationState =
  | 'idle'
  | 'loading'
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'timeout';

export function useGeolocation() {
  const [status, setStatus] = useState<GeolocationState>('idle');
  const [coords, setCoords] = useState<MapCoordinates | null>(null);
  const [accuracyMeters, setAccuracyMeters] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const detectLocation = useCallback((): Promise<MapCoordinates | null> => {
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        setStatus('unavailable');
        setErrorMessage(
          'Browser geolocation is not supported on this device. Please enter your pickup address manually.'
        );
        resolve(null);
        return;
      }

      setStatus('loading');
      setErrorMessage(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const next = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setCoords(next);
          setAccuracyMeters(Math.round(position.coords.accuracy));
          setStatus('granted');
          resolve(next);
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            setStatus('denied');
            setErrorMessage(
              'Location permission was denied. Enable browser location access or enter your pickup location manually.'
            );
          } else if (error.code === error.TIMEOUT) {
            setStatus('timeout');
            setErrorMessage(
              'Location request timed out. Please retry or enter your pickup address manually.'
            );
          } else {
            setStatus('unavailable');
            setErrorMessage(
              'GPS signal is currently unavailable. Please enter your pickup address manually.'
            );
          }
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        }
      );
    });
  }, []);

  return { status, coords, accuracyMeters, errorMessage, detectLocation };
}
