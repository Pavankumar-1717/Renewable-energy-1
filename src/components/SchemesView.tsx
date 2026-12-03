import { ExternalLink, CheckCircle2, FileText } from 'lucide-react';

export function SchemesView() {
  const subsidyRows = [
    {
      consumption: '0 – 150 Units / month',
      capacity: '1 kW to 2 kW',
      subsidy: '₹30,000 to ₹60,000',
    },
    {
      consumption: '150 – 300 Units / month',
      capacity: '2 kW to 3 kW',
      subsidy: '₹60,000 to ₹78,000',
    },
    {
      consumption: 'Above 300 Units / month',
      capacity: '3 kW or higher',
      subsidy: 'Capped at ₹78,000 (for ≥3 kW)',
    },
    {
      consumption: 'Group Housing Societies / RWAs',
      capacity: 'Common facilities up to 500 kW',
      subsidy: '₹18,000 per kW',
    },
  ];

  const eligibility = [
    'Applicant must be an Indian citizen owning a residential house or roof space suitable for solar panels.',
    'Must hold an active, valid residential electricity connection from the local DISCOM.',
    'Household must not have availed any previous central or state rooftop solar subsidy.',
    'Proposed solar plant capacity cannot exceed the consumer connection sanctioned load (load enhancement must be processed first if needed).',
  ];

  const documents = [
    'Aadhaar Card linked with an active mobile number for OTP verification.',
    'Latest Electricity Bill (applicant name should match Aadhaar and bank details).',
    'Property ownership proof (tax receipt, registry papers, or allotment letter as required by DISCOM).',
    'Cancelled cheque or bank passbook copy in the applicant’s name for Direct Benefit Transfer (DBT).',
    'PAN Card (if applying for subsidized solar loans via partner banks) and passport photograph.',
  ];

  const steps = [
    'Register on the official portal pmsuryaghar.gov.in by selecting your State, Electricity Distribution Company (DISCOM), Consumer Account Number, mobile number, and email.',
    'Sign in with your consumer number and mobile number to submit the residential rooftop solar application.',
    'Wait for technical feasibility approval from your local DISCOM.',
    'Get the solar plant installed strictly through a registered vendor empanelled under the PM Surya Ghar portal.',
    'Submit plant installation details, generation meter specifications, and the Joint Inspection Report (JIR) on the portal.',
    'Once DISCOM inspection completes and the commissioning certificate is issued, the CFA subsidy is credited directly to your bank account.',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <p className="text-xs font-medium text-emerald-800">
            Government of India · Ministry of New and Renewable Energy (MNRE)
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            PM Surya Ghar: Muft Bijli Yojana & Rooftop Solar Subsidies
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Verified subsidy structure, eligibility rules, document checklist, and step-by-step
            application procedure sourced directly from official Indian government portals.
          </p>
        </div>

        <a
          href="https://pmsuryaghar.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 w-fit"
        >
          Visit Official Portal (pmsuryaghar.gov.in)
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      {/* Subsidy Structure Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-900">
            Central Financial Assistance (CFA) Subsidy Structure
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Official residential rooftop subsidy slabs administered through pmsuryaghar.gov.in
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-6">Average Monthly Consumption / Category</th>
                <th className="py-3.5 px-6">Suitable Rooftop Solar Capacity</th>
                <th className="py-3.5 px-6 text-right">Official Subsidy Support (CFA)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {subsidyRows.map((row) => (
                <tr key={row.consumption} className="hover:bg-slate-50/60">
                  <td className="py-4 px-6 font-medium text-slate-900">{row.consumption}</td>
                  <td className="py-4 px-6 text-slate-600 font-mono tabular-nums">{row.capacity}</td>
                  <td className="py-4 px-6 text-right font-mono font-bold text-emerald-800 tabular-nums">
                    {row.subsidy}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Eligibility & Required Documents */}
      <section className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Eligibility Criteria</h2>
          <ul className="space-y-3 text-sm text-slate-700">
            {eligibility.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-800" />
            <h2 className="text-xl font-bold text-slate-900">Required Documents Checklist</h2>
          </div>
          <ul className="space-y-3 text-sm text-slate-700">
            {documents.map((doc) => (
              <li key={doc} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{doc}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Step-by-Step Procedure + Official Reference Links */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <h2 className="text-xl font-bold text-slate-900">Official 6-Step Application Procedure</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {steps.map((step, index) => (
            <div key={step} className="space-y-1.5">
              <p className="text-xs font-mono font-semibold text-emerald-800">0{index + 1}.</p>
              <p className="text-sm text-slate-700 leading-relaxed">{step}</p>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center gap-6 text-sm">
          <span className="font-semibold text-slate-900">Official Government Sources:</span>
          <a
            href="https://pmsuryaghar.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-emerald-800 font-medium hover:underline"
          >
            PM Surya Ghar Portal <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://mnre.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-emerald-800 font-medium hover:underline"
          >
            Ministry of New & Renewable Energy (MNRE) <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://www.myscheme.gov.in/schemes/pmsgmb"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-emerald-800 font-medium hover:underline"
          >
            MyScheme Government Directory <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
