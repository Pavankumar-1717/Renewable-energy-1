import { Download, Database, Server, Layers, Terminal } from 'lucide-react';

export function SpringBootExportView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <p className="text-xs font-medium text-emerald-800">
            Java 17 · Spring Boot 3 · Thymeleaf · Bootstrap 5 · MySQL · Maven
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            Complete Java Spring Boot & MySQL Project Package
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Because this live web preview container runs Node.js, the complete Java 17 / Spring Boot
            / Spring Security / Spring Data JPA / Thymeleaf / MySQL / Maven codebase is packaged in{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              spring-boot-portal/
            </code>{' '}
            and ready to download, run locally with Maven, or deploy with Docker.
          </p>
        </div>

        <a
          href="/api/export-spring-boot"
          className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 w-fit"
        >
          <Download className="w-4 h-4" />
          Download Maven Project (.zip)
        </a>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <Server className="w-5 h-5 text-emerald-800" />
          <h2 className="text-lg font-bold text-slate-900">Spring Boot Architecture</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Clean layered packages under <code className="font-mono text-xs">com.community.portal</code>:
            entities, Spring Data JPA repositories, BCrypt Spring Security configuration, service layer,
            and MVC + REST controllers.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <Database className="w-5 h-5 text-emerald-800" />
          <h2 className="text-lg font-bold text-slate-900">MySQL Schema & Sample Data</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Includes relational <code className="font-mono text-xs">schema.sql</code> and{' '}
            <code className="font-mono text-xs">data.sql</code> covering users, roles, profiles,
            energy records, articles, projects, proposals, events, registrations, complaints, news,
            notifications, quiz questions, and green points.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <Layers className="w-5 h-5 text-emerald-800" />
          <h2 className="text-lg font-bold text-slate-900">Thymeleaf + Bootstrap 5 UI</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Responsive server-rendered Thymeleaf templates with Bootstrap 5, JavaScript calculators,
            role-aware navbar, user dashboard, and admin management console.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-emerald-800" />
          <h2 className="text-xl font-bold text-slate-900">Local Setup, Docker & GitHub Commands</h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 text-xs font-mono">
          <div className="bg-slate-950 text-slate-100 rounded-lg p-5 space-y-2 overflow-x-auto">
            <p className="text-emerald-400 font-semibold"># 1. Configure MySQL & Run with Maven</p>
            <p>export DB_URL=jdbc:mysql://localhost:3306/community_energy</p>
            <p>export DB_USERNAME=root</p>
            <p>export DB_PASSWORD=your_mysql_password</p>
            <p>mvn clean spring-boot:run</p>
          </div>

          <div className="bg-slate-950 text-slate-100 rounded-lg p-5 space-y-2 overflow-x-auto">
            <p className="text-emerald-400 font-semibold"># 2. Build & Run with Docker / Push to GitHub</p>
            <p>docker build -t community-energy-portal .</p>
            <p>docker run -p 8080:8080 -e DB_URL=... community-energy-portal</p>
            <p>git init && git add . && git commit -m &quot;Initial portal&quot;</p>
            <p>git push -u origin main</p>
          </div>
        </div>
      </div>
    </div>
  );
}
