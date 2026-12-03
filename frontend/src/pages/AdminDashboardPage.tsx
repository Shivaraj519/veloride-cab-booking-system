import React, { useEffect, useState } from 'react';
import { Users, Car, ShieldAlert, FileText, Settings, CheckCircle2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { api } from '../services/apiClient';
import { AdminOverview, Booking, FareRule } from '../types/api';

export const AdminDashboardPage: React.FC = () => {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [drivers, setDrivers] = useState<Awaited<ReturnType<typeof api.getAdminDrivers>>>([]);
  const [customers, setCustomers] = useState<Awaited<ReturnType<typeof api.getAdminCustomers>>>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [fareRules, setFareRules] = useState<FareRule[]>([]);
  const [sosEvents, setSosEvents] = useState<Awaited<ReturnType<typeof api.getAdminSos>>>([]);
  const [lostItems, setLostItems] = useState<Awaited<ReturnType<typeof api.getAdminLostItems>>>([]);
  const [auditLogs, setAuditLogs] = useState<Awaited<ReturnType<typeof api.getAdminAuditLogs>>>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'drivers' | 'pricing' | 'safety' | 'audit'>('overview');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const [ov, dr, cu, bk, fr, sos, li, au] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminDrivers(),
        api.getAdminCustomers(),
        api.getAdminBookings(),
        api.getAdminFareRules(),
        api.getAdminSos(),
        api.getAdminLostItems(),
        api.getAdminAuditLogs(),
      ]);
      setOverview(ov);
      setDrivers(dr);
      setCustomers(cu);
      setBookings(bk);
      setFareRules(fr);
      setSosEvents(sos);
      setLostItems(li);
      setAuditLogs(au);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin authorization required.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveFareRule = async (rule: FareRule) => {
    try {
      await api.updateAdminFareRule(rule.subType, {
        baseFare: rule.baseFare,
        perKmRate: rule.perKmRate,
        perMinuteRate: rule.perMinuteRate,
        bookingFee: rule.bookingFee,
        minimumFare: rule.minimumFare,
        discountPercent: rule.discountPercent,
      });
      setStatusMessage(`Updated fare rule for ${rule.subType}.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update fare rule.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F0E6]">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase text-[#E87532]">Platform Administration</p>
            <h1 className="text-2xl font-bold text-[#242321]">Admin Control Center</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['overview', 'Overview & Bookings'],
                ['drivers', 'Drivers & Customers'],
                ['pricing', 'Pricing Rules'],
                ['safety', 'SOS & Lost Items'],
                ['audit', 'Audit Logs'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={activeTab === key ? 'btn-primary py-2 text-xs' : 'btn-secondary py-2 text-xs'}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {statusMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-md border border-[#E87532]/40 bg-[#FFFDF8] px-4 py-3 text-sm">
            <CheckCircle2 className="h-4 w-4 text-[#E87532]" />
            <span>{statusMessage}</span>
          </div>
        )}

        {error ? (
          <div className="card-surface p-8 text-center text-sm text-[#C65D35]">{error}</div>
        ) : (
          <>
            {overview && (
              <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="card-surface p-5">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-[#77716A]">
                    <span>Customers / Drivers</span>
                    <Users className="h-4 w-4 text-[#E87532]" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {overview.totalCustomers} / {overview.totalDrivers}
                  </p>
                </div>
                <div className="card-surface p-5">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-[#77716A]">
                    <span>Active / Completed</span>
                    <Car className="h-4 w-4 text-[#E87532]" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {overview.activeBookings} / {overview.completedBookings}
                  </p>
                </div>
                <div className="card-surface p-5">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-[#77716A]">
                    <span>Recorded Revenue</span>
                    <Settings className="h-4 w-4 text-[#E87532]" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">INR {overview.totalRevenue}</p>
                </div>
                <div className="card-surface p-5">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-[#77716A]">
                    <span>Open SOS / Lost Items</span>
                    <ShieldAlert className="h-4 w-4 text-[#C65D35]" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {overview.openSosEvents} / {overview.openLostItems}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'overview' && (
              <div className="card-surface overflow-x-auto p-6">
                <h2 className="mb-4 text-lg font-bold">Recent Bookings ({bookings.length})</h2>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5DDD1] text-[#77716A]">
                      <th className="py-2 pr-4">Code</th>
                      <th className="py-2 pr-4">Customer</th>
                      <th className="py-2 pr-4">Vehicle</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 pr-4">Fare</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id} className="border-b border-[#E5DDD1]/60">
                        <td className="py-2.5 pr-4 font-semibold">{b.bookingCode}</td>
                        <td className="py-2.5 pr-4">{b.customerName}</td>
                        <td className="py-2.5 pr-4">{b.vehicleSubType}</td>
                        <td className="py-2.5 pr-4">{b.status}</td>
                        <td className="py-2.5 pr-4">INR {b.fareBreakdown.totalFare}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'drivers' && (
              <div className="space-y-6">
                <div className="card-surface overflow-x-auto p-6">
                  <h2 className="mb-4 text-lg font-bold">Registered Drivers ({drivers.length})</h2>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DDD1] text-[#77716A]">
                        <th className="py-2 pr-4">Name</th>
                        <th className="py-2 pr-4">Vehicle</th>
                        <th className="py-2 pr-4">License</th>
                        <th className="py-2 pr-4">Status</th>
                        <th className="py-2 pr-4">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {drivers.map((d) => (
                        <tr key={d.id} className="border-b border-[#E5DDD1]/60">
                          <td className="py-2.5 pr-4 font-semibold">{d.fullName}</td>
                          <td className="py-2.5 pr-4">
                            {d.vehicleSubType} ({d.registrationNumber})
                          </td>
                          <td className="py-2.5 pr-4">{d.licenseNumber}</td>
                          <td className="py-2.5 pr-4">{d.accountStatus}</td>
                          <td className="py-2.5 pr-4">
                            {d.accountStatus === 'APPROVED' ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  await api.updateAdminDriverStatus(d.id, 'SUSPENDED');
                                  loadAll();
                                }}
                                className="btn-secondary py-1 text-xs text-[#C65D35]"
                              >
                                Suspend
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={async () => {
                                  await api.updateAdminDriverStatus(d.id, 'APPROVED');
                                  loadAll();
                                }}
                                className="btn-primary py-1 text-xs"
                              >
                                Approve
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="card-surface overflow-x-auto p-6">
                  <h2 className="mb-4 text-lg font-bold">Registered Customers ({customers.length})</h2>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DDD1] text-[#77716A]">
                        <th className="py-2 pr-4">Name</th>
                        <th className="py-2 pr-4">Email</th>
                        <th className="py-2 pr-4">Phone</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map((c) => (
                        <tr key={c.id} className="border-b border-[#E5DDD1]/60">
                          <td className="py-2.5 pr-4 font-semibold">{c.fullName}</td>
                          <td className="py-2.5 pr-4">{c.email}</td>
                          <td className="py-2.5 pr-4">{c.phone}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'pricing' && (
              <div className="card-surface space-y-4 p-6">
                <h2 className="text-lg font-bold">Configurable Fare Rules</h2>
                <div className="space-y-4">
                  {fareRules.map((rule, idx) => (
                    <div
                      key={rule.subType}
                      className="grid items-end gap-3 rounded-md border border-[#E5DDD1] bg-[#F5F0E6] p-4 sm:grid-cols-7"
                    >
                      <div className="font-bold text-[#242321]">{rule.subType}</div>
                      {(
                        [
                          ['baseFare', 'Base'],
                          ['perKmRate', 'Per Km'],
                          ['perMinuteRate', 'Per Min'],
                          ['bookingFee', 'Fee'],
                          ['minimumFare', 'Min Fare'],
                        ] as const
                      ).map(([field, label]) => (
                        <div key={field}>
                          <label className="mb-1 block text-[10px] font-semibold uppercase text-[#77716A]">
                            {label}
                          </label>
                          <input
                            type="number"
                            step="0.5"
                            value={rule[field]}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setFareRules((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r))
                              );
                            }}
                            className="input-field py-1.5 text-xs"
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleSaveFareRule(rule)}
                        className="btn-primary py-2 text-xs"
                      >
                        Save
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'safety' && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="card-surface p-6">
                  <h2 className="mb-4 text-lg font-bold">SOS Events ({sosEvents.length})</h2>
                  <div className="space-y-3">
                    {sosEvents.map((s) => (
                      <div key={s.id} className="rounded border border-[#E5DDD1] p-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold">{s.bookingCode}</span>
                          <span className="font-semibold text-[#C65D35]">{s.status}</span>
                        </div>
                        <p className="mt-1 text-[#77716A]">{s.notes}</p>
                        {s.status !== 'RESOLVED' && (
                          <button
                            type="button"
                            onClick={async () => {
                              await api.updateAdminSosStatus(s.id, 'RESOLVED');
                              loadAll();
                            }}
                            className="btn-secondary mt-2 py-1 text-xs"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card-surface p-6">
                  <h2 className="mb-4 text-lg font-bold">Lost Item Reports ({lostItems.length})</h2>
                  <div className="space-y-3">
                    {lostItems.map((l) => (
                      <div key={l.id} className="rounded border border-[#E5DDD1] p-3 text-xs">
                        <p className="font-bold">
                          {l.bookingCode} | {l.status}
                        </p>
                        <p className="mt-1">{l.itemDescription}</p>
                        <p className="mt-1 text-[#77716A]">Contact: {l.contactPhone}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'audit' && (
              <div className="card-surface overflow-x-auto p-6">
                <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
                  <FileText className="h-5 w-5 text-[#E87532]" />
                  Audit Logs
                </h2>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5DDD1] text-[#77716A]">
                      <th className="py-2 pr-4">Time</th>
                      <th className="py-2 pr-4">Actor</th>
                      <th className="py-2 pr-4">Action</th>
                      <th className="py-2 pr-4">Entity</th>
                      <th className="py-2 pr-4">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((a) => (
                      <tr key={a.id} className="border-b border-[#E5DDD1]/60">
                        <td className="py-2 pr-4">{new Date(a.createdAt).toLocaleString()}</td>
                        <td className="py-2 pr-4">{a.actorEmail}</td>
                        <td className="py-2 pr-4 font-semibold">{a.action}</td>
                        <td className="py-2 pr-4">
                          {a.entityType} #{a.entityId}
                        </td>
                        <td className="py-2 pr-4 text-[#77716A]">{a.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};
