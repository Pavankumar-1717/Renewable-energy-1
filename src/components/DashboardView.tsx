import { useState, type FormEvent } from 'react';
import { Trash2, UserCheck, Lock, PlusCircle } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type {
  AuthUser,
  CommunityEvent,
  Complaint,
  EnergyRecord,
  PortalNotification,
  ProjectProposal,
} from '../types/portal';

interface DashboardViewProps {
  currentUser: AuthUser | null;
  energyRecords: EnergyRecord[];
  events: CommunityEvent[];
  proposals: ProjectProposal[];
  complaints: Complaint[];
  notifications: PortalNotification[];
  onOpenAuth: (mode?: 'login' | 'register' | 'admin') => void;
  onUserUpdated: (user: AuthUser) => void;
  onRefreshData: () => Promise<void>;
}

export function DashboardView({
  currentUser,
  energyRecords,
  events,
  proposals,
  complaints,
  notifications,
  onOpenAuth,
  onUserUpdated,
  onRefreshData,
}: DashboardViewProps) {
  const [billingMonth, setBillingMonth] = useState('2026-12');
  const [unitsKwh, setUnitsKwh] = useState('260');
  const [ratePerUnit, setRatePerUnit] = useState('7.5');
  const [notes, setNotes] = useState('');
  const [submittingLog, setSubmittingLog] = useState(false);

  // Profile fields
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.profile.phone || '');
  const [city, setCity] = useState(currentUser?.profile.city || 'Pune');
  const [address, setAddress] = useState(currentUser?.profile.address || '');
  const [householdSize, setHouseholdSize] = useState(
    String(currentUser?.profile.householdSize || 4)
  );
  const [rooftopAreaSqft, setRooftopAreaSqft] = useState(
    String(currentUser?.profile.rooftopAreaSqft || 450)
  );
  const [monthlyTargetKwh, setMonthlyTargetKwh] = useState(
    String(currentUser?.profile.monthlyTargetKwh || 220)
  );

  // Change password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-10 space-y-4">
          <h1 className="text-2xl font-bold text-slate-900">Resident Energy Dashboard</h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            Sign in or create a free resident account to log monthly electricity bills, estimate solar
            savings, track registered events, and manage your household profile.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-lg"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const latestRecord = energyRecords[0];
  const registeredEvents = events.filter((e) => e.userRegistrationType !== null);
  const upcomingEvents = events.filter((e) => !e.isPast);

  async function handleAddRecord(e: FormEvent) {
    e.preventDefault();
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSubmittingLog(true);
    try {
      const res = await apiFetch<{ pointsAwarded: number }>('/api/energy-records', {
        method: 'POST',
        body: JSON.stringify({
          billingMonth,
          unitsKwh: Number(unitsKwh),
          ratePerUnit: Number(ratePerUnit),
          notes,
        }),
      });
      setNotes('');
      setFeedbackMsg(`Monthly electricity reading logged (+${res.pointsAwarded} Green Points).`);
      await onRefreshData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to add record.');
    } finally {
      setSubmittingLog(false);
    }
  }

  async function handleDeleteRecord(id: number) {
    setFeedbackMsg(null);
    setErrorMsg(null);
    try {
      await apiFetch(`/api/energy-records/${id}`, { method: 'DELETE' });
      await onRefreshData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete record.');
    }
  }

  async function handleUpdateProfile(e: FormEvent) {
    e.preventDefault();
    setFeedbackMsg(null);
    setErrorMsg(null);
    try {
      const res = await apiFetch<{ user: AuthUser }>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name,
          phone,
          city,
          address,
          householdSize: Number(householdSize) || 4,
          rooftopAreaSqft: Number(rooftopAreaSqft) || 450,
          monthlyTargetKwh: Number(monthlyTargetKwh) || 220,
        }),
      });
      onUserUpdated(res.user);
      setFeedbackMsg('Profile details updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update profile.');
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setFeedbackMsg(null);
    setErrorMsg(null);
    try {
      const res = await apiFetch<{ message: string }>('/api/profile/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setFeedbackMsg(res.message);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Password change failed.');
    }
  }

  const chartRecords = [...energyRecords].slice(0, 6).reverse();
  const maxUnits = Math.max(100, ...chartRecords.map((r) => r.unitsKwh));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Welcome & KPI Strip */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-800">
              {currentUser.role} Account · {currentUser.profile.city}
            </p>
            <h1 className="text-3xl font-bold text-slate-900 mt-1">
              Welcome back, {currentUser.name}
            </h1>
          </div>
          <p className="text-sm text-slate-600 font-mono tabular-nums">
            Green Points Balance:{' '}
            <span className="font-bold text-emerald-800">{currentUser.points} pts</span>
          </p>
        </div>

        {feedbackMsg && (
          <div className="p-3.5 text-sm text-emerald-950 bg-emerald-50 border border-emerald-200 rounded-xl">
            {feedbackMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl">
            {errorMsg}
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Latest Monthly Consumption</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {latestRecord ? `${latestRecord.unitsKwh} kWh` : 'No logs yet'}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {latestRecord ? latestRecord.billingMonth : 'Log a bill below'}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Estimated Electricity Expense</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {latestRecord
                ? `₹${latestRecord.monthlyExpense.toLocaleString('en-IN')}`
                : '₹0'}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Based on latest logged tariff</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Potential Solar Offset</p>
            <p className="mt-1.5 text-2xl font-bold text-emerald-800 font-mono tabular-nums">
              {latestRecord
                ? `₹${latestRecord.estimatedSolarSavings.toLocaleString('en-IN')}`
                : '₹0'}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">~72% net-metered estimate</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Registered Events</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {registeredEvents.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {upcomingEvents.length} upcoming community events
            </p>
          </div>
        </div>
      </div>

      {/* Log Consumption + History & SVG Bar Chart */}
      <div className="grid lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleAddRecord}
          className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-800" />
            <h2 className="text-lg font-bold text-slate-900">Log Monthly Bill</h2>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Billing Month</label>
            <input
              type="month"
              required
              value={billingMonth}
              onChange={(e) => setBillingMonth(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Units (kWh)</label>
              <input
                type="number"
                required
                min={1}
                value={unitsKwh}
                onChange={(e) => setUnitsKwh(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Rate (₹/unit)</label>
              <input
                type="number"
                required
                min={1}
                step="0.25"
                value={ratePerUnit}
                onChange={(e) => setRatePerUnit(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Notes (optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Added BLDC fan in bedroom"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <button
            type="submit"
            disabled={submittingLog}
            className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg"
          >
            {submittingLog ? 'Saving...' : 'Save Monthly Reading (+10 pts)'}
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Consumption History & Trend</h2>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              Target: {currentUser.profile.monthlyTargetKwh} kWh/mo
            </span>
          </div>

          {chartRecords.length > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-end gap-4 h-36 pt-4">
                {chartRecords.map((rec) => {
                  const pct = Math.max(8, Math.round((rec.unitsKwh / maxUnits) * 100));
                  return (
                    <div key={rec.id} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[11px] font-mono tabular-nums text-slate-700">
                        {rec.unitsKwh}
                      </span>
                      <div
                        className="w-full max-w-[44px] bg-emerald-700 rounded-t-md transition-all"
                        style={{ height: `${pct}%` }}
                      />
                      <span className="text-[11px] font-mono tabular-nums text-slate-500">
                        {rec.billingMonth}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {energyRecords.length === 0 ? (
            <p className="text-sm text-slate-600 py-6 text-center">
              No electricity records logged yet. Enter your first monthly meter reading on the left.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 pr-4">Month</th>
                    <th className="py-2.5 pr-4 text-right">Units</th>
                    <th className="py-2.5 pr-4 text-right">Bill (₹)</th>
                    <th className="py-2.5 pr-4 text-right">Est. Solar Save</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {energyRecords.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 pr-4 font-mono tabular-nums font-medium">{r.billingMonth}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{r.unitsKwh} kWh</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">
                        ₹{r.monthlyExpense.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-emerald-800">
                        ₹{r.estimatedSolarSavings.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(r.id)}
                          className="p-1.5 text-slate-400 hover:text-red-700 rounded"
                          aria-label={`Delete ${r.billingMonth} record`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Announcements + My Events & Activity */}
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">My Registered Events & Submissions</h2>
          <div className="space-y-3 text-sm">
            <p className="text-xs font-semibold text-slate-500">Registered Events</p>
            {registeredEvents.length === 0 ? (
              <p className="text-xs text-slate-500">No upcoming event registrations yet.</p>
            ) : (
              registeredEvents.map((e) => (
                <div key={e.id} className="flex justify-between gap-3 py-2 border-b border-slate-100">
                  <span className="font-medium text-slate-900">{e.title}</span>
                  <span className="text-xs font-mono text-emerald-800 shrink-0">
                    {e.eventDate} · {e.userRegistrationType}
                  </span>
                </div>
              ))
            )}

            <p className="text-xs font-semibold text-slate-500 pt-2">Recent Activity Summary</p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-500 block">Project Proposals</span>
                <span className="text-lg font-bold font-mono tabular-nums text-slate-900">
                  {proposals.length}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-500 block">Complaints / Feedback</span>
                <span className="text-lg font-bold font-mono tabular-nums text-slate-900">
                  {complaints.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Community Announcements</h2>
          <div className="divide-y divide-slate-100">
            {notifications.slice(0, 4).map((n) => (
              <div key={n.id} className="py-3 space-y-1">
                <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Profile & Change Password */}
      <div className="grid lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleUpdateProfile}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-emerald-800" />
            <h2 className="text-lg font-bold text-slate-900">Edit Household Profile</h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">City / Ward</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Household Size</label>
              <input
                type="number"
                min={1}
                value={householdSize}
                onChange={(e) => setHouseholdSize(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Rooftop Area (sq ft)
              </label>
              <input
                type="number"
                min={0}
                value={rooftopAreaSqft}
                onChange={(e) => setRooftopAreaSqft(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Monthly Target (kWh)
              </label>
              <input
                type="number"
                min={10}
                value={monthlyTargetKwh}
                onChange={(e) => setMonthlyTargetKwh(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg"
          >
            Save Profile Changes
          </button>
        </form>

        <form
          onSubmit={handleChangePassword}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-800" />
            <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
