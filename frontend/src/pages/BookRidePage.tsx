import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Crosshair,
  ArrowUpDown,
  ShieldAlert,
  Share2,
  Download,
  Star,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Wifi,
  WifiOff,
  PackageSearch,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { InteractiveMap } from '../components/InteractiveMap';
import { PlaceAutocompleteInput } from '../components/PlaceAutocompleteInput';
import { useGeolocation } from '../hooks/useGeolocation';
import { useLiveDriverTracking } from '../hooks/useLiveDriverTracking';
import { useAuth } from '../hooks/useAuth';
import { getMapProvider, MapCoordinates, PlaceSuggestion } from '../services/map/mapProviderFactory';
import { api } from '../services/apiClient';
import { Booking, FareEstimate, PaymentMethod, VehicleSubType } from '../types/api';

export const BookRidePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const initialState = (location.state || {}) as {
    pickupText?: string;
    pickupCoords?: MapCoordinates | null;
    destText?: string;
    destCoords?: MapCoordinates | null;
  };

  const geo = useGeolocation();

  const [tab, setTab] = useState<'book' | 'history'>('book');
  const [pickupText, setPickupText] = useState(initialState.pickupText || '');
  const [pickupCoords, setPickupCoords] = useState<MapCoordinates | null>(
    initialState.pickupCoords || null
  );
  const [destText, setDestText] = useState(initialState.destText || '');
  const [destCoords, setDestCoords] = useState<MapCoordinates | null>(
    initialState.destCoords || null
  );

  const [routeGeometry, setRouteGeometry] = useState<[number, number][] | null>(null);
  const [distanceKm, setDistanceKm] = useState<number>(0);
  const [durationMinutes, setDurationMinutes] = useState<number>(0);
  const [distanceEstimated, setDistanceEstimated] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [manualDistanceInput, setManualDistanceInput] = useState('5');

  const [fareEstimates, setFareEstimates] = useState<FareEstimate[]>([]);
  const [selectedSubType, setSelectedSubType] = useState<VehicleSubType>('BIKE');
  const [recommendedSubType, setRecommendedSubType] = useState<VehicleSubType | null>(null);

  // Preferences & options
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [splitCount, setSplitCount] = useState(1);
  const [scheduledAt, setScheduledAt] = useState('');
  const [quietRide, setQuietRide] = useState(false);
  const [extraLuggage, setExtraLuggage] = useState(false);
  const [acPreferred, setAcPreferred] = useState(true);
  const [accessibilityNeeded, setAccessibilityNeeded] = useState(false);
  const [pickupInstructions, setPickupInstructions] = useState('');
  const [passengers, setPassengers] = useState(1);

  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [bookingsHistory, setBookingsHistory] = useState<Booking[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Post-booking actions
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [ratingScore, setRatingScore] = useState(5);
  const [ratingFeedback, setRatingFeedback] = useState('');
  const [lostItemText, setLostItemText] = useState('');

  const { driverLocation, connectionState, isStale, isTrackable } = useLiveDriverTracking(
    activeBooking,
    (updated) => setActiveBooking(updated)
  );

  // Load user's bookings
  const loadHistory = async () => {
    if (!user) return;
    try {
      const list = await api.listBookings();
      setBookingsHistory(list);
      const current = list.find((b) =>
        ['REQUESTED', 'ACCEPTED', 'ARRIVING', 'ARRIVED', 'IN_PROGRESS', 'SCHEDULED'].includes(
          b.status
        )
      );
      if (current && !activeBooking) {
        setActiveBooking(current);
      }
    } catch {
      // Ignore if not logged in
    }
  };

  useEffect(() => {
    loadHistory();
  }, [user]);

  // Calculate route whenever both coordinates are set
  useEffect(() => {
    if (!pickupCoords || !destCoords) return;
    setRouteError(null);
    getMapProvider()
      .calculateRoute(pickupCoords, destCoords)
      .then((route) => {
        setRouteGeometry(route.geometry);
        setDistanceKm(route.distanceKm);
        setDurationMinutes(route.durationMinutes);
        setDistanceEstimated(route.estimated);
      })
      .catch((err) => {
        setRouteError(err instanceof Error ? err.message : 'Routing failed.');
        setRouteGeometry(null);
        const fallbackKm = Math.max(1, parseFloat(manualDistanceInput) || 5);
        setDistanceKm(fallbackKm);
        setDurationMinutes(Math.max(5, Math.round(fallbackKm * 3)));
        setDistanceEstimated(true);
      });
  }, [pickupCoords, destCoords]);

  // Fetch authoritative fare estimates from backend
  useEffect(() => {
    if (distanceKm <= 0 || durationMinutes <= 0) return;
    api
      .estimateFares(distanceKm, durationMinutes)
      .then((list) => setFareEstimates(list))
      .catch(() => {});
  }, [distanceKm, durationMinutes]);

  const handleDetectLocation = async () => {
    setErrorMessage(null);
    const coords = await geo.detectLocation();
    if (coords) {
      setPickupCoords(coords);
      try {
        const addr = await getMapProvider().reverseGeocode(coords);
        setPickupText(addr);
      } catch {
        setPickupText(`${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`);
      }
    }
  };

  const handleMapPickupAdjust = async (coords: MapCoordinates) => {
    setPickupCoords(coords);
    try {
      const addr = await getMapProvider().reverseGeocode(coords);
      setPickupText(addr);
    } catch {
      setPickupText(`${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`);
    }
  };

  const handleSwap = () => {
    setPickupText(destText);
    setDestText(pickupText);
    setPickupCoords(destCoords);
    setDestCoords(pickupCoords);
  };

  const handleRecommend = async () => {
    try {
      const res = await api.recommendVehicle({
        passengers,
        extraLuggage,
        accessibilityNeeded,
        budgetTier: passengers === 1 ? 'LOW' : 'STANDARD',
      });
      setRecommendedSubType(res.recommendedSubType);
      setSelectedSubType(res.recommendedSubType);
    } catch {
      // Ignore
    }
  };

  const handleConfirmBooking = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!pickupCoords || !destCoords || distanceKm <= 0) {
      setErrorMessage('Please select both pickup and destination locations on the map.');
      return;
    }
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const booking = await api.createBooking({
        vehicleSubType: selectedSubType,
        pickupAddress: pickupText,
        pickupLat: pickupCoords.lat,
        pickupLng: pickupCoords.lng,
        destinationAddress: destText,
        destinationLat: destCoords.lat,
        destinationLng: destCoords.lng,
        distanceKm,
        durationMinutes,
        distanceEstimated,
        paymentMethod,
        splitCount,
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
        quietRide,
        extraLuggage,
        acPreferred,
        accessibilityNeeded,
        pickupInstructions,
      });
      setActiveBooking(booking);
      setStatusMessage(`Booking ${booking.bookingCode} confirmed.`);
      loadHistory();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to create booking.');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!activeBooking) return;
    setBusy(true);
    try {
      const updated = await api.cancelBooking(activeBooking.id, 'Cancelled by customer');
      setActiveBooking(updated);
      setStatusMessage('Booking cancelled.');
      loadHistory();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to cancel booking.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!activeBooking) return;
    setBusy(true);
    try {
      await api.verifyPayment(activeBooking.id);
      const refreshed = await api.getBooking(activeBooking.id);
      setActiveBooking(refreshed);
      setStatusMessage('Payment verified and recorded.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Payment verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleShareTrip = async () => {
    if (!activeBooking) return;
    try {
      const res = await api.createTripShare(activeBooking.id);
      setShareUrl(`${window.location.origin}/trip/${res.shareToken}`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to create share link.');
    }
  };

  const handleSos = async () => {
    if (!activeBooking) return;
    try {
      await api.triggerSos(
        activeBooking.id,
        pickupCoords?.lat ?? activeBooking.pickupLat,
        pickupCoords?.lng ?? activeBooking.pickupLng,
        'Customer triggered SOS from active booking view'
      );
      setStatusMessage(
        'Emergency SOS event recorded and administrators alerted. Call local emergency services (112) if in immediate danger.'
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to record SOS.');
    }
  };

  const handleSubmitRating = async () => {
    if (!activeBooking) return;
    try {
      await api.rateTrip(activeBooking.id, ratingScore, ratingFeedback);
      const refreshed = await api.getBooking(activeBooking.id);
      setActiveBooking(refreshed);
      setStatusMessage('Thank you for rating your trip.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to submit rating.');
    }
  };

  const handleReportLostItem = async () => {
    if (!activeBooking || !lostItemText.trim()) return;
    try {
      await api.reportLostItem(activeBooking.id, lostItemText);
      setLostItemText('');
      setStatusMessage('Lost item report submitted.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to report lost item.');
    }
  };

  const handleDownloadReceipt = (b: Booking) => {
    const lines = [
      'VELORIDE DIGITAL RECEIPT',
      '========================',
      `Booking Code: ${b.bookingCode}`,
      `Date: ${new Date(b.createdAt).toLocaleString()}`,
      `Status: ${b.status}`,
      `Vehicle: ${b.vehicleSubType}`,
      `Pickup: ${b.pickupAddress}`,
      `Destination: ${b.destinationAddress}`,
      `Distance: ${b.distanceKm} km (${b.distanceEstimated ? 'Estimated' : 'Road Route'})`,
      `Duration: ${b.durationMinutes} mins`,
      '------------------------',
      `Base Fare: INR ${b.fareBreakdown.baseFare}`,
      `Distance Charge: INR ${b.fareBreakdown.distanceCharge}`,
      `Time Charge: INR ${b.fareBreakdown.timeCharge}`,
      `Platform Fee: INR ${b.fareBreakdown.platformFee}`,
      `Discount: -INR ${b.fareBreakdown.discountAmount}`,
      `Total Fare: INR ${b.fareBreakdown.totalFare}`,
      `Split Count: ${b.splitCount} (INR ${b.splitFareAmount} per person)`,
      `Payment: ${b.payment?.paymentMethod || 'N/A'} (${b.payment?.paymentStatus || 'N/A'})`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${b.bookingCode}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedEstimate = fareEstimates.find((e) => e.subType === selectedSubType);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F0E6]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#242321]">Book & Track Your Ride</h1>
            <p className="text-sm text-[#77716A]">
              Live satellite & road map, real route calculation, and instant fare estimates.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('book')}
              className={tab === 'book' ? 'btn-primary py-2' : 'btn-secondary py-2'}
            >
              Ride Booking
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('history');
                loadHistory();
              }}
              className={tab === 'history' ? 'btn-primary py-2' : 'btn-secondary py-2'}
            >
              Ride History ({bookingsHistory.length})
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-md border border-[#E87532]/40 bg-[#FFFDF8] px-4 py-3 text-sm text-[#242321]">
            <CheckCircle2 className="h-4 w-4 text-[#E87532]" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-md border border-[#C65D35]/40 bg-[#C65D35]/10 px-4 py-3 text-sm text-[#C65D35]">
            <AlertTriangle className="h-4 w-4" />
            <span>{errorMessage}</span>
          </div>
        )}

        {tab === 'book' ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* LEFT PANEL: Route & Vehicle Selection OR Active Ride */}
            <div className="space-y-5 lg:col-span-5">
              {activeBooking &&
              ['SCHEDULED', 'REQUESTED', 'ACCEPTED', 'ARRIVING', 'ARRIVED', 'IN_PROGRESS'].includes(
                activeBooking.status
              ) ? (
                <div className="card-surface space-y-4 p-5">
                  <div className="flex items-center justify-between border-b border-[#E5DDD1] pb-3">
                    <div>
                      <span className="text-xs font-semibold uppercase text-[#77716A]">
                        Booking {activeBooking.bookingCode}
                      </span>
                      <h2 className="text-xl font-bold text-[#242321]">{activeBooking.status}</h2>
                    </div>
                    {activeBooking.ridePin && (
                      <div className="rounded-md border border-[#E87532] bg-[#E87532]/10 px-3 py-1.5 text-center">
                        <span className="block text-[10px] font-semibold uppercase text-[#C65D35]">
                          Ride PIN
                        </span>
                        <span className="text-lg font-bold tracking-widest text-[#242321]">
                          {activeBooking.ridePin}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 text-sm">
                    <p>
                      <span className="font-semibold">Pickup:</span> {activeBooking.pickupAddress}
                    </p>
                    <p>
                      <span className="font-semibold">Destination:</span>{' '}
                      {activeBooking.destinationAddress}
                    </p>
                    <p className="text-xs text-[#77716A]">
                      {activeBooking.distanceKm} km | {activeBooking.durationMinutes} mins | Total: INR{' '}
                      {activeBooking.fareBreakdown.totalFare}
                    </p>
                  </div>

                  {activeBooking.driver ? (
                    <div className="rounded-md border border-[#E5DDD1] bg-[#F5F0E6] p-3.5 text-sm">
                      <p className="font-bold text-[#242321]">{activeBooking.driver.fullName}</p>
                      <p className="text-xs text-[#77716A]">
                        {activeBooking.driver.vehicleColor} {activeBooking.driver.vehicleModel} |{' '}
                        {activeBooking.driver.registrationNumber}
                      </p>
                      <p className="mt-1 text-xs text-[#77716A]">
                        Phone: {activeBooking.driver.phone} | Rating: {activeBooking.driver.ratingAvg}
                      </p>
                      <div className="mt-2 flex items-center gap-2 text-xs">
                        {connectionState === 'connected' ? (
                          <Wifi className="h-3.5 w-3.5 text-[#E87532]" />
                        ) : (
                          <WifiOff className="h-3.5 w-3.5 text-[#77716A]" />
                        )}
                        <span>
                          {driverLocation
                            ? `Last GPS update: ${new Date(
                                driverLocation.recordedAt
                              ).toLocaleTimeString()}${isStale ? ' (Stale)' : ''}`
                            : 'Waiting for live GPS updates from driver...'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="rounded-md border border-[#E5DDD1] bg-[#F5F0E6] p-3 text-xs text-[#77716A]">
                      Searching for an available {activeBooking.vehicleSubType} driver...
                    </p>
                  )}

                  {/* Payment Verification */}
                  {activeBooking.payment && activeBooking.payment.paymentStatus !== 'COMPLETED' && (
                    <div className="rounded-md border border-[#E5DDD1] p-3 text-xs">
                      <p className="font-semibold text-[#242321]">
                        Payment ({activeBooking.payment.paymentMethod}):{' '}
                        {activeBooking.payment.paymentStatus}
                      </p>
                      {activeBooking.payment.simulationMode && (
                        <p className="mt-0.5 text-[#77716A]">
                          Simulation mode active (Razorpay keys not configured).
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={handleVerifyPayment}
                        disabled={busy}
                        className="btn-primary mt-2 w-full py-2 text-xs"
                      >
                        Complete & Verify Payment (INR {activeBooking.payment.amount})
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={handleShareTrip} className="btn-secondary text-xs">
                      <Share2 className="h-3.5 w-3.5" />
                      Share Trip
                    </button>
                    <button
                      type="button"
                      onClick={handleSos}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#C65D35] bg-[#C65D35]/10 px-3 py-2 text-xs font-semibold text-[#C65D35] hover:bg-[#C65D35] hover:text-[#FFFDF8]"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Emergency SOS
                    </button>
                  </div>

                  {shareUrl && (
                    <div className="rounded-md border border-[#E5DDD1] bg-[#F5F0E6] p-2.5 text-xs">
                      <span className="font-semibold">Temporary Trip Link:</span>
                      <a
                        href={shareUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 block break-all text-[#E87532] underline"
                      >
                        {shareUrl}
                      </a>
                    </div>
                  )}

                  {['SCHEDULED', 'REQUESTED', 'ACCEPTED', 'ARRIVING', 'ARRIVED'].includes(
                    activeBooking.status
                  ) && (
                    <button
                      type="button"
                      onClick={handleCancelBooking}
                      disabled={busy}
                      className="btn-secondary w-full text-xs text-[#C65D35]"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel Ride
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Location Inputs */}
                  <div className="card-surface space-y-3.5 p-5">
                    <PlaceAutocompleteInput
                      label="Pickup Location"
                      placeholder="Search street, area or detect GPS"
                      value={pickupText}
                      onChangeText={(t) => {
                        setPickupText(t);
                        setPickupCoords(null);
                      }}
                      onSelectPlace={(s: PlaceSuggestion) => {
                        setPickupText(`${s.label}${s.subLabel ? ', ' + s.subLabel : ''}`);
                        setPickupCoords(s.coords);
                      }}
                      proximity={pickupCoords}
                      rightSlot={
                        <button
                          type="button"
                          onClick={handleDetectLocation}
                          disabled={geo.status === 'loading'}
                          className="btn-secondary shrink-0 px-3 py-2.5 text-xs"
                        >
                          <Crosshair className="h-4 w-4 text-[#E87532]" />
                          {geo.status === 'loading' ? 'Locating' : 'GPS'}
                        </button>
                      }
                    />

                    {geo.errorMessage && (
                      <p className="rounded border border-[#C65D35]/40 bg-[#C65D35]/10 px-2.5 py-1.5 text-xs text-[#C65D35]">
                        {geo.errorMessage}
                      </p>
                    )}

                    {geo.status === 'granted' && geo.accuracyMeters != null && (
                      <p className="text-[11px] text-[#77716A]">
                        Browser location accuracy: ~{geo.accuracyMeters} m. You can drag the orange pin on the map to adjust.
                      </p>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleSwap}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#77716A] hover:text-[#E87532]"
                      >
                        <ArrowUpDown className="h-3.5 w-3.5" />
                        Swap
                      </button>
                    </div>

                    <PlaceAutocompleteInput
                      label="Destination"
                      placeholder="Airport, station, landmark or address"
                      value={destText}
                      onChangeText={(t) => {
                        setDestText(t);
                        setDestCoords(null);
                      }}
                      onSelectPlace={(s: PlaceSuggestion) => {
                        setDestText(`${s.label}${s.subLabel ? ', ' + s.subLabel : ''}`);
                        setDestCoords(s.coords);
                      }}
                      proximity={pickupCoords}
                    />

                    {routeError && (
                      <div className="rounded-md border border-[#C65D35]/40 bg-[#C65D35]/10 p-2.5 text-xs text-[#C65D35]">
                        <p>{routeError}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <label className="font-semibold">Manual Distance (km):</label>
                          <input
                            type="number"
                            min="1"
                            step="0.5"
                            value={manualDistanceInput}
                            onChange={(e) => {
                              setManualDistanceInput(e.target.value);
                              const km = Math.max(1, parseFloat(e.target.value) || 1);
                              setDistanceKm(km);
                              setDurationMinutes(Math.round(km * 3));
                              setDistanceEstimated(true);
                            }}
                            className="input-field w-24 py-1 text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {distanceKm > 0 && (
                      <div className="flex items-center justify-between rounded-md bg-[#F5F0E6] px-3 py-2 text-xs font-medium text-[#242321]">
                        <span>
                          Route Distance: <strong>{distanceKm} km</strong>{' '}
                          {distanceEstimated && '(Estimated)'}
                        </span>
                        <span>
                          Est. Time: <strong>{durationMinutes} mins</strong>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Vehicle Recommendation & Selection */}
                  {fareEstimates.length > 0 && (
                    <div className="card-surface space-y-3 p-5">
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#242321]">Choose a Vehicle</h2>
                        <div className="flex items-center gap-2">
                          <select
                            value={passengers}
                            onChange={(e) => setPassengers(Number(e.target.value))}
                            className="rounded border border-[#E5DDD1] bg-[#FFFDF8] px-2 py-1 text-xs"
                          >
                            <option value={1}>1 Pax</option>
                            <option value={2}>2 Pax</option>
                            <option value={3}>3 Pax</option>
                            <option value={4}>4 Pax</option>
                            <option value={6}>5-6 Pax</option>
                          </select>
                          <button
                            type="button"
                            onClick={handleRecommend}
                            className="inline-flex items-center gap-1 rounded border border-[#E5DDD1] px-2 py-1 text-xs font-semibold text-[#E87532] hover:bg-[#F5F0E6]"
                          >
                            <Sparkles className="h-3 w-3" />
                            Recommend
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {fareEstimates.map((est) => {
                          const active = selectedSubType === est.subType;
                          const isRec = recommendedSubType === est.subType;
                          return (
                            <button
                              key={est.subType}
                              type="button"
                              onClick={() => setSelectedSubType(est.subType)}
                              className={`flex w-full items-center gap-3 rounded-md border p-3 text-left transition-colors ${
                                active
                                  ? 'border-[#E87532] bg-[#E87532]/5'
                                  : 'border-[#E5DDD1] bg-[#FFFDF8] hover:border-[#C65D35]'
                              }`}
                            >
                              <img
                                src={est.imagePath}
                                alt={est.displayName}
                                className="h-12 w-16 rounded object-cover"
                              />
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-bold text-[#242321]">
                                    {est.displayName}
                                  </span>
                                  {isRec && (
                                    <span className="rounded bg-[#E87532]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#C65D35]">
                                      Recommended
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[#77716A]">
                                  {est.capacity} Seats | ETA {est.etaMinutes} mins
                                </p>
                              </div>
                              <div className="text-right">
                                <span className="text-base font-bold text-[#242321]">
                                  INR {est.breakdown.totalFare}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {selectedEstimate && (
                        <div className="rounded-md border border-[#E5DDD1] bg-[#F5F0E6] p-3 text-xs text-[#242321]">
                          <p className="mb-1.5 font-semibold">Transparent Fare Breakdown</p>
                          <div className="grid grid-cols-2 gap-1 text-[#77716A]">
                            <span>Base Fare</span>
                            <span className="text-right">INR {selectedEstimate.breakdown.baseFare}</span>
                            <span>Distance Charge</span>
                            <span className="text-right">
                              INR {selectedEstimate.breakdown.distanceCharge}
                            </span>
                            <span>Time Charge</span>
                            <span className="text-right">INR {selectedEstimate.breakdown.timeCharge}</span>
                            <span>Platform Fee</span>
                            <span className="text-right">
                              INR {selectedEstimate.breakdown.platformFee}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Preferences, Split, Schedule, Payment */}
                      <div className="space-y-3 border-t border-[#E5DDD1] pt-3 text-xs">
                        <div className="grid grid-cols-2 gap-2">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={quietRide}
                              onChange={(e) => setQuietRide(e.target.checked)}
                              className="accent-[#E87532]"
                            />
                            Quiet Ride
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={extraLuggage}
                              onChange={(e) => setExtraLuggage(e.target.checked)}
                              className="accent-[#E87532]"
                            />
                            Extra Luggage
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={acPreferred}
                              onChange={(e) => setAcPreferred(e.target.checked)}
                              className="accent-[#E87532]"
                            />
                            AC Preferred
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={accessibilityNeeded}
                              onChange={(e) => setAccessibilityNeeded(e.target.checked)}
                              className="accent-[#E87532]"
                            />
                            Accessibility
                          </label>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="mb-1 block font-semibold text-[#77716A]">
                              Payment Method
                            </label>
                            <select
                              value={paymentMethod}
                              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                              className="input-field py-1.5 text-xs"
                            >
                              <option value="UPI">UPI (Simulation)</option>
                              <option value="CASH">Cash</option>
                              <option value="ONLINE">Online (Simulation)</option>
                            </select>
                          </div>
                          <div>
                            <label className="mb-1 block font-semibold text-[#77716A]">
                              Split Fare (People)
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={6}
                              value={splitCount}
                              onChange={(e) => setSplitCount(Math.max(1, Number(e.target.value)))}
                              className="input-field py-1.5 text-xs"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 flex items-center gap-1 font-semibold text-[#77716A]">
                            <Clock className="h-3.5 w-3.5" />
                            Schedule for Later (Optional)
                          </label>
                          <input
                            type="datetime-local"
                            value={scheduledAt}
                            onChange={(e) => setScheduledAt(e.target.value)}
                            className="input-field py-1.5 text-xs"
                          />
                        </div>

                        <input
                          type="text"
                          value={pickupInstructions}
                          onChange={(e) => setPickupInstructions(e.target.value)}
                          placeholder="Additional pickup instructions (optional)"
                          className="input-field py-1.5 text-xs"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleConfirmBooking}
                        disabled={busy}
                        className="btn-primary w-full py-3"
                      >
                        {busy
                          ? 'Confirming...'
                          : scheduledAt
                          ? 'Schedule Ride'
                          : `Confirm ${selectedEstimate?.displayName || 'Ride'}`}
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* Post-ride Rating, Receipt & Lost Item when COMPLETED */}
              {activeBooking && activeBooking.status === 'COMPLETED' && (
                <div className="card-surface space-y-4 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-[#242321]">Trip Completed</h3>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(activeBooking)}
                      className="btn-secondary py-1.5 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Receipt
                    </button>
                  </div>

                  {activeBooking.payment && activeBooking.payment.paymentStatus !== 'COMPLETED' && (
                    <div className="rounded-md border border-[#E5DDD1] bg-[#F5F0E6] p-3 text-xs">
                      <p className="font-semibold text-[#242321]">
                        Payment ({activeBooking.payment.paymentMethod}):{' '}
                        {activeBooking.payment.paymentStatus}
                      </p>
                      <button
                        type="button"
                        onClick={handleVerifyPayment}
                        disabled={busy}
                        className="btn-primary mt-2 w-full py-2 text-xs"
                      >
                        Complete & Verify Payment (INR {activeBooking.payment.amount})
                      </button>
                    </div>
                  )}

                  {!activeBooking.rating && (
                    <div className="space-y-2 border-t border-[#E5DDD1] pt-3">
                      <p className="text-xs font-semibold text-[#77716A]">Rate Your Driver</p>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setRatingScore(s)}
                            className={`rounded p-1.5 ${
                              ratingScore >= s ? 'text-[#E87532]' : 'text-[#E5DDD1]'
                            }`}
                          >
                            <Star className="h-5 w-5 fill-current" />
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={ratingFeedback}
                        onChange={(e) => setRatingFeedback(e.target.value)}
                        placeholder="Share feedback on your ride"
                        className="input-field py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleSubmitRating}
                        className="btn-primary w-full py-2 text-xs"
                      >
                        Submit Rating
                      </button>
                    </div>
                  )}

                  <div className="space-y-2 border-t border-[#E5DDD1] pt-3">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-[#77716A]">
                      <PackageSearch className="h-3.5 w-3.5" />
                      Report Lost Item
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={lostItemText}
                        onChange={(e) => setLostItemText(e.target.value)}
                        placeholder="Describe item left in vehicle"
                        className="input-field py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleReportLostItem}
                        className="btn-secondary shrink-0 py-1.5 text-xs"
                      >
                        Report
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT PANEL: Live Satellite & Road Map */}
            <div className="lg:col-span-7">
              <div className="card-surface p-3">
                <InteractiveMap
                  pickup={
                    activeBooking
                      ? { lat: activeBooking.pickupLat, lng: activeBooking.pickupLng }
                      : pickupCoords
                  }
                  destination={
                    activeBooking
                      ? { lat: activeBooking.destinationLat, lng: activeBooking.destinationLng }
                      : destCoords
                  }
                  driverPosition={
                    isTrackable && driverLocation
                      ? { lat: driverLocation.latitude, lng: driverLocation.longitude }
                      : null
                  }
                  routeGeometry={routeGeometry}
                  heightClass="h-[560px]"
                  onPickupChange={activeBooking ? undefined : handleMapPickupAdjust}
                />
              </div>
            </div>
          </div>
        ) : (
          /* RIDE HISTORY TAB */
          <div className="space-y-4">
            {bookingsHistory.length === 0 ? (
              <div className="card-surface p-8 text-center text-sm text-[#77716A]">
                No rides recorded yet. Book your first ride to view history and receipts here.
              </div>
            ) : (
              bookingsHistory.map((b) => (
                <div
                  key={b.id}
                  className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#242321]">{b.bookingCode}</span>
                      <span className="rounded bg-[#F5F0E6] px-2 py-0.5 text-xs font-semibold text-[#C65D35]">
                        {b.status}
                      </span>
                      <span className="text-xs text-[#77716A]">{b.vehicleSubType}</span>
                    </div>
                    <p className="text-sm text-[#242321]">
                      {b.pickupAddress} &rarr; {b.destinationAddress}
                    </p>
                    <p className="text-xs text-[#77716A]">
                      {new Date(b.createdAt).toLocaleString()} | {b.distanceKm} km | INR{' '}
                      {b.fareBreakdown.totalFare}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBooking(b);
                        setTab('book');
                      }}
                      className="btn-secondary py-2 text-xs"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(b)}
                      className="btn-secondary py-2 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Receipt
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
