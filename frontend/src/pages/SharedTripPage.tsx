import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { InteractiveMap } from '../components/InteractiveMap';
import { api } from '../services/apiClient';

export const SharedTripPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [trip, setTrip] = useState<Awaited<ReturnType<typeof api.getSharedTrip>> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    const load = () =>
      api
        .getSharedTrip(token)
        .then(setTrip)
        .catch((e) => setError(e instanceof Error ? e.message : 'Unable to load shared trip.'));
    load();
    const timer = setInterval(load, 8000);
    return () => clearInterval(timer);
  }, [token]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F0E6]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        {error ? (
          <div className="card-surface p-8 text-center text-sm text-[#C65D35]">{error}</div>
        ) : trip ? (
          <div className="space-y-4">
            <div className="card-surface p-6">
              <p className="text-xs font-semibold uppercase text-[#E87532]">
                Shared Live Trip | {trip.bookingCode}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-[#242321]">Status: {trip.status}</h1>
              <p className="mt-2 text-sm">
                <strong>Route:</strong> {trip.pickupAddress} &rarr; {trip.destinationAddress}
              </p>
              {trip.driverName && (
                <p className="mt-1 text-xs text-[#77716A]">
                  Driver: {trip.driverName} | Vehicle: {trip.vehicleRegistration}
                </p>
              )}
              {trip.lastLocationAt && (
                <p className="mt-1 text-xs text-[#77716A]">
                  Last GPS Update: {new Date(trip.lastLocationAt).toLocaleTimeString()}
                </p>
              )}
            </div>
            <div className="card-surface p-3">
              <InteractiveMap
                driverPosition={
                  trip.driverLat != null && trip.driverLng != null
                    ? { lat: trip.driverLat, lng: trip.driverLng }
                    : null
                }
                heightClass="h-[380px]"
              />
            </div>
          </div>
        ) : (
          <div className="card-surface p-8 text-center text-sm text-[#77716A]">
            Loading shared trip...
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};
