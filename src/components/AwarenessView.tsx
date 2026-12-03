import { useState } from 'react';
import { Search, CheckCircle2, HelpCircle, BookOpen, Award } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { PortalImage } from './PortalImage';
import type { Article, AuthUser, QuizQuestion } from '../types/portal';

interface AwarenessViewProps {
  articles: Article[];
  quizQuestions: QuizQuestion[];
  currentUser: AuthUser | null;
  onUserUpdated: (user: AuthUser) => void;
  onOpenAuth: () => void;
}

type EnergyGuideKey = 'SOLAR' | 'WIND' | 'HYDRO' | 'BIOMASS' | 'GEOTHERMAL';

const ENERGY_GUIDES: Record<
  EnergyGuideKey,
  {
    label: string;
    howItWorks: string;
    diagramSteps: string[];
    advantages: string[];
    disadvantages: string[];
    environmentalImpact: string;
    image?: string;
  }
> = {
  SOLAR: {
    label: 'Solar Energy',
    howItWorks:
      'Photovoltaic (PV) panels contain doped silicon cells that absorb sunlight photons and release electrons, creating direct current (DC). A grid-tied or hybrid inverter converts DC into 230V AC power for home appliances, exporting surplus daytime units through a bidirectional net meter.',
    diagramSteps: ['Sunlight Photons', 'PV Array (DC)', 'Inverter (DC → AC)', 'Home Load & Net Meter'],
    advantages: [
      'Zero fuel cost after installation with 25-year panel performance warranties.',
      'Modular rooftop sizing (1 kW to 10+ kW) fits individual homes, hostels, and campuses.',
      'Peak generation coincides with daytime commercial and cooling electricity demand.',
    ],
    disadvantages: [
      'Generation drops on overcast monsoon days and ceases at night without battery storage.',
      'Requires unshaded south-facing roof space and periodic dust cleaning.',
    ],
    environmentalImpact:
      'Every 1 kW of rooftop solar generates roughly 1,400–1,500 kWh annually, offsetting around 1.15 tonnes of grid CO2 emissions per year.',
    image: '/src/assets/images/hero_solar_community_1796305305298.jpg',
  },
  WIND: {
    label: 'Wind Energy',
    howItWorks:
      'Moving air flows over aerodynamically shaped rotor blades, creating lift that rotates the main shaft. A gearbox or direct-drive permanent-magnet generator converts mechanical torque into grid-synchronized AC electricity stepped up via a transformer.',
    diagramSteps: ['Wind Shear Flow', 'Airfoil Rotor Blades', 'Gearbox & Generator', 'Substation Grid'],
    advantages: [
      'Generates power both day and night whenever wind speeds exceed cut-in velocity (~3–4 m/s).',
      'Land beneath turbines can continue supporting agriculture or grazing.',
    ],
    disadvantages: [
      'Viable output requires sustained wind corridors; urban rooftop micro-wind underperforms due to turbulence.',
      'Higher upfront structural foundation and transmission interconnection costs.',
    ],
    environmentalImpact:
      'Utility wind farms produce electricity with negligible lifecycle water use and ~11 g CO2e/kWh compared to ~900+ g CO2e/kWh for coal power.',
    image: '/src/assets/images/energy_wind_turbines_1796305305627.jpg',
  },
  HYDRO: {
    label: 'Hydropower',
    howItWorks:
      'Flowing river or canal water drops from a higher elevation (head) through an intake channel and pressurized penstock pipe, spinning a hydraulic turbine coupled to an electric generator before returning cleanly downstream.',
    diagramSteps: ['Elevated Intake', 'Penstock Pipe', 'Hydro Turbine & Generator', 'Downstream Tailrace'],
    advantages: [
      'High capacity factor (50%–75%) offering predictable baseload renewable power.',
      'Small run-of-river and canal-drop micro-hydro systems avoid displacing large communities.',
    ],
    disadvantages: [
      'Strictly site-dependent on perennial stream flow and elevation drop.',
      'Seasonal drought or siltation can reduce output and require intake desilting.',
    ],
    environmentalImpact:
      'Run-of-river small hydro maintains natural river continuity when paired with fish screens and minimum ecological flow rules.',
    image: '/src/assets/images/energy_hydro_dam_1796305306122.jpg',
  },
  BIOMASS: {
    label: 'Biomass & Biogas',
    howItWorks:
      'Wet organic feedstocks (cattle dung, food waste, agricultural residues) enter an oxygen-free anaerobic digester where bacteria produce methane-rich biogas. Purified gas fuels clean cooking stoves or gas engines, while nutrient-dense digestate returns to farms as organic fertilizer.',
    diagramSteps: ['Organic Feedstock', 'Anaerobic Digester', 'Biogas Engine / Stove', 'Bio-Slurry Fertilizer'],
    advantages: [
      'Dispatchable on demand regardless of weather or sunlight.',
      'Solves agricultural waste burning and municipal organic landfill methane leaks simultaneously.',
    ],
    disadvantages: [
      'Requires consistent daily feedstock collection, sorting, and moisture management.',
      'Uncontrolled open biomass combustion creates particulate smoke if modern scrubbers are absent.',
    ],
    environmentalImpact:
      'Capturing methane in sealed digesters prevents a potent greenhouse gas from escaping while replacing firewood and LPG.',
    image: '/src/assets/images/energy_biomass_plant_1796305307348.jpg',
  },
  GEOTHERMAL: {
    label: 'Geothermal Energy',
    howItWorks:
      'Shallow ground-source heat pumps circulate fluid through buried pipes 3–100 meters deep, using stable earth temperatures to cool buildings efficiently in summer and warm them in winter. Deep hydrothermal fields tap natural underground steam to drive power turbines.',
    diagramSteps: ['Subsurface Heat Loop', 'Heat Exchanger', 'Compression / Turbine', 'Thermal Comfort / Power'],
    advantages: [
      '24/7 availability independent of weather, cloud cover, or seasonal wind.',
      'Ground-source heat pumps cut building HVAC electricity demand by 35%–50%.',
    ],
    disadvantages: [
      'Deep geothermal power plants are restricted to specific tectonic hot-spring belts.',
      'Borehole drilling adds upfront capital expenditure compared to standard split ACs.',
    ],
    environmentalImpact:
      'Closed-loop ground heat exchange uses zero fossil fuel on site and preserves surface land aesthetics.',
  },
};

