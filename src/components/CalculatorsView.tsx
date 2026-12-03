import { useState } from 'react';
import { Zap, Sun, Leaf, Info, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { AuthUser, EnergyRecord } from '../types/portal';

interface CalculatorsViewProps {
  currentUser: AuthUser | null;
  onRecordSaved: (record: EnergyRecord, pointsAwarded: number) => void;
  onOpenAuth: () => void;
}

type CalcTab = 'electricity' | 'solar' | 'carbon';

function calculatePmSuryaGharSubsidy(kw: number): number {
  if (kw <= 0) return 0;
  if (kw <= 2) return Math.round(kw * 30000);
  if (kw < 3) return Math.round(60000 + (kw - 2) * 18000);
  return 78000;
}

export function CalculatorsView({ currentUser, onRecordSaved, onOpenAuth }: CalculatorsViewProps) {
  const [activeTab, setActiveTab] = useState<CalcTab>('electricity');

  // 1. Electricity Consumption Calculator
  const [monthlyUnits, setMonthlyUnits] = useState('280');
  const [tariffRate, setTariffRate] = useState('7.5');
  const [billingMonth, setBillingMonth] = useState('2026-12');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const unitsNum = Math.max(0, Number(monthlyUnits) || 0);
  const rateNum = Math.max(0, Number(tariffRate) || 0);
  const monthlyExpense = unitsNum * rateNum;
  const yearlyExpense = monthlyExpense * 12;
  const yearlyUnits = unitsNum * 12;
  const monthlyCo2Kg = unitsNum * 0.82;

  const billSuggestions: string[] = [];
  if (unitsNum > 300) {
    billSuggestions.push(
      'Your consumption exceeds 300 units/month—a 3 kW rooftop solar system qualifies for the maximum ₹78,000 residential CFA subsidy under PM Surya Ghar.'
    );
  } else if (unitsNum > 150) {
    billSuggestions.push(
      'For 150–300 units/month, a 2 kW–3 kW rooftop solar plant typically offsets most daytime and net-metered household demand.'
    );
  } else {
    billSuggestions.push(
      'With consumption under 150 units/month, a 1 kW–2 kW system paired with LED and BLDC fan efficiency covers baseline usage.'
    );
  }
  billSuggestions.push(
    'Setting air conditioners to 24°C–25°C and replacing induction ceiling fans with 28W BLDC models typically lowers bills by 15%–22%.'
  );

  async function handleSaveToLog() {
    setSaveMessage(null);
    setSaveError(null);
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    if (unitsNum <= 0 || rateNum <= 0) {
      setSaveError('Please enter positive electricity units and tariff rate.');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch<{ record: EnergyRecord; pointsAwarded: number }>(
        '/api/energy-records',
        {
          method: 'POST',
          body: JSON.stringify({
            billingMonth,
            unitsKwh: unitsNum,
            ratePerUnit: rateNum,
            notes: 'Saved from Electricity Consumption Calculator',
          }),
        }
      );
      onRecordSaved(res.record, res.pointsAwarded);
      setSaveMessage(
        `Saved ${billingMonth} consumption to your dashboard (+${res.pointsAwarded} Green Points).`
      );
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save consumption log.');
    } finally {
      setSaving(false);
    }
  }

  // 2. Solar Energy Calculator
  const [solarUnits, setSolarUnits] = useState('320');
  const [rooftopSqft, setRooftopSqft] = useState('400');
  const [sunlightHours, setSunlightHours] = useState('5.0');
  const [solarTariff, setSolarTariff] = useState('7.5');

  const sUnits = Math.max(0, Number(solarUnits) || 0);
  const sRoof = Math.max(0, Number(rooftopSqft) || 0);
  const sSun = Math.max(1, Math.min(8, Number(sunlightHours) || 5));
  const sTariff = Math.max(0, Number(solarTariff) || 0);

  // Approx 1 kW generates ~ (sunlightHours * 30 * 0.78 performance ratio) kWh/month, requires ~100 sq ft
  const monthlyKwhPerKw = sSun * 30 * 0.78;
  const kwNeededForLoad = sUnits / monthlyKwhPerKw;
  const maxKwByRoof = sRoof / 100;
  const recommendedKw = Math.max(
    0,
    Math.round(Math.min(kwNeededForLoad, maxKwByRoof) * 2) / 2
  );
  const approxCostPerKw = 58000; // typical residential benchmark ₹55k-62k/kW before subsidy
  const grossInstallationCost = recommendedKw * approxCostPerKw;
  const estimatedSubsidy = calculatePmSuryaGharSubsidy(recommendedKw);
  const netCost = Math.max(0, grossInstallationCost - estimatedSubsidy);
  const estMonthlyGeneration = recommendedKw * monthlyKwhPerKw;
  const estMonthlySavings = Math.min(sUnits, estMonthlyGeneration) * sTariff;
  const estYearlySavings = estMonthlySavings * 12;
  const paybackYears = estYearlySavings > 0 ? netCost / estYearlySavings : 0;

  // 3. Carbon Footprint Calculator
  const [cfKwh, setCfKwh] = useState('250');
  const [cfLpgCylinders, setCfLpgCylinders] = useState('1.0');
  const [cfVehicleKm, setCfVehicleKm] = useState('350');

  const annualElecCo2 = Math.max(0, Number(cfKwh) || 0) * 12 * 0.82; // kg
  const annualLpgCo2 = Math.max(0, Number(cfLpgCylinders) || 0) * 12 * 42.5; // ~42.5 kg CO2 per 14.2kg cylinder
  const annualTransportCo2 = Math.max(0, Number(cfVehicleKm) || 0) * 12 * 0.17; // avg passenger vehicle factor
  const totalAnnualCo2Tonnes = (annualElecCo2 + annualLpgCo2 + annualTransportCo2) / 1000;
  const treesEquivalent = Math.round((totalAnnualCo2Tonnes * 1000) / 21);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <p className="text-xs font-medium text-emerald-800">
          Interactive Calculators · Household Planning Tools
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
          Electricity, Rooftop Solar & Carbon Footprint Calculators
        </h1>
        <p className="text-base text-slate-600">
          Evaluate monthly electricity spending, size a rooftop photovoltaic system with indicative PM
          Surya Ghar subsidy support, and quantify household carbon emissions.
        </p>
      </div>

      {/* Segmented Calculator Switcher */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('electricity')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'electricity'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Zap className="w-4 h-4 text-emerald-700" />
          Electricity Consumption
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('solar')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'solar'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sun className="w-4 h-4 text-emerald-700" />
          Solar Savings & Payback
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('carbon')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'carbon'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Leaf className="w-4 h-4 text-emerald-700" />
          Carbon Footprint
        </button>
      </div>

      {/* Tab 1: Electricity Consumption Calculator */}
      {activeTab === 'electricity' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h2 className="text-xl font-bold text-slate-900">Enter Monthly Usage Details</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Monthly Electricity Consumption (Units / kWh)
                </label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={monthlyUnits}
                  onChange={(e) => setMonthlyUnits(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Electricity Rate per Unit (₹ / kWh)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.25"
                  value={tariffRate}
                  onChange={(e) => setTariffRate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Billing Month (for Dashboard Log)
                </label>
                <input
                  type="month"
                  value={billingMonth}
                  onChange={(e) => setBillingMonth(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            </div>

            {saveError && (
              <div className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg">
                {saveError}
              </div>
            )}
            {saveMessage && (
              <div className="p-3 text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg">
                {saveMessage}
              </div>
            )}

            <button
              type="button"
              onClick={handleSaveToLog}
              disabled={saving}
              className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
            >
              {currentUser
                ? saving
                  ? 'Saving to Dashboard...'
                  : 'Save Reading to My Dashboard (+10 pts)'
                : 'Sign In to Save Reading to Dashboard'}
            </button>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Calculated Consumption & Cost</h2>

            <div className="grid sm:grid-cols-2 gap-6 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs font-medium text-slate-500">Monthly Electricity Expense</p>
                <p className="mt-1 text-3xl font-bold text-slate-900 font-mono tabular-nums">
                  ₹{monthlyExpense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                  {unitsNum.toLocaleString()} kWh / month
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Yearly Electricity Expense</p>
                <p className="mt-1 text-3xl font-bold text-emerald-800 font-mono tabular-nums">
                  ₹{yearlyExpense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                  {yearlyUnits.toLocaleString()} kWh / year · ~{monthlyCo2Kg.toFixed(0)} kg CO2/mo
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Energy-Saving Recommendations</h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {billSuggestions.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Solar Energy Calculator */}
      {activeTab === 'solar' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Site & Consumption Inputs</h2>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Monthly Electricity Consumption (kWh / Units)
              </label>
              <input
                type="number"
                min={0}
                value={solarUnits}
                onChange={(e) => setSolarUnits(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Shadow-Free Rooftop Space (sq ft)
              </label>
              <input
                type="number"
                min={0}
                value={rooftopSqft}
                onChange={(e) => setRooftopSqft(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
              <p className="mt-1 text-xs text-slate-500">Approx. 100 sq ft per 1 kW solar array</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Avg. Peak Sunlight (hrs/day)
                </label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  step="0.2"
                  value={sunlightHours}
                  onChange={(e) => setSunlightHours(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Electricity Tariff (₹/unit)
                </label>
                <input
                  type="number"
                  min={1}
                  step="0.25"
                  value={solarTariff}
                  onChange={(e) => setSolarTariff(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-bold text-slate-900">Estimated Rooftop Solar Sizing</h2>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                Max roof fit: {maxKwByRoof.toFixed(1)} kW
              </span>
            </div>

            <div className="grid sm:grid-cols-3 gap-6 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Recommended Capacity</p>
                <p className="mt-1 text-3xl font-bold text-slate-900 font-mono tabular-nums">
                  {recommendedKw.toFixed(1)} kW
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Est. Monthly Generation</p>
                <p className="mt-1 text-3xl font-bold text-emerald-800 font-mono tabular-nums">
                  {Math.round(estMonthlyGeneration)} kWh
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Approx. Payback Period</p>
                <p className="mt-1 text-3xl font-bold text-slate-900 font-mono tabular-nums">
                  {paybackYears > 0 ? `${paybackYears.toFixed(1)} yrs` : '—'}
                </p>
              </div>
            </div>

            <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <dt className="text-slate-600">Approx. Gross System Cost</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  ₹{grossInstallationCost.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <dt className="text-slate-600">PM Surya Ghar CFA Subsidy (est.)</dt>
                <dd className="font-mono font-semibold text-emerald-800 tabular-nums">
                  − ₹{estimatedSubsidy.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <dt className="text-slate-600">Estimated Net Outlay</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  ₹{netCost.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <dt className="text-slate-600">Potential Monthly Savings</dt>
                <dd className="font-mono font-semibold text-emerald-800 tabular-nums">
                  ₹{Math.round(estMonthlySavings).toLocaleString('en-IN')} / mo
                </dd>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 sm:col-span-2">
                <dt className="text-slate-600">Potential Yearly Bill Savings</dt>
                <dd className="font-mono font-bold text-emerald-800 tabular-nums">
                  ₹{Math.round(estYearlySavings).toLocaleString('en-IN')} / year
                </dd>
              </div>
            </dl>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
              <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <p>
                Disclaimer: All solar capacity, generation, installation cost, and payback numbers are
                indicative estimates assuming a 0.78 system performance ratio and ~100 sq ft/kW. Actual
                output and subsidy eligibility depend on your geographic irradiance, rooftop shading,
                DISCOM tariff slabs, sanctioned load, and empanelled vendor quotation.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Carbon Footprint Calculator */}
      {activeTab === 'carbon' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Household Activity Inputs</h2>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Monthly Grid Electricity (kWh)
              </label>
              <input
                type="number"
                min={0}
                value={cfKwh}
                onChange={(e) => setCfKwh(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                LPG Cylinders Used per Month (14.2 kg)
              </label>
              <input
                type="number"
                min={0}
                step="0.2"
                value={cfLpgCylinders}
                onChange={(e) => setCfLpgCylinders(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Monthly Petrol / Diesel Commute (km)
              </label>
              <input
                type="number"
                min={0}
                value={cfVehicleKm}
                onChange={(e) => setCfVehicleKm(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Estimated Annual Carbon Footprint</h2>

            <div className="grid sm:grid-cols-2 gap-6 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Total Annual Emissions</p>
                <p className="mt-1 text-3xl font-bold text-slate-900 font-mono tabular-nums">
                  {totalAnnualCo2Tonnes.toFixed(2)} tonnes CO2e
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Tree Absorption Equivalent</p>
                <p className="mt-1 text-3xl font-bold text-emerald-800 font-mono tabular-nums">
                  {treesEquivalent} mature trees / yr
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Electricity share</span>
                <span className="font-mono font-semibold tabular-nums">
                  {(annualElecCo2 / 1000).toFixed(2)} t CO2e/yr
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Cooking LPG share</span>
                <span className="font-mono font-semibold tabular-nums">
                  {(annualLpgCo2 / 1000).toFixed(2)} t CO2e/yr
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Personal commute share</span>
                <span className="font-mono font-semibold tabular-nums">
                  {(annualTransportCo2 / 1000).toFixed(2)} t CO2e/yr
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
