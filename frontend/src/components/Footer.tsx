import React from 'react';
import { Link } from 'react-router-dom';
import { Navigation } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E5DDD1] bg-[#FFFDF8] text-[#242321]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#E87532] text-[#FFFDF8]">
                <Navigation className="h-4 w-4" />
              </span>
              <span className="text-lg font-bold">VeloRide</span>
            </div>
            <p className="text-sm leading-relaxed text-[#77716A]">
              Real-time urban mobility platform connecting riders with verified Bike, Auto, and Cab partners.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#77716A]">
              Ride Options
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/book" className="hover:text-[#E87532]">Bike Booking</Link></li>
              <li><Link to="/book" className="hover:text-[#E87532]">Auto Booking</Link></li>
              <li><Link to="/book" className="hover:text-[#E87532]">Cab Mini, Sedan & SUV</Link></li>
              <li><Link to="/book" className="hover:text-[#E87532]">Scheduled Rides</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#77716A]">
              Portals
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-[#E87532]">Customer Login</Link></li>
              <li><Link to="/register" className="hover:text-[#E87532]">Register as Driver</Link></li>
              <li><Link to="/driver" className="hover:text-[#E87532]">Driver Dashboard</Link></li>
              <li><Link to="/admin" className="hover:text-[#E87532]">Admin Console</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#77716A]">
              Legal & Support
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/privacy" className="hover:text-[#E87532]">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#E87532]">Terms and Conditions</Link></li>
              <li><a href="/#safety" className="hover:text-[#E87532]">Safety Guidelines</a></li>
              <li><a href="/#contact" className="hover:text-[#E87532]">Contact Support</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#E5DDD1] pt-6 text-xs text-[#77716A] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} VeloRide Mobility Platform. All rights reserved.</p>
          <p>Built with Java 21, Spring Boot, MySQL 8, WebSockets & React.</p>
        </div>
      </div>
    </footer>
  );
};
