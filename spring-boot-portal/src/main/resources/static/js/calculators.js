function calculateElectricity() {
  const units = Math.max(0, Number(document.getElementById('elecUnits').value) || 0);
  const rate = Math.max(0, Number(document.getElementById('elecRate').value) || 0);
  const monthly = units * rate;
  const yearly = monthly * 12;
  document.getElementById('elecOutput').innerHTML =
    `<strong>Monthly Expense:</strong> ₹${monthly.toFixed(0)}<br>` +
    `<strong>Yearly Expense:</strong> ₹${yearly.toFixed(0)}<br>` +
    `<strong>Yearly Usage:</strong> ${(units * 12).toFixed(0)} kWh`;
}

function calculateSolar() {
  const units = Math.max(0, Number(document.getElementById('solUnits').value) || 0);
  const area = Math.max(0, Number(document.getElementById('solArea').value) || 0);
  const sun = Math.max(1, Number(document.getElementById('solSun').value) || 5);
  const monthlyPerKw = sun * 30 * 0.78;
  const kw = Math.min(units / monthlyPerKw, area / 100);
  const roundedKw = Math.max(0, Math.round(kw * 2) / 2);
  const grossCost = roundedKw * 58000;
  const subsidy = roundedKw >= 3 ? 78000 : roundedKw <= 2 ? roundedKw * 30000 : 60000 + (roundedKw - 2) * 18000;
  const netCost = Math.max(0, grossCost - subsidy);
  const monthlyGen = roundedKw * monthlyPerKw;
  const yearlySavings = Math.min(units, monthlyGen) * 7.5 * 12;
  const payback = yearlySavings > 0 ? (netCost / yearlySavings).toFixed(1) : '—';
  document.getElementById('solOutput').innerHTML =
    `<strong>Estimated Capacity:</strong> ${roundedKw.toFixed(1)} kW<br>` +
    `<strong>Est. Monthly Generation:</strong> ${Math.round(monthlyGen)} kWh<br>` +
    `<strong>PM Surya Ghar Subsidy (est.):</strong> ₹${Math.round(subsidy).toLocaleString('en-IN')}<br>` +
    `<strong>Approx. Payback Period:</strong> ${payback} years`;
}

window.addEventListener('DOMContentLoaded', () => {
  calculateElectricity();
  calculateSolar();
});
