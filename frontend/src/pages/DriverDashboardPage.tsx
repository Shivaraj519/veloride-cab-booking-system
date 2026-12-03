import React, { useEffect, useState } from 'react';
import { Power, Navigation, CheckCircle2, AlertTriangle, Wallet, Star, Bell } from 'lucide-react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { InteractiveMap } from '../components/InteractiveMap';
import { api, getStoredToken } from '../services/apiClient';
import { Booking, BookingStatus, DriverDashboard } from '../types/api';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

export const DriverDashboardPage: React.FC = () => {
  const [dashboard, setDashboard] = useState<DriverDashboard | null>(null);
  const [pinByBooking, setPinByBooking] = useState<Record<number, string>>({});
  const [gpsStatus, setGpsStatus] = useState<string>('GPS idle');
  const [driverCoords, setDriverCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [liveAlert, setLiveAlert] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    try {
      const data = await api.getDriverDashboard();
      setDashboard(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load driver dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(loadDashboard, 10000);
    return () => clearInterval(timer);
  }, []);

  // Real-time WebSocket subscription for instant incoming ride requests & notifications
  useEffect(() => {
    if (!dashboard?.driverId || !dashboard.vehicleSubType) return;
    const token = getStoredToken();

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 4000,
      onConnect: () => {
        client.subscribe(`/topic/drivers/requests/${dashboard.vehicleSubType}`, (msg) => {
          const req = JSON.parse(msg.body) as Booking;
          setLiveAlert(
            `New ${req.vehicleSubType} request ${req.bookingCode}: ${req.pickupAddress} (INR ${req.fareBreakdown.totalFare})`
          );
          loadDashboard();
        });
        client.subscribe(`/topic/users/${dashboard.driverId}/notifications`, (msg) => {
          const note = JSON.parse(msg.body) as { title: string; message: string };
          setLiveAlert(`${note.title}: ${note.message}`);
          loadDashboard();
        });
      },
    });

    client.activate();
    return () => {
      client.deactivate();
    };
  }, [dashboard?.driverId, dashboard?.vehicleSubType]);

  // Broadcast real browser GPS coordinates when driver is online
  useEffect(() => {
    if (!dashboard?.online) {
      setGpsStatus('Offline (GPS tracking paused)');
      return;
    }
    if (!('geolocation' in navigator)) {
      setGpsStatus('Browser geolocation unavailable');
      return;
    }

    const activeRide = dashboard.assignedBookings.find((b) =>
      ['ACCEPTED', 'ARRIVING', 'ARRIVED', 'IN_PROGRESS'].includes(b.status)
    );

    const sendPosition = () => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setDriverCoords(next);
          try {
            await api.sendDriverLocation({
              bookingId: activeRide?.id ?? null,
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              heading: pos.coords.heading,
              speedKmh: pos.coords.speed ? Number((pos.coords.speed * 3.6).toFixed(1)) : null,
            });
            setGpsStatus(
              `Live GPS sent at ${new Date().toLocaleTimeString()} (${pos.coords.latitude.toFixed(
                4
              )}, ${pos.coords.longitude.toFixed(4)})`
            );
          } catch {
            // Rate-limit or transient error
          }
        },
        (geoErr) => {
          setGpsStatus(`GPS unavailable: ${geoErr.message}`);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    };

    sendPosition();
    const interval = setInterval(sendPosition, 5000);
    return () => clearInterval(interval);
  }, [dashboard?.online, dashboard?.assignedBookings]);

  const handleToggleOnline = async () => {
    if (!dashboard) return;
    try {
      await api.setDriverAvailability(!dashboard.online);
      loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update availability.');
    }
  };

  const handleAccept = async (bookingId: number) => {
    setError(null);
    setLiveAlert(null);
    try {
      await api.acceptBooking(bookingId);
      loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to accept booking.');
    }
  };

  const handleTransition = async (booking: Booking, nextStatus: BookingStatus) => {
    setError(null);
    try {
      const pin = nextStatus === 'IN_PROGRESS' ? pinByBooking[booking.id] || '' : undefined;
      await api.updateDriverBookingStatus(booking.id, nextStatus, pin);
      loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const activeRide = dashboard?.assignedBookings.find((b) =>
    ['ACCEPTED', 'ARRIVING', 'ARRIVED', 'IN_PROGRESS'].includes(b.status)
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F0E6]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="card-surface p-8 text-center text-sm text-[#77716A]">
            Loading driver console...
          </div>
        ) : dashboard ? (
          <div className="space-y-6">
            {/* Header */}
            <div className="card-surface flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase text-[#E87532]">
                  Driver Partner Console ({dashboard.accountStatus})
                </p>
                <h1 className="text-2xl font-bold text-[#242321]">{dashboard.fullName}</h1>
                <p className="text-sm text-[#77716A]">{dashboard.vehicleSummary}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#77716A]">
                  <Navigation className="h-3.5 w-3.5 text-[#E87532]" />
                  {gpsStatus}
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleOnline}
                className={dashboard.online ? 'btn-primary' : 'btn-secondary'}
              >
                <Power className="h-4 w-4" />
                {dashboard.online ? 'Online (Receiving Rides)' : 'Offline (Go Online)'}
              </button>
            </div>

            {liveAlert && (
              <div className="flex items-center justify-between gap-3 rounded-md border border-[#E87532] bg-[#FFFDF8] px-4 py-3 text-sm text-[#242321] shadow-sm">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#E87532]" />
                  <span className="font-medium">{liveAlert}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setLiveAlert(null)}
                  className="text-xs font-semibold text-[#77716A] hover:text-[#242321]"
                >
                  Dismiss
                </button>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-md border border-[#C65D35]/40 bg-[#C65D35]/10 px-4 py-3 text-sm text-[#C65D35]">
                <AlertTriangle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            {/* Metrics */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="card-surface p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-[#77716A]">
                  <span>Total Earnings</span>
                  <Wallet className="h-4 w-4 text-[#E87532]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-[#242321]">
                  INR {dashboard.totalEarnings}
                </p>
              </div>
              <div className="card-surface p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-[#77716A]">
                  <span>Completed Rides</span>
                  <CheckCircle2 className="h-4 w-4 text-[#E87532]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-[#242321]">
                  {dashboard.completedRidesCount}
                </p>
              </div>
              <div className="card-surface p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-[#77716A]">
                  <span>Driver Rating</span>
                  <Star className="h-4 w-4 text-[#E87532]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-[#242321]">{dashboard.ratingAvg}</p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                {/* Incoming Requests */}
                <div className="card-surface p-6">
                  <h2 className="mb-4 text-lg font-bold text-[#242321]">
                    Incoming Ride Requests ({dashboard.incomingRequests.length})
                  </h2>
                  {dashboard.incomingRequests.length === 0 ? (
                    <p className="text-sm text-[#77716A]">
                      {dashboard.online
                        ? 'No pending requests for your vehicle category right now. New bookings appear here instantly.'
                        : 'Go online to receive real-time ride requests.'}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {dashboard.incomingRequests.map((req) => (
                        <div
                          key={req.id}
                          className="flex flex-col justify-between gap-4 rounded-md border border-[#E87532]/50 bg-[#F5F0E6] p-4 sm:flex-row sm:items-center"
                        >
                          <div className="space-y-1 text-sm">
                            <p className="font-bold text-[#242321]">
                              {req.bookingCode} | INR {req.fareBreakdown.totalFare}
                            </p>
                            <p className="text-xs text-[#242321]">Pickup: {req.pickupAddress}</p>
                            <p className="text-xs text-[#77716A]">
                              Drop: {req.destinationAddress} ({req.distanceKm} km)
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleAccept(req.id)}
                            className="btn-primary shrink-0"
                          >
                            Accept Ride
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Assigned & History */}
                <div className="card-surface p-6">
                  <h2 className="mb-4 text-lg font-bold text-[#242321]">
                    Assigned & Recent Rides ({dashboard.assignedBookings.length})
                  </h2>
                  <div className="space-y-4">
                    {dashboard.assignedBookings.map((b) => (
                      <div key={b.id} className="rounded-md border border-[#E5DDD1] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-[#242321]">{b.bookingCode}</span>
                            <span className="ml-2 rounded bg-[#F5F0E6] px-2 py-0.5 text-xs font-semibold text-[#C65D35]">
                              {b.status}
                            </span>
                          </div>
                          <span className="text-sm font-bold text-[#242321]">
                            INR {b.fareBreakdown.totalFare}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#242321]">
                          Customer: {b.customerName} | {b.pickupAddress} &rarr;{' '}
                          {b.destinationAddress}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {b.status === 'ACCEPTED' && (
                            <button
                              type="button"
                              onClick={() => handleTransition(b, 'ARRIVING')}
                              className="btn-secondary py-1.5 text-xs"
                            >
                              Mark Arriving
                            </button>
                          )}
                          {(b.status === 'ACCEPTED' || b.status === 'ARRIVING') && (
                            <button
                              type="button"
                              onClick={() => handleTransition(b, 'ARRIVED')}
                              className="btn-secondary py-1.5 text-xs"
                            >
                              Mark Arrived at Pickup
                            </button>
                          )}
                          {b.status === 'ARRIVED' && (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                maxLength={4}
                                placeholder="4-digit Ride PIN"
                                value={pinByBooking[b.id] || ''}
                                onChange={(e) =>
                                  setPinByBooking((prev) => ({ ...prev, [b.id]: e.target.value }))
                                }
                                className="input-field w-36 py-1.5 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => handleTransition(b, 'IN_PROGRESS')}
                                className="btn-primary py-1.5 text-xs"
                              >
                                Verify PIN & Start Ride
                              </button>
                            </div>
                          )}
                          {b.status === 'IN_PROGRESS' && (
                            <button
                              type="button"
                              onClick={() => handleTransition(b, 'COMPLETED')}
                              className="btn-primary py-1.5 text-xs"
                            >
                              Complete Trip
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Driver Live Map */}
              <div className="lg:col-span-5">
                <div className="card-surface p-3">
                  <InteractiveMap
                    pickup={
                      activeRide
                        ? { lat: activeRide.pickupLat, lng: activeRide.pickupLng }
                        : null
                    }
                    destination={
                      activeRide
                        ? { lat: activeRide.destinationLat, lng: activeRide.destinationLng }
                        : null
                    }
                    driverPosition={driverCoords}
                    heightClass="h-[440px]"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="card-surface p-8 text-center text-sm text-[#C65D35]">
            {error || 'Driver access required.'}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};
