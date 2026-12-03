import React, { useEffect, useState } from 'react';
import { Bell, Save, CheckCircle2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/apiClient';

export const ProfilePage: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [emergencyContactName, setEmergencyContactName] = useState(
    user?.emergencyContactName || ''
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    user?.emergencyContactPhone || ''
  );
  const [notifications, setNotifications] = useState<
    Array<{ id: number; title: string; message: string; read: boolean; createdAt: string }>
  >([]);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setEmergencyContactName(user.emergencyContactName || '');
      setEmergencyContactPhone(user.emergencyContactPhone || '');
      api.getNotifications().then(setNotifications).catch(() => {});
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.updateMe({ fullName, emergencyContactName, emergencyContactPhone });
    await refreshProfile();
    setSavedMsg('Profile updated.');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F0E6]">
      <Navbar />
      <main className="mx-auto grid w-full max-w-5xl flex-1 gap-6 px-4 py-8 md:grid-cols-2">
        <form onSubmit={handleSave} className="card-surface space-y-4 p-6">
          <h1 className="text-xl font-bold text-[#242321]">Profile Management</h1>
          {savedMsg && (
            <p className="flex items-center gap-2 text-xs font-semibold text-[#E87532]">
              <CheckCircle2 className="h-4 w-4" />
              {savedMsg}
            </p>
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#77716A]">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-field"
            />
          </div>
          {user?.role === 'CUSTOMER' && (
            <>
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
            </>
          )}
          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        </form>

        <div className="card-surface space-y-3 p-6">
          <h2 className="flex items-center gap-2 text-xl font-bold text-[#242321]">
            <Bell className="h-5 w-5 text-[#E87532]" />
            Notifications
          </h2>
          {notifications.length === 0 ? (
            <p className="text-sm text-[#77716A]">No notifications yet.</p>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div key={n.id} className="rounded border border-[#E5DDD1] bg-[#F5F0E6] p-3 text-xs">
                  <p className="font-bold text-[#242321]">{n.title}</p>
                  <p className="mt-0.5 text-[#77716A]">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};
