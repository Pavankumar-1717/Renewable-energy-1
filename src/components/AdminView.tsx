import { useEffect, useState, type FormEvent } from 'react';
import { ShieldCheck, Trash2, Users, BarChart3 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type {
  Article,
  AuthUser,
  CommunityEvent,
  CommunityProject,
  Complaint,
  NewsItem,
  PortalStats,
  ProjectProposal,
} from '../types/portal';

interface AdminViewProps {
  currentUser: AuthUser | null;
  stats: PortalStats | null;
  articles: Article[];
  projects: CommunityProject[];
  proposals: ProjectProposal[];
  events: CommunityEvent[];
  complaints: Complaint[];
  news: NewsItem[];
  onOpenAuth: (mode?: 'login' | 'register' | 'admin') => void;
  onRefreshData: () => Promise<void>;
}

type AdminTab = 'overview' | 'users' | 'articles' | 'projects' | 'events' | 'complaints' | 'news';

interface AdminOverviewData {
  users: Array<{
    id: number;
    name: string;
    email: string;
    role: string;
    active: number;
    city: string;
    points: number;
  }>;
  energyByCategory: Array<{ label: string; value: number }>;
  projectsByStatus: Array<{ label: string; value: number }>;
  complaintsByStatus: Array<{ label: string; value: number }>;
}

interface EventRegistrationRow {
  id: number;
  eventTitle: string;
  eventDate: string;
  userName: string;
  userEmail: string;
  registrationType: string;
  registeredAt: string;
}

export function AdminView({
  currentUser,
  stats,
  articles,
  projects,
  proposals,
  events,
  complaints,
  news,
  onOpenAuth,
  onRefreshData,
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [registrations, setRegistrations] = useState<EventRegistrationRow[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Article form
  const [artTitle, setArtTitle] = useState('');
  const [artType, setArtType] = useState('SOLAR');
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');

  // Project form
  const [projTitle, setProjTitle] = useState('');
  const [projCat, setProjCat] = useState('Rooftop Solar');
  const [projLoc, setProjLoc] = useState('');
  const [projKw, setProjKw] = useState('10');
  const [projDesc, setProjDesc] = useState('');

  // Event form
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCat, setEvtCat] = useState('Workshop');
  const [evtDate, setEvtDate] = useState('2027-01-20');
  const [evtTime, setEvtTime] = useState('10:30 AM – 01:00 PM');
  const [evtLoc, setEvtLoc] = useState('');
  const [evtCap, setEvtCap] = useState('80');
  const [evtDesc, setEvtDesc] = useState('');

  // News form
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCat, setNewsCat] = useState('Community Update');
  const [newsSource, setNewsSource] = useState('Portal Admin Desk');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsBody, setNewsBody] = useState('');

  // Inline responses for complaints
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});

  const isAdmin = currentUser?.role === 'ADMIN';

  async function loadAdminData() {
    if (!isAdmin) return;
    try {
      const [ov, regs] = await Promise.all([
        apiFetch<AdminOverviewData>('/api/admin/overview'),
        apiFetch<{ registrations: EventRegistrationRow[] }>('/api/admin/event-registrations'),
      ]);
      setOverview(ov);
      setRegistrations(regs.registrations);
    } catch {
      // handled gracefully
    }
  }

  useEffect(() => {
    loadAdminData();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <ShieldCheck className="w-10 h-10 text-emerald-800 mx-auto" />
          <h1 className="text-2xl font-bold text-slate-900">Administrator Console</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            This control panel is restricted to authorized portal administrators for managing users,
            projects, events, complaints, awareness articles, and portal analytics.
          </p>
          <button
            type="button"
            onClick={() => onOpenAuth('admin')}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg"
          >
            {currentUser ? 'Open Administrator Access' : 'Sign In / Claim First Admin'}
          </button>
        </div>
      </div>
    );
  }

  async function handleToggleUserActive(id: number, currentActive: boolean) {
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await apiFetch(`/api/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ active: !currentActive }),
      });
      setStatusMsg('User account status updated.');
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update user.');
    }
  }

  async function handleCreateArticle(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await apiFetch('/api/admin/articles', {
        method: 'POST',
        body: JSON.stringify({
          title: artTitle,
          energyType: artType,
          summary: artSummary,
          content: artContent,
        }),
      });
      setArtTitle('');
      setArtSummary('');
      setArtContent('');
      setStatusMsg('Awareness article published.');
      await onRefreshData();
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to add article.');
    }
  }

  async function handleDeleteArticle(id: number) {
    try {
      await apiFetch(`/api/admin/articles/${id}`, { method: 'DELETE' });
      await onRefreshData();
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete article.');
    }
  }

  async function handleCreateProject(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await apiFetch('/api/admin/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: projTitle,
          category: projCat,
          location: projLoc,
          capacityKw: Number(projKw) || 0,
          description: projDesc,
          status: 'PLANNING',
          progressPercent: 15,
        }),
      });
      setProjTitle('');
      setProjLoc('');
      setProjDesc('');
      setStatusMsg('New community project created.');
      await onRefreshData();
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create project.');
    }
  }

  async function handleUpdateProjectProgress(id: number, status: string, progressPercent: number) {
    try {
      await apiFetch(`/api/admin/projects/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status, progressPercent }),
      });
      setStatusMsg('Project progress updated.');
      await onRefreshData();
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update project.');
    }
  }

  async function handleReviewProposal(id: number, status: 'APPROVED' | 'REJECTED') {
    try {
      await apiFetch(`/api/admin/proposals/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status,
          adminNotes:
            status === 'APPROVED'
              ? 'Approved by coordinator and scheduled in Community Projects.'
              : 'Deferred for future budget cycle.',
        }),
      });
      setStatusMsg(`Proposal marked ${status}.`);
      await onRefreshData();
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to review proposal.');
    }
  }

  async function handleCreateEvent(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await apiFetch('/api/admin/events', {
        method: 'POST',
        body: JSON.stringify({
          title: evtTitle,
          category: evtCat,
          eventDate: evtDate,
          eventTime: evtTime,
          location: evtLoc,
          maxCapacity: Number(evtCap) || 60,
          description: evtDesc,
        }),
      });
      setEvtTitle('');
      setEvtLoc('');
      setEvtDesc('');
      setStatusMsg('Community event created and broadcast notification sent.');
      await onRefreshData();
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create event.');
    }
  }

  async function handleUpdateComplaint(id: number, status: 'OPEN' | 'IN_REVIEW' | 'RESOLVED') {
    try {
      await apiFetch(`/api/admin/complaints/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status,
          adminResponse:
            replyDrafts[id] || `Marked ${status.toLowerCase().replace('_', ' ')} by administrator.`,
        }),
      });
      setStatusMsg('Complaint status and response saved.');
      await onRefreshData();
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update complaint.');
    }
  }

  async function handlePublishNews(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await apiFetch('/api/admin/news', {
        method: 'POST',
        body: JSON.stringify({
          title: newsTitle,
          category: newsCat,
          sourceLabel: newsSource,
          summary: newsSummary,
          body: newsBody,
        }),
      });
      setNewsTitle('');
      setNewsSummary('');
      setNewsBody('');
      setStatusMsg('News bulletin published and announced.');
      await onRefreshData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to publish news.');
    }
  }

  async function handleDeleteNews(id: number) {
    await apiFetch(`/api/admin/news/${id}`, { method: 'DELETE' });
    await onRefreshData();
  }

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: 'Analytics' },
    { id: 'users', label: 'Users' },
    { id: 'articles', label: 'Articles' },
    { id: 'projects', label: 'Projects & Proposals' },
    { id: 'events', label: 'Events & Signups' },
    { id: 'complaints', label: 'Complaints' },
    { id: 'news', label: 'News' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-800">Role-Protected Operations Console</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">Portal Administrator Dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 text-sm text-emerald-950 bg-emerald-50 border border-emerald-200 rounded-xl">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl">
          {errorMsg}
        </div>
      )}

      {/* OVERVIEW & ANALYTICS */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Registered Users</p>
              <p className="mt-1 text-3xl font-bold font-mono tabular-nums text-slate-900">
                {stats?.totalUsers ?? 0}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Pending Proposals</p>
              <p className="mt-1 text-3xl font-bold font-mono tabular-nums text-amber-700">
                {stats?.pendingProposals ?? 0}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Open Complaints</p>
              <p className="mt-1 text-3xl font-bold font-mono tabular-nums text-red-700">
                {stats?.openComplaints ?? 0}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Event Registrations</p>
              <p className="mt-1 text-3xl font-bold font-mono tabular-nums text-emerald-800">
                {registrations.length}
              </p>
            </div>
          </div>

          {overview && (
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { title: 'Awareness Articles by Source', data: overview.energyByCategory },
                { title: 'Community Projects by Status', data: overview.projectsByStatus },
                { title: 'Complaints by Resolution State', data: overview.complaintsByStatus },
              ].map((chart) => {
                const maxVal = Math.max(1, ...chart.data.map((d) => d.value));
                return (
                  <div key={chart.title} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-emerald-800" />
                      <h2 className="text-sm font-bold text-slate-900">{chart.title}</h2>
                    </div>
                    {chart.data.length === 0 ? (
                      <p className="text-xs text-slate-500">No records yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {chart.data.map((item) => (
                          <div key={item.label} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-700 font-medium">{item.label}</span>
                              <span className="font-mono tabular-nums text-slate-900 font-semibold">
                                {item.value}
                              </span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-700 rounded-full"
                                style={{ width: `${Math.round((item.value / maxVal) * 100)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* USERS */}
      {activeTab === 'users' && overview && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-800" />
            <h2 className="text-lg font-bold text-slate-900">Registered Community Accounts</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <th className="py-3 px-5">Name</th>
                  <th className="py-3 px-5">Email</th>
                  <th className="py-3 px-5">Role</th>
                  <th className="py-3 px-5 text-right">Points</th>
                  <th className="py-3 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 px-5 font-medium text-slate-900">{u.name}</td>
                    <td className="py-3 px-5 text-slate-600">{u.email}</td>
                    <td className="py-3 px-5 font-mono text-xs">{u.role}</td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums">{u.points}</td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleUserActive(u.id, u.active === 1)}
                        className={`text-xs font-semibold hover:underline ${
                          u.active === 1 ? 'text-emerald-800' : 'text-red-700'
                        }`}
                      >
                        {u.active === 1 ? 'Active (Disable)' : 'Disabled (Enable)'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ARTICLES */}
      {activeTab === 'articles' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreateArticle}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
          >
            <h2 className="text-lg font-bold text-slate-900">Publish Awareness Article</h2>
            <input
              type="text"
              required
              minLength={4}
              value={artTitle}
              onChange={(e) => setArtTitle(e.target.value)}
              placeholder="Article title"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <select
              value={artType}
              onChange={(e) => setArtType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="SOLAR">Solar</option>
              <option value="WIND">Wind</option>
              <option value="HYDRO">Hydropower</option>
              <option value="BIOMASS">Biomass</option>
              <option value="GEOTHERMAL">Geothermal</option>
              <option value="CONSERVATION">Conservation</option>
            </select>
            <input
              type="text"
              required
              minLength={10}
              value={artSummary}
              onChange={(e) => setArtSummary(e.target.value)}
              placeholder="Short 1-2 sentence summary"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <textarea
              rows={4}
              required
              minLength={20}
              value={artContent}
              onChange={(e) => setArtContent(e.target.value)}
              placeholder="Full educational explanation..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg"
            >
              Publish Article
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {articles.map((a) => (
              <div key={a.id} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">{a.energyType}</p>
                  <p className="text-sm font-bold text-slate-900">{a.title}</p>
                  <p className="text-xs text-slate-600 mt-1">{a.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteArticle(a.id)}
                  className="p-2 text-slate-400 hover:text-red-700"
                  aria-label="Delete article"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PROJECTS & PROPOSALS */}
      {activeTab === 'projects' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreateProject}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
          >
            <h2 className="text-lg font-bold text-slate-900">Create Community Project</h2>
            <input
              type="text"
              required
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              placeholder="Project title"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              required
              value={projCat}
              onChange={(e) => setProjCat(e.target.value)}
              placeholder="Category"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              required
              value={projLoc}
              onChange={(e) => setProjLoc(e.target.value)}
              placeholder="Location"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="number"
              min={0}
              value={projKw}
              onChange={(e) => setProjKw(e.target.value)}
              placeholder="Capacity (kW)"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
            />
            <textarea
              rows={3}
              required
              value={projDesc}
              onChange={(e) => setProjDesc(e.target.value)}
              placeholder="Project description"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg"
            >
              Add Project
            </button>
          </form>

          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Manage Active Projects</h2>
              <div className="divide-y divide-slate-200">
                {projects.map((p) => (
                  <div key={p.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{p.title}</p>
                      <p className="text-xs text-slate-500">
                        {p.location} · {p.progressPercent}% ({p.status})
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateProjectProgress(
                            p.id,
                            'IN_PROGRESS',
                            Math.min(100, p.progressPercent + 20)
                          )
                        }
                        className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg"
                      >
                        +20% Progress
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateProjectProgress(p.id, 'COMPLETED', 100)}
                        className="px-3 py-1.5 text-xs font-semibold bg-emerald-800 text-white rounded-lg"
                      >
                        Mark Completed
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Resident Project Proposals</h2>
              {proposals.length === 0 ? (
                <p className="text-sm text-slate-500">No project proposals submitted yet.</p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {proposals.map((prop) => (
                    <div key={prop.id} className="py-4 space-y-2">
                      <div className="flex justify-between gap-4">
                        <div>
                          <p className="text-sm font-bold text-slate-900">{prop.title}</p>
                          <p className="text-xs text-slate-500">
                            By {prop.proposerName} · {prop.location} · ₹
                            {prop.estimatedBudget.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <span className="text-xs font-mono font-semibold text-slate-700">
                          {prop.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{prop.description}</p>
                      {prop.status === 'PENDING' && (
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleReviewProposal(prop.id, 'APPROVED')}
                            className="px-3 py-1.5 bg-emerald-800 text-white text-xs font-semibold rounded-lg"
                          >
                            Approve & Promote to Project
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReviewProposal(prop.id, 'REJECTED')}
                            className="px-3 py-1.5 bg-red-50 text-red-800 text-xs font-semibold rounded-lg"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EVENTS & REGISTRATIONS */}
      {activeTab === 'events' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreateEvent}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
          >
            <h2 className="text-lg font-bold text-slate-900">Create Community Event</h2>
            <input
              type="text"
              required
              value={evtTitle}
              onChange={(e) => setEvtTitle(e.target.value)}
              placeholder="Event title"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={evtDate}
                onChange={(e) => setEvtDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
              <input
                type="text"
                required
                value={evtTime}
                onChange={(e) => setEvtTime(e.target.value)}
                placeholder="10:00 AM – 01:00 PM"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={evtCat}
                onChange={(e) => setEvtCat(e.target.value)}
                placeholder="Workshop / Drive"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="number"
                min={5}
                value={evtCap}
                onChange={(e) => setEvtCap(e.target.value)}
                placeholder="Capacity"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <input
              type="text"
              required
              value={evtLoc}
              onChange={(e) => setEvtLoc(e.target.value)}
              placeholder="Venue / Courtyard"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <textarea
              rows={3}
              required
              value={evtDesc}
              onChange={(e) => setEvtDesc(e.target.value)}
              placeholder="Event agenda & details"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg"
            >
              Publish Event
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">
                Event Registrations ({registrations.length}) · {events.length} Total Events
              </h2>
            </div>
            {registrations.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No resident registrations recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                      <th className="py-3 px-4">Resident</th>
                      <th className="py-3 px-4">Event</th>
                      <th className="py-3 px-4">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {registrations.map((reg) => (
                      <tr key={reg.id}>
                        <td className="py-3 px-4">
                          <span className="font-medium text-slate-900 block">{reg.userName}</span>
                          <span className="text-xs text-slate-500">{reg.userEmail}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-700">{reg.eventTitle}</td>
                        <td className="py-3 px-4 font-mono text-xs text-emerald-800">
                          {reg.registrationType}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* COMPLAINTS */}
      {activeTab === 'complaints' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Manage Feedback & Complaints</h2>
          {complaints.length === 0 ? (
            <p className="text-sm text-slate-500">No submissions in the queue.</p>
          ) : (
            <div className="divide-y divide-slate-200">
              {complaints.map((c) => (
                <div key={c.id} className="py-5 space-y-3">
                  <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {c.type} · From {c.reporterName} ({c.reporterEmail})
                    </span>
                    <span className="font-mono font-semibold text-slate-900">{c.status}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{c.subject}</h3>
                  <p className="text-sm text-slate-600">{c.description}</p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={replyDrafts[c.id] ?? c.adminResponse}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                      }
                      placeholder="Write official administrator response..."
                      className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleUpdateComplaint(c.id, 'IN_REVIEW')}
                        className="px-3 py-2 text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 rounded-lg"
                      >
                        In Review
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateComplaint(c.id, 'RESOLVED')}
                        className="px-3 py-2 text-xs font-semibold bg-emerald-800 text-white rounded-lg"
                      >
                        Resolve
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* NEWS */}
      {activeTab === 'news' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <form
            onSubmit={handlePublishNews}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
          >
            <h2 className="text-lg font-bold text-slate-900">Publish News & Announcement</h2>
            <input
              type="text"
              required
              value={newsTitle}
              onChange={(e) => setNewsTitle(e.target.value)}
              placeholder="Headline"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newsCat}
                onChange={(e) => setNewsCat(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Community Update">Community Update</option>
                <option value="Government Policy">Government Policy</option>
                <option value="Energy Conservation">Energy Conservation</option>
                <option value="Solar Technology">Solar Technology</option>
              </select>
              <input
                type="text"
                value={newsSource}
                onChange={(e) => setNewsSource(e.target.value)}
                placeholder="Source label"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <input
              type="text"
              required
              value={newsSummary}
              onChange={(e) => setNewsSummary(e.target.value)}
              placeholder="Short summary"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <textarea
              rows={4}
              required
              value={newsBody}
              onChange={(e) => setNewsBody(e.target.value)}
              placeholder="Full news body"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg"
            >
              Publish News
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {news.map((n) => (
              <div key={n.id} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">
                    {n.category} · {n.sourceLabel}
                  </p>
                  <p className="text-sm font-bold text-slate-900">{n.title}</p>
                  <p className="text-xs text-slate-600 mt-1">{n.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteNews(n.id)}
                  className="p-2 text-slate-400 hover:text-red-700"
                  aria-label="Delete news item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
