import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Crosshair,
  ArrowUpDown,
  ShieldCheck,
  MapPin,
  Clock,
  Receipt,
  PhoneCall,
  Share2,
  CheckCircle2,
  Bike,
  Car,
  Navigation,
  Mail,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PlaceAutocompleteInput } from '../components/PlaceAutocompleteInput';
import { useGeolocation } from '../hooks/useGeolocation';
import { getMapProvider, MapCoordinates, PlaceSuggestion } from '../services/map/mapProviderFactory';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const geo = useGeolocation();

  const [pickupText, setPickupText] = useState('');
  const [pickupCoords, setPickupCoords] = useState<MapCoordinates | null>(null);
  const [destText, setDestText] = useState('');
  const [destCoords, setDestCoords] = useState<MapCoordinates | null>(null);
  const [geoBusy, setGeoBusy] = useState(false);

  const handleDetectLocation = async () => {
    setGeoBusy(true);
    const coords = await geo.detectLocation();
    if (coords) {
      setPickupCoords(coords);
      try {
        const address = await getMapProvider().reverseGeocode(coords);
        setPickupText(address);
      } catch {
        setPickupText(`${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`);
      }
    }
    setGeoBusy(false);
  };

  const handleSwap = () => {
    setPickupText(destText);
    setDestText(pickupText);
    setPickupCoords(destCoords);
    setDestCoords(pickupCoords);
  };

  const handleBookNow = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/book', {
      state: {
        pickupText,
        pickupCoords,
        destText,
        destCoords,
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#242321]">
      <Navbar />

      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-6 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-md border border-[#E5DDD1] bg-[#FFFDF8] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#C65D35]">
              <Navigation className="h-3.5 w-3.5" />
              <span>Bike, Auto & Cab Mobility</span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-[#242321] sm:text-5xl">
              Your City. Your Ride. Your Way.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#77716A] sm:text-lg">
              Book bikes, autos and cabs with convenient pickup, transparent fares and reliable ride management.
            </p>

            <form
              onSubmit={handleBookNow}
              className="card-surface space-y-4 p-5 shadow-sm"
            >
              <PlaceAutocompleteInput
                label="Pickup Location"
                placeholder="Enter pickup area, street or landmark"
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
                    disabled={geoBusy || geo.status === 'loading'}
                    title="Detect My Location"
                    className="btn-secondary shrink-0 px-3 py-2.5 text-xs"
                  >
                    <Crosshair className="h-4 w-4 text-[#E87532]" />
                    <span className="hidden sm:inline">
                      {geoBusy ? 'Locating...' : 'Detect My Location'}
                    </span>
                  </button>
                }
              />

              {geo.errorMessage && (
                <p className="rounded-md border border-[#C65D35]/40 bg-[#C65D35]/10 px-3 py-2 text-xs text-[#C65D35]">
                  {geo.errorMessage}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E5DDD1] bg-[#F5F0E6] px-2.5 py-1 text-xs font-medium text-[#242321] hover:border-[#C65D35]"
                >
                  <ArrowUpDown className="h-3.5 w-3.5 text-[#E87532]" />
                  Swap pickup and destination
                </button>
              </div>

              <PlaceAutocompleteInput
                label="Destination"
                placeholder="Search airport, railway station, office or landmark"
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

              <button type="submit" className="btn-primary w-full py-3 text-base">
                Book Your Ride
              </button>
            </form>
          </motion.div>

          {/* Right Column: Transportation Composition */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 overflow-hidden rounded-lg border border-[#E5DDD1] bg-[#FFFDF8] shadow-sm">
                <img
                  src="/images/sedan-cab.jpg"
                  alt="Modern white sedan passenger cab on a sunlit city road"
                  className="h-56 w-full object-cover sm:h-64"
                />
              </div>
              <div className="overflow-hidden rounded-lg border border-[#E5DDD1] bg-[#FFFDF8] shadow-sm">
                <img
                  src="/images/bike-rider.jpg"
                  alt="Helmeted commuter motorcycle rider on an urban street"
                  className="h-44 w-full object-cover sm:h-48"
                />
              </div>
              <div className="overflow-hidden rounded-lg border border-[#E5DDD1] bg-[#FFFDF8] shadow-sm">
                <img
                  src="/images/auto-rickshaw.jpg"
                  alt="Classic green and yellow Indian auto-rickshaw on a city street"
                  className="h-44 w-full object-cover sm:h-48"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* OUR SERVICES */}
      <section id="services" className="border-t border-[#E5DDD1] bg-[#FFFDF8] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E87532]">
              Our Services
            </p>
            <h2 className="mt-2 text-3xl font-bold text-[#242321]">
              Three core categories built for every city trip
            </h2>
            <p className="mt-2 text-sm text-[#77716A]">
              Compare capacity, upfront fare breakdowns, and vehicle options before confirming your ride.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Bike Booking */}
            <div className="card-surface flex flex-col overflow-hidden">
              <img
                src="/images/bike-rider.jpg"
                alt="Bike Booking service"
                className="h-48 w-full object-cover"
              />
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-[#E87532]">
                    <Bike className="h-5 w-5" />
                    <span className="text-xs font-semibold uppercase tracking-wider">1 Passenger</span>
                  </div>
                  <h3 className="text-xl font-bold">Bike Booking</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#77716A]">
                    Fast solo two-wheeler rides designed to navigate dense urban corridors with helmet protection included.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/book')}
                  className="btn-secondary mt-5 w-full"
                >
                  Select Bike
                </button>
              </div>
            </div>

            {/* Auto Booking */}
            <div className="card-surface flex flex-col overflow-hidden">
              <img
                src="/images/auto-rickshaw.jpg"
                alt="Auto Booking service"
                className="h-48 w-full object-cover"
              />
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-[#E87532]">
                    <Navigation className="h-5 w-5" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Up to 3 Passengers</span>
                  </div>
                  <h3 className="text-xl font-bold">Auto Booking</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#77716A]">
                    Reliable three-wheeler auto-rickshaws for neighborhood errands, metro connections, and short city commutes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/book')}
                  className="btn-secondary mt-5 w-full"
                >
                  Select Auto
                </button>
              </div>
            </div>

            {/* Cab Booking */}
            <div className="card-surface flex flex-col overflow-hidden">
              <img
                src="/images/suv-cab.jpg"
                alt="Cab Booking service"
                className="h-48 w-full object-cover"
              />
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-[#E87532]">
                    <Car className="h-5 w-5" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Mini, Sedan & SUV</span>
                  </div>
                  <h3 className="text-xl font-bold">Cab Booking</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#77716A]">
                    Air-conditioned Mini hatchbacks, comfortable Sedans, and spacious 6-seater SUVs for families and airport travel.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/book')}
                  className="btn-secondary mt-5 w-full"
                >
                  Select Cab
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="border-t border-[#E5DDD1] bg-[#F5F0E6] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E87532]">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl font-bold text-[#242321]">
              From GPS pickup to verified drop-off
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                icon: MapPin,
                title: 'Detect & Set Route',
                desc: 'Share your browser GPS or search addresses manually, then view the road route on satellite or street tiles.',
              },
              {
                step: '02',
                icon: Receipt,
                title: 'Compare Transparent Fares',
                desc: 'Review base fare, distance charge, time charge, and platform fee across Bike, Auto, Mini, Sedan, and SUV.',
              },
              {
                step: '03',
                icon: ShieldCheck,
                title: 'Verify with Ride PIN',
                desc: 'Track your assigned driver via live WebSocket GPS updates and share your 4-digit Ride PIN before departure.',
              },
              {
                step: '04',
                icon: CheckCircle2,
                title: 'Complete & Receipt',
                desc: 'Pay via Cash, UPI, or Online simulation, rate your driver, and download a structured trip receipt.',
              },
            ].map((item) => (
              <div key={item.step} className="card-surface p-6">
                <div className="mb-4 flex items-center justify-between">
                  <item.icon className="h-6 w-6 text-[#E87532]" />
                  <span className="text-xs font-bold text-[#77716A]">{item.step}</span>
                </div>
                <h3 className="text-lg font-bold text-[#242321]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#77716A]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SAFETY FEATURES */}
      <section id="safety" className="border-t border-[#E5DDD1] bg-[#FFFDF8] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E87532]">
              Safety Features
            </p>
            <h2 className="mt-2 text-3xl font-bold text-[#242321]">
              Built-in safeguards on every trip
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="card-surface p-6">
              <ShieldCheck className="mb-3 h-6 w-6 text-[#E87532]" />
              <h3 className="text-lg font-bold">4-Digit Ride PIN</h3>
              <p className="mt-2 text-sm text-[#77716A]">
                Drivers cannot transition a booking to IN_PROGRESS without verifying your unique customer Ride PIN.
              </p>
            </div>
            <div className="card-surface p-6">
              <Share2 className="mb-3 h-6 w-6 text-[#E87532]" />
              <h3 className="text-lg font-bold">Live Trip Sharing</h3>
              <p className="mt-2 text-sm text-[#77716A]">
                Generate a time-limited, token-secured link so trusted contacts can follow your route and status.
              </p>
            </div>
            <div className="card-surface p-6">
              <PhoneCall className="mb-3 h-6 w-6 text-[#C65D35]" />
              <h3 className="text-lg font-bold">Emergency SOS Workflow</h3>
              <p className="mt-2 text-sm text-[#77716A]">
                Record an SOS event with your coordinates, notify platform administrators, and view your saved emergency contact.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US & ABOUT */}
      <section id="about" className="border-t border-[#E5DDD1] bg-[#F5F0E6] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E87532]">
                Why Choose Us
              </p>
              <h2 className="mt-2 text-3xl font-bold text-[#242321]">
                Engineered for clarity, accountability and control
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#77716A]">
                VeloRide calculates authoritative fares on the backend using configurable pricing rules, assigns drivers based on real availability and proximity, and protects user coordinates with strict role-based authorization.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="card-surface p-5">
                <Clock className="mb-2 h-5 w-5 text-[#E87532]" />
                <h3 className="font-bold">Scheduled Bookings</h3>
                <p className="mt-1 text-xs text-[#77716A]">
                  Book immediately or schedule future pickups with automated dispatch.
                </p>
              </div>
              <div className="card-surface p-5">
                <Receipt className="mb-2 h-5 w-5 text-[#E87532]" />
                <h3 className="font-bold">Split Fare & Receipts</h3>
                <p className="mt-1 text-xs text-[#77716A]">
                  Divide fares among co-passengers and download itemized receipts.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="border-t border-[#E5DDD1] bg-[#FFFDF8] py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="text-xl font-bold text-[#242321]">Need assistance with a booking or lost item?</h2>
            <p className="mt-1 text-sm text-[#77716A]">
              Sign in to report lost belongings directly against any completed ride or contact our support desk.
            </p>
          </div>
          <a href="mailto:support@veloride.example" className="btn-secondary">
            <Mail className="h-4 w-4 text-[#E87532]" />
            support@veloride.example
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};