const FAQS = [
  {
    q: 'Do solar panels generate electricity on cloudy or rainy days?',
    a: 'Yes, photovoltaic panels still produce 15%–35% of their rated output under diffuse daylight, though heavy monsoon clouds reduce daily yield compared to clear summer days.',
  },
  {
    q: 'Can I install rooftop solar if I live in an apartment building?',
    a: 'Yes. Group Housing Societies (GHS) and Residential Welfare Associations (RWAs) can install shared rooftop solar for lifts, corridor lights, and water pumps under PM Surya Ghar with ₹18,000/kW CFA support up to 500 kW.',
  },
  {
    q: 'How often do rooftop solar panels require maintenance?',
    a: 'Panels have no moving parts. Washing dust off panels with clean water every 2–4 weeks and verifying inverter status monthly keeps performance optimal.',
  },
  {
    q: 'What is the difference between off-grid and grid-tied solar?',
    a: 'Grid-tied systems export surplus power to the utility via net metering without expensive batteries, whereas off-grid systems store energy in batteries for areas without reliable grid supply.',
  },
];

export function AwarenessView({
  articles,
  quizQuestions,
  currentUser,
  onUserUpdated,
  onOpenAuth,
}: AwarenessViewProps) {
  const [selectedSource, setSelectedSource] = useState<EnergyGuideKey>('SOLAR');
  const [articleFilter, setArticleFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedArticleId, setExpandedArticleId] = useState<number | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Quiz state
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<{
    correctCount: number;
    totalQuestions: number;
    pointsAwarded: number;
    alreadyCompleted: boolean;
  } | null>(null);
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  const guide = ENERGY_GUIDES[selectedSource];

  const filteredArticles = articles.filter((a) => {
    const matchesType = articleFilter === 'ALL' || a.energyType === articleFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.content.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  async function handleQuizSubmit() {
    setQuizError(null);
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    if (Object.keys(answers).length < quizQuestions.length) {
      setQuizError('Please answer all quiz questions before submitting.');
      return;
    }
    setQuizSubmitting(true);
    try {
      const payload: Record<string, number> = {};
      for (const [k, v] of Object.entries(answers)) {
        payload[k] = v;
      }
      const res = await apiFetch<{
        correctCount: number;
        totalQuestions: number;
        pointsAwarded: number;
        alreadyCompleted: boolean;
        user: AuthUser;
      }>('/api/quiz/submit', {
        method: 'POST',
        body: JSON.stringify({ answers: payload }),
      });
      setQuizResult({
        correctCount: res.correctCount,
        totalQuestions: res.totalQuestions,
        pointsAwarded: res.pointsAwarded,
        alreadyCompleted: res.alreadyCompleted,
      });
      if (res.user) {
        onUserUpdated(res.user);
      }
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Could not grade quiz.');
    } finally {
      setQuizSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Header */}
      <div className="space-y-3 max-w-3xl">
        <p className="text-xs font-medium text-emerald-800">
          Renewable Energy Awareness Centre · Interactive Learning Hub
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
          How Clean Energy Systems Work & How Communities Save Power
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Explore technical operating principles, environmental trade-offs, curated reading guides,
          frequently asked questions, and test your knowledge in the Green Points quiz.
        </p>
      </div>

      {/* 5 Energy Source Deep-Dive Explorer */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {(Object.keys(ENERGY_GUIDES) as EnergyGuideKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedSource(key)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedSource === key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {ENERGY_GUIDES[key].label}
            </button>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="text-2xl font-bold text-slate-900">{guide.label}</h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{guide.howItWorks}</p>

              {/* Inline SVG Process Diagram */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5">
                <p className="text-xs font-semibold text-slate-600 mb-3">
                  Energy Conversion Flow Diagram
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {guide.diagramSteps.map((step, i) => (
                    <div
                      key={step}
                      className="bg-white border border-slate-200 rounded-lg p-3 space-y-1"
                    >
                      <span className="text-xs font-mono font-semibold text-emerald-800">
                        0{i + 1}.
                      </span>
                      <p className="text-xs font-semibold text-slate-900 leading-snug">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-lg">
                <p className="text-xs font-semibold text-emerald-900 mb-1">Environmental Benefit</p>
                <p className="text-sm text-emerald-950 leading-relaxed">{guide.environmentalImpact}</p>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              {guide.image ? (
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <PortalImage
                    src={guide.image}
                    alt={`${guide.label} installation`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[4/3] rounded-xl border border-slate-200 bg-gradient-to-br from-emerald-50 via-white to-slate-100 p-6 flex flex-col justify-center">
                  <svg viewBox="0 0 320 180" className="w-full h-40" aria-label="Geothermal loop diagram">
                    <rect x="20" y="25" width="280" height="45" rx="6" fill="#f1f5f9" stroke="#cbd5e1" />
                    <text x="160" y="52" textAnchor="middle" fontSize="12" fill="#0f172a" fontWeight="600">
                      Building Heat Pump Exchange Unit
                    </text>
                    <line x1="20" y1="88" x2="300" y2="88" stroke="#15803d" strokeWidth="2" strokeDasharray="4 4" />
                    <path
                      d="M110 70 L110 150 Q160 172 210 150 L210 70"
                      fill="none"
                      stroke="#15803d"
                      strokeWidth="4"
                    />
                    <text x="160" y="128" textAnchor="middle" fontSize="11" fill="#166534" fontWeight="600">
                      Subsurface Earth Loop (~18°C–24°C)
                    </text>
                  </svg>
                </div>
              )}

              <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4 pt-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-2">Key Advantages</h3>
                  <ul className="space-y-1.5 text-sm text-slate-600">
                    {guide.advantages.map((adv) => (
                      <li key={adv} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{adv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-2">Practical Constraints</h3>
                  <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
                    {guide.disadvantages.map((dis) => (
                      <li key={dis}>{dis}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Articles & Tutorials Library */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-800" />
            <h2 className="text-2xl font-bold text-slate-900">Articles & Tutorials</h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 w-full sm:w-60"
              />
            </div>

            <select
              value={articleFilter}
              onChange={(e) => setArticleFilter(e.target.value)}
              aria-label="Filter articles by topic"
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="ALL">All Topics</option>
              <option value="SOLAR">Solar</option>
              <option value="WIND">Wind</option>
              <option value="HYDRO">Hydropower</option>
              <option value="BIOMASS">Biomass</option>
              <option value="GEOTHERMAL">Geothermal</option>
              <option value="CONSERVATION">Conservation</option>
            </select>
          </div>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
            No articles matched your current filter. Clear the search box to browse all guides.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => {
              const expanded = expandedArticleId === article.id;
              return (
                <article
                  key={article.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-emerald-800">{article.energyType}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{article.readingMinutes} min read</span>
                    </p>
                    <h3 className="text-lg font-bold text-slate-900 leading-snug">{article.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {expanded ? article.content : article.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 truncate max-w-[180px]">{article.authorName}</span>
                    <button
                      type="button"
                      onClick={() => setExpandedArticleId(expanded ? null : article.id)}
                      className="font-semibold text-emerald-800 hover:underline whitespace-nowrap shrink-0"
                    >
                      {expanded ? 'Show Summary' : 'Read Full Guide'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive Quiz & FAQs */}
      <section className="grid lg:grid-cols-12 gap-8">
        {/* Quiz */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-800" />
                <h2 className="text-xl font-bold text-slate-900">Renewable Energy Knowledge Quiz</h2>
              </div>
              <p className="text-sm text-slate-600">
                Complete all {quizQuestions.length} questions to earn Green Points toward the community leaderboard.
              </p>
            </div>
          </div>

          {quizError && (
            <div className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg">
              {quizError}
            </div>
          )}

          {quizResult && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg space-y-1">
              <p className="text-sm font-bold text-emerald-950">
                Score: {quizResult.correctCount} / {quizResult.totalQuestions} correct
              </p>
              <p className="text-xs text-emerald-900">
                {quizResult.pointsAwarded > 0
                  ? `You earned +${quizResult.pointsAwarded} Green Points!`
                  : quizResult.alreadyCompleted
                  ? 'You have already claimed your completion points for this quiz.'
                  : 'Review the explanations below and try again.'}
              </p>
            </div>
          )}

          <div className="space-y-6">
            {quizQuestions.map((q, idx) => (
              <div key={q.id} className="space-y-2.5 pb-5 border-b border-slate-100 last:border-0">
                <p className="text-xs text-slate-500">
                  Question {idx + 1} · {q.topic} ·{' '}
                  <span className="font-mono tabular-nums">{q.pointsValue} pts</span>
                </p>
                <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    const showOutcome = quizResult !== null;
                    const isCorrect = q.correctIndex === optIdx;
                    return (
                      <label
                        key={opt}
                        className={`flex items-center gap-3 p-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                          showOutcome && isCorrect
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                            : showOutcome && selected && !isCorrect
                            ? 'border-red-400 bg-red-50 text-red-900'
                            : selected
                            ? 'border-emerald-700 bg-emerald-50/50 text-slate-900'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`quiz-${q.id}`}
                          checked={selected}
                          onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className="accent-emerald-800"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
                {quizResult && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-md">
                    {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleQuizSubmit}
            disabled={quizSubmitting}
            className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
          >
            {currentUser
              ? quizSubmitting
                ? 'Grading Quiz...'
                : 'Submit Quiz Answers'
              : 'Sign In to Submit & Claim Points'}
          </button>
        </div>

        {/* FAQs Accordion */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-800" />
            <h2 className="text-xl font-bold text-slate-900">Frequently Asked Questions</h2>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {FAQS.map((faq, idx) => {
              const open = openFaqIndex === idx;
              return (
                <div key={faq.q} className="p-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(open ? null : idx)}
                    className="w-full text-left flex items-start justify-between gap-4"
                  >
                    <span className="text-sm font-semibold text-slate-900">{faq.q}</span>
                    <span className="text-xs font-mono text-emerald-800 shrink-0">
                      {open ? '−' : '+'}
                    </span>
                  </button>
                  {open && (
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
