import { ArrowRight, Sun, Wind, Droplets, Sprout } from 'lucide-react';
import { PortalImage } from './PortalImage';
import type { PortalSection } from './TopBar';
import type { AuthUser, CommunityEvent, CommunityProject, NewsItem, PortalStats } from '../types/portal';

interface HomeViewProps {
  stats: PortalStats | null;
  projects: CommunityProject[];
  events: CommunityEvent[];
  news: NewsItem[];
  currentUser: AuthUser | null;
  onNavigate: (section: PortalSection) => void;
  onOpenAuth: (mode: 'login' | 'register' | 'admin') => void;
}

export function HomeView({
  stats,
  projects,
  events,
  news,
  currentUser,
  onNavigate,
  onOpenAuth,
}: HomeViewProps) {
  const highlights = [
    {
      title: 'Solar Photovoltaic',
      summary: 'Convert rooftop sunlight into clean electricity with net-metering credit and PM Surya Ghar subsidies.',
      metric: '4–5.5 peak sun hrs/day',
      image: '/src/assets/images/hero_solar_community_1796305305298.jpg',
      icon: Sun,
    },
    {
      title: 'Wind Power',
      summary: 'Harness aerodynamic blade lift across coastal corridors and open ridges for high-yield clean generation.',
      metric: 'Power scales as v³',
      image: '/src/assets/images/energy_wind_turbines_1796305305627.jpg',
      icon: Wind,
    },
    {
      title: 'Small Hydropower',
      summary: 'Run-of-river canal drops and stream turbines supply steady baseload renewable electricity.',
      metric: '50%–75% capacity factor',
      image: '/src/assets/images/energy_hydro_dam_1796305306122.jpg',
      icon: Droplets,
    },
    {
      title: 'Biomass & Biogas',
      summary: 'Anaerobic digesters turn organic waste into methane fuel and nutrient-rich agricultural bio-slurry.',
      metric: 'Zero-waste circular loop',
      image: '/src/assets/images/energy_biomass_plant_1796305307348.jpg',
      icon: Sprout,
    },
  ];

  const conservationTips = [
    {
      index: '01.',
      title: 'Set Air Conditioners to 24°C–25°C',
      detail: 'Raising thermostat setpoints from 18°C to 24°C reduces compressor electricity draw by roughly 20%–24% without sacrificing thermal comfort.',
    },
    {
      index: '02.',
      title: 'Upgrade Ceiling Fans to 28W BLDC Motors',
      detail: 'Brushless DC ceiling fans consume ~28W instead of 70W–75W in older induction fans, cutting summer cooling bills significantly.',
    },
    {
      index: '03.',
      title: 'Eliminate Standby Phantom Loads',
      detail: 'Use switched power strips for entertainment consoles, printers, and chargers to prevent continuous 5%–8% idle wall draw.',
    },
    {
      index: '04.',
      title: 'Shift Heavy Appliances to Midday Hours',
      detail: 'Running washing machines and water pumps between 10:00 AM and 3:00 PM aligns demand directly with peak solar generation.',
    },
  ];

  const upcomingEvents = events.filter((e) => !e.isPast).slice(0, 3);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Split Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="text-xs font-medium text-emerald-800 tracking-wide">
                  Community Clean Energy Initiative · Residential & Campus Portal
                </p>
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1] text-balance">
                  Community Renewable Energy Awareness & Management Portal
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                  Measure household electricity expenses, estimate rooftop solar capacity and verified
                  PM Surya Ghar subsidies, volunteer on neighborhood clean-energy projects, and share
                  actionable feedback with local coordinators.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('calculators')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Open Solar & Bill Calculator
                  <ArrowRight className="w-4 h-4" />
                </button>
                {!currentUser ? (
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="inline-flex items-center px-5 py-3 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Join Community
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="inline-flex items-center px-5 py-3 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    View My Dashboard
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-72 sm:h-96 lg:h-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <PortalImage
                  src="/src/assets/images/hero_solar_community_1796305305298.jpg"
                  alt="Community residential buildings and campus roofs equipped with monocrystalline solar panels"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Live Community Metrics Strip */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs font-medium text-slate-500">Installed Community Capacity</p>
              <p className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                {stats ? `${stats.totalInstalledKw} kW` : '37.0 kW'}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Across active local projects</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Active Community Projects</p>
              <p className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                {stats ? stats.totalProjects : projects.length}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Solar, lighting, pumping & audits</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Upcoming Workshops & Drives</p>
              <p className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                {stats ? stats.totalEvents : upcomingEvents.length}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Open for resident registration</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Registered Members</p>
              <p className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                {stats ? stats.totalUsers : 0}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Tracking bills & green points</p>
            </div>
          </div>
        </div>
      </section>

      {/* Renewable Energy Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              Core Renewable Energy Technologies
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Explore how solar, wind, small hydropower, and biomass work—plus practical suitability for
              households and neighborhoods.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('awareness')}
            className="text-sm font-semibold text-emerald-800 hover:underline whitespace-nowrap shrink-0"
          >
            Open Awareness Centre →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                onClick={() => onNavigate('awareness')}
                className="group cursor-pointer bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-emerald-700/60 transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <PortalImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-medium text-emerald-800">{item.metric}</span>
                      <Icon className="w-4 h-4 text-emerald-700" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Benefits + Energy Conservation Tips */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 grid lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              Why Communities Adopt Clean Energy Together
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Transitioning from fossil-heavy grid electricity to distributed renewables lowers monthly
              household expenses, cuts local air pollution, and strengthens neighborhood energy resilience.
            </p>
            <dl className="space-y-3 pt-2 border-t border-slate-200 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-600">Grid carbon factor (India CEA avg.)</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">~0.82 kg CO2/kWh</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-600">Typical rooftop solar panel life</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">25 years</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-600">Residential PM Surya Ghar cap</dt>
                <dd className="font-mono font-semibold text-emerald-800 tabular-nums">Up to ₹78,000</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => onNavigate('schemes')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline"
            >
              Review Official Scheme Details →
            </button>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
            {conservationTips.map((tip) => (
              <div key={tip.index} className="space-y-1.5">
                <p className="text-xs font-mono font-semibold text-emerald-800">{tip.index}</p>
                <h3 className="text-base font-bold text-slate-900">{tip.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{tip.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Community Activities & Updates */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Active Community Projects</h2>
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="text-xs font-semibold text-emerald-800 hover:underline"
            >
              View All Projects →
            </button>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {projects.slice(0, 3).map((project) => (
              <div key={project.id} className="p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                  <span>
                    {project.category} · {project.location}
                  </span>
                  <span className="font-mono font-semibold text-emerald-800 tabular-nums">
                    {project.progressPercent}% complete
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{project.title}</h3>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-700 rounded-full"
                    style={{ width: `${project.progressPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Upcoming Events & News</h2>
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="text-xs font-semibold text-emerald-800 hover:underline"
            >
              Register & Read More →
            </button>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {upcomingEvents.slice(0, 2).map((evt) => (
              <div key={evt.id} className="p-5 space-y-1.5">
                <p className="text-xs text-slate-500">
                  Event · <span className="font-mono tabular-nums">{evt.eventDate}</span> · {evt.location}
                </p>
                <h3 className="text-base font-bold text-slate-900">{evt.title}</h3>
                <p className="text-sm text-slate-600 line-clamp-2">{evt.description}</p>
              </div>
            ))}
            {news.slice(0, 1).map((item) => (
              <div key={item.id} className="p-5 space-y-1.5">
                <p className="text-xs text-slate-500">
                  {item.category} · {item.sourceLabel}
                </p>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 line-clamp-2">{item.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
