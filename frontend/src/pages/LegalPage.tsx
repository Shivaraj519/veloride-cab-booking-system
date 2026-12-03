import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const LegalPage: React.FC<{ type: 'privacy' | 'terms' }> = ({ type }) => {
  const isPrivacy = type === 'privacy';
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F0E6]">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
        <div className="card-surface space-y-4 p-8">
          <h1 className="text-3xl font-bold text-[#242321]">
            {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
          </h1>
          <p className="text-sm text-[#77716A]">
            Effective Date: {new Date().toISOString().slice(0, 10)}
          </p>
          {isPrivacy ? (
            <div className="space-y-3 text-sm leading-relaxed text-[#242321]">
              <p>
                VeloRide collects only the information necessary to provide ride booking, driver dispatch, live trip tracking, and payment verification.
              </p>
              <p>
                Browser geolocation coordinates are requested only with explicit user permission and are never shared with unauthorized third parties. Driver coordinates are broadcast strictly to the customer assigned to an active booking or via a temporary user-generated trip sharing token.
              </p>
              <p>
                Passwords are hashed with BCrypt. VeloRide never stores UPI PINs, card CVVs, or raw payment credentials.
              </p>
            </div>
          ) : (
            <div className="space-y-3 text-sm leading-relaxed text-[#242321]">
              <p>
                By using VeloRide, customers and driver partners agree to provide accurate registration details, verify trips using the 4-digit Ride PIN, and follow local traffic and safety regulations.
              </p>
              <p>
                Fares are calculated authoritatively by the backend fare engine based on route distance, estimated journey time, and published vehicle category rules.
              </p>
              <p>
                Emergency SOS events record trip coordinates and alert platform administrators; users should always contact local emergency services directly in life-threatening situations.
              </p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};
