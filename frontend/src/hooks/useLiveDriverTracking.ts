import { useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { Booking, LiveLocationUpdate } from '../types/api';
import { getStoredToken, api } from '../services/apiClient';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

export function useLiveDriverTracking(
  booking: Booking | null,
  onBookingUpdate?: (updated: Booking) => void
) {
  const [driverLocation, setDriverLocation] = useState<LiveLocationUpdate | null>(null);
  const [connectionState, setConnectionState] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [isStale, setIsStale] = useState(false);

  const isTrackable =
    booking != null &&
    ['ACCEPTED', 'ARRIVING', 'ARRIVED', 'IN_PROGRESS'].includes(booking.status);

  const isLiveSubscribed =
    booking != null &&
    ['SCHEDULED', 'REQUESTED', 'ACCEPTED', 'ARRIVING', 'ARRIVED', 'IN_PROGRESS'].includes(
      booking.status
    );

  useEffect(() => {
    if (!booking || !isLiveSubscribed) {
      setDriverLocation(null);
      setConnectionState('disconnected');
      return;
    }

    if (isTrackable) {
      // Fetch last known location immediately
      api.getLatestDriverLocation(booking.id)
        .then((loc) => {
          if (loc) setDriverLocation(loc);
        })
        .catch(() => {});
    }

    const token = getStoredToken();
    setConnectionState('connecting');

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 4000,
      onConnect: () => {
        setConnectionState('connected');
        client.subscribe(`/topic/bookings/${booking.id}/location`, (msg) => {
          const payload = JSON.parse(msg.body) as LiveLocationUpdate;
          setDriverLocation(payload);
          setIsStale(false);
        });
        client.subscribe(`/topic/bookings/${booking.id}/status`, (msg) => {
          const updated = JSON.parse(msg.body) as Booking;
          onBookingUpdate?.(updated);
        });
      },
      onDisconnect: () => setConnectionState('disconnected'),
      onStompError: () => setConnectionState('disconnected'),
    });

    client.activate();
    return () => {
      client.deactivate();
    };
  }, [booking?.id, booking?.status, isLiveSubscribed, isTrackable]);

  // Stale location detection (>25 seconds since last GPS update)
  useEffect(() => {
    if (!driverLocation) {
      setIsStale(false);
      return;
    }
    const timer = setInterval(() => {
      const ageMs = Date.now() - new Date(driverLocation.recordedAt).getTime();
      setIsStale(ageMs > 25000);
    }, 5000);
    return () => clearInterval(timer);
  }, [driverLocation]);

  return { driverLocation, connectionState, isStale, isTrackable };
}
