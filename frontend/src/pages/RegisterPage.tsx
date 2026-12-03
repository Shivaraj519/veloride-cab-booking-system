import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, AlertCircle } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { api } from '../services/apiClient';
import { useAuth } from '../hooks/useAuth';
import { VehicleSubType } from '../types/api';

export const RegisterPage: React.FC = () => {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<'CUSTOMER' | 'DRIVER' | 'ADMIN'>('CUSTOMER');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Customer fields
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');

  // Driver fields
  const [licenseNumber, setLicenseNumber] = useState('');
  const [vehicleSubType, setVehicleSubType] = useState<VehicleSubType>('BIKE');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [modelName, setModelName] = useState('');
  const [color, setColor] = useState('');
  const [acAvailable, setAcAvailable] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      let auth;
      if (role === 'CUSTOMER') {
        auth = await api.registerCustomer({
          fullName,
          email,
          phone,
          password,
          emergencyContactName: emergencyContactName || undefined,
          emergencyContactPhone: emergencyContactPhone || undefined,
        });
      } else if (role === 'DRIVER') {
        auth = await api.registerDriver({
          fullName,
          email,
          phone,
          password,
          licenseNumber,
          vehicleSubType,
          registrationNumber,
          modelName,
          color,
          acAvailable,
        });
      } else {
        auth = await api.registerAdmin({
          fullName,
          email,
          phone,
          password,
          department: 'Operations',
        });
      }
      setSession(auth);
      navigate(auth.user.dashboardPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F0E6]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-10">
        <div className="card-surface w-full p-7 shadow-sm">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[#242321]">Create your VeloRide account</h1>
            <p className="mt-1 text-sm text-[#77716A]">
              Choose your role to register as a Customer, Driver Partner, or Administrator.
            </p>
          </div>

          <div className="mb-5 grid grid-cols-3 gap-2 rounded-md border border-[#E5DDD1] bg-[#F5F0E6] p-1">
            {(['CUSTOMER', 'DRIVER', 'ADMIN'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded py-2 text-xs font-semibold transition-colors ${
                  role === r ? 'bg-[#E87532] text-[#FFFDF8]' : 'text-[#242321] hover:bg-[#FFFDF8]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-md border border-[#C65D35]/40 bg-[#C65D35]/10 px-3 py-2.5 text-xs text-[#C65D35]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            {role === 'CUSTOMER' && (
              <div className="grid gap-4 border-t border-[#E5DDD1] pt-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
                    Emergency Contact Name
                  </label>
                  <input
                    type="text"
                    value={emergencyContactName}
                    onChange={(e) => setEmergencyContactName(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
                    Emergency Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={emergencyContactPhone}
                    onChange={(e) => setEmergencyContactPhone(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            )}

            {role === 'DRIVER' && (
              <div className="space-y-4 border-t border-[#E5DDD1] pt-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
                      Driver License Number
                    </label>
                    <input
                      type="text"
                      required
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      placeholder="KA01-20220012345"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
                      Vehicle Category
                    </label>
                    <select
                      value={vehicleSubType}
                      onChange={(e) => setVehicleSubType(e.target.value as VehicleSubType)}
                      className="input-field"
                    >
                      <option value="BIKE">Bike (Two-Wheeler)</option>
                      <option value="AUTO">Auto (Three-Wheeler)</option>
                      <option value="MINI">Cab Mini</option>
                      <option value="SEDAN">Cab Sedan</option>
                      <option value="SUV">Cab SUV</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
                      Registration No.
                    </label>
                    <input
                      type="text"
                      required
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                      placeholder="KA01AB1234"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
                      Model Name
                    </label>
                    <input
                      type="text"
                      required
                      value={modelName}
                      onChange={(e) => setModelName(e.target.value)}
                      placeholder="Dzire / Activa"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
                      Color
                    </label>
                    <input
                      type="text"
                      required
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      placeholder="White"
                      className="input-field"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm text-[#242321]">
                  <input
                    type="checkbox"
                    checked={acAvailable}
                    onChange={(e) => setAcAvailable(e.target.checked)}
                    className="h-4 w-4 accent-[#E87532]"
                  />
                  Air conditioning available (for Cabs)
                </label>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              <UserPlus className="h-4 w-4" />
              {loading ? 'Creating account...' : `Register as ${role}`}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[#77716A]">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#E87532] hover:text-[#C65D35]">
              Login here
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};
