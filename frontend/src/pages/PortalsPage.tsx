import React from 'react';
import { User, Car, ShieldCheck, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const PortalsPage: React.FC = () => {
  const portals = [
    {
      title: 'Customer Booking Portal',
      icon: User,
      desc: 'Detect your GPS location, view satellite map with place names, compare Bike/Auto/Cab fares, track your assigned driver live, and pay before or after the ride.',
      primaryHref: '/book',
      primaryLabel: 'Open Customer Portal',
      authHref: '/register',
    },
    {
      title: 'Driver Partner Portal',
      icon: Car,
      desc: 'Go online, receive real-time ride requests over WebSocket, accept bookings, broadcast live GPS coordinates, verify the 4-digit Ride PIN, and track earnings.',
      primaryHref: '/driver',
      primaryLabel: 'Open Driver Portal',
      authHref: '/register',
    },
    {
      title: 'Administrator Console',
      icon: ShieldCheck,
      desc: 'Monitor live bookings, approve or suspend drivers, configure Bike/Auto/Cab fare rules, resolve SOS alerts, and inspect audit logs.',
      primaryHref: '/admin',
      primaryLabel: 'Open Admin Portal',
      authHref: '/register',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F0E6]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E87532]">
            Multi-Portal Workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#242321]">
            Open Customer, Driver & Admin Portals Simultaneously
          </h1>
          <p className="mt-2 text-sm text-[#77716A]">
            Each browser tab maintains its own isolated session. Open each portal in a new tab to test real-time booking, driver acceptance, PIN verification, and live GPS tracking side by side.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {portals.map((p) => (
            <div key={p.title} className="card-surface flex flex-col justify-between p-6">
              <div>
                <p.icon className="mb-4 h-7 w-7 text-[#E87532]" />
                <h2 className="text-xl font-bold text-[#242321]">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#77716A]">{p.desc}</p>
              </div>
              <div className="mt-6 flex flex-col gap-2">
                <a
                  href={p.primaryHref}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary w-full justify-between"
                >
                  <span>{p.primaryLabel} (New Tab)</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={p.authHref}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary w-full text-xs"
                >
                  Register / Login in New Tab
                </a>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};
