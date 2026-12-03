import { useCallback, useEffect, useState } from 'react';
import { X, Check } from 'lucide-react';
import { apiFetch, setAuthToken } from './lib/api';
import { TopBar, type PortalSection } from './components/TopBar';
import { AuthModal } from './components/AuthModal';
import { HomeView } from './components/HomeView';
import { AwarenessView } from './components/AwarenessView';
import { CalculatorsView } from './components/CalculatorsView';
import { SchemesView } from './components/SchemesView';
import { CommunityView } from './components/CommunityView';
import { DashboardView } from './components/DashboardView';
import { AdminView } from './components/AdminView';
import { SpringBootExportView } from './components/SpringBootExportView';
import { EnergyAdvisorDrawer } from './components/EnergyAdvisorDrawer';
import type {
  Article,
  AuthUser,
  CommunityEvent,
  CommunityProject,
  Complaint,
  EnergyRecord,
  LeaderboardEntry,
  NewsItem,
  PortalNotification,
  PortalStats,
  ProjectProposal,
  QuizQuestion,
} from './types/portal';

export default function App() {
  const [activeSection, setActiveSection] = useState<PortalSection>('home');
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'admin'>('login');
  const [advisorOpen, setAdvisorOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [stats, setStats] = useState<PortalStats | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [projects, setProjects] = useState<CommunityProject[]>([]);
  const [proposals, setProposals] = useState<ProjectProposal[]>([]);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [notifications, setNotifications] = useState<PortalNotification[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [energyRecords, setEnergyRecords] = useState<EnergyRecord[]>([]);

  const loadPortalData = useCallback(async (userOverride?: AuthUser | null) => {
    const activeUser = userOverride !== undefined ? userOverride : currentUser;

    try {
      const [statsRes, articlesRes, quizRes, projectsRes, eventsRes, newsRes, notifRes, lbRes] =
        await Promise.all([
          apiFetch<{ stats: PortalStats }>('/api/stats'),
          apiFetch<{ articles: Article[] }>('/api/articles'),
          apiFetch<{ questions: QuizQuestion[] }>('/api/quiz'),
          apiFetch<{ projects: CommunityProject[] }>('/api/projects'),
          apiFetch<{ events: CommunityEvent[] }>('/api/events'),
          apiFetch<{ news: NewsItem[] }>('/api/news'),
          apiFetch<{ notifications: PortalNotification[] }>('/api/notifications'),
          apiFetch<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard'),
        ]);

      setStats(statsRes.stats);
      setArticles(articlesRes.articles);
      setQuizQuestions(quizRes.questions);
      setProjects(projectsRes.projects);
      setEvents(eventsRes.events);
      setNews(newsRes.news);
      setNotifications(notifRes.notifications);
      setLeaderboard(lbRes.leaderboard);

      if (activeUser) {
        const [recRes, propRes, compRes] = await Promise.all([
          apiFetch<{ records: EnergyRecord[] }>('/api/energy-records'),
          apiFetch<{ proposals: ProjectProposal[] }>('/api/proposals'),
          apiFetch<{ complaints: Complaint[] }>('/api/complaints'),
        ]);
        setEnergyRecords(recRes.records);
        setProposals(propRes.proposals);
        setComplaints(compRes.complaints);
      } else {
        setEnergyRecords([]);
        setProposals([]);
        setComplaints([]);
      }
    } catch {
      // Keep UI usable even if a secondary fetch fails
    }
  }, [currentUser]);

  useEffect(() => {
    loadPortalData();
  }, [loadPortalData]);

  function openAuth(mode: 'login' | 'register' | 'admin' = 'login') {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }

  async function handleAuthenticated(user: AuthUser) {
    setCurrentUser(user);
    await loadPortalData(user);
  }

  async function handleLogout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAuthToken(null);
    setCurrentUser(null);
    setActiveSection('home');
    await loadPortalData(null);
  }

  async function handleMarkNotificationRead(id: number) {
    if (!currentUser) return;
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: 'POST' });
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch {
      // ignore
    }
  }

  const unreadNotifications = notifications.filter((n) => !n.isRead).length;

  function navigateTo(section: PortalSection) {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeSection={activeSection}
        onNavigate={navigateTo}
        currentUser={currentUser}
        unreadNotifications={unreadNotifications}
        onOpenAuth={openAuth}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenAdvisor={() => setAdvisorOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {activeSection === 'home' && (
          <HomeView
            stats={stats}
            projects={projects}
            events={events}
            news={news}
            currentUser={currentUser}
            onNavigate={navigateTo}
            onOpenAuth={openAuth}
          />
        )}

        {activeSection === 'awareness' && (
          <AwarenessView
            articles={articles}
            quizQuestions={quizQuestions}
            currentUser={currentUser}
            onUserUpdated={(u) => {
              setCurrentUser(u);
              loadPortalData(u);
            }}
            onOpenAuth={() => openAuth('login')}
          />
        )}

        {activeSection === 'calculators' && (
          <CalculatorsView
            currentUser={currentUser}
            onRecordSaved={(_rec, _pts) => {
              if (currentUser) {
                apiFetch<{ user: AuthUser }>('/api/auth/me')
                  .then((res) => {
                    setCurrentUser(res.user);
                    loadPortalData(res.user);
                  })
                  .catch(() => loadPortalData());
              }
            }}
            onOpenAuth={() => openAuth('login')}
          />
        )}

        {activeSection === 'schemes' && <SchemesView />}

        {activeSection === 'community' && (
          <CommunityView
            currentUser={currentUser}
            projects={projects}
            proposals={proposals}
            events={events}
            complaints={complaints}
            news={news}
            leaderboard={leaderboard}
            onRefreshData={async () => {
              if (currentUser) {
                const me = await apiFetch<{ user: AuthUser }>('/api/auth/me').catch(() => null);
                if (me?.user) {
                  setCurrentUser(me.user);
                  await loadPortalData(me.user);
                  return;
                }
              }
              await loadPortalData();
            }}
            onOpenAuth={() => openAuth('login')}
          />
        )}

        {activeSection === 'dashboard' && (
          <DashboardView
            currentUser={currentUser}
            energyRecords={energyRecords}
            events={events}
            proposals={proposals}
            complaints={complaints}
            notifications={notifications}
            onOpenAuth={openAuth}
            onUserUpdated={(u) => setCurrentUser(u)}
            onRefreshData={async () => {
              if (currentUser) {
                const me = await apiFetch<{ user: AuthUser }>('/api/auth/me').catch(() => null);
                if (me?.user) {
                  setCurrentUser(me.user);
                  await loadPortalData(me.user);
                  return;
                }
              }
              await loadPortalData();
            }}
          />
        )}

        {activeSection === 'admin' && (
          <AdminView
            currentUser={currentUser}
            stats={stats}
            articles={articles}
            projects={projects}
            proposals={proposals}
            events={events}
            complaints={complaints}
            news={news}
            onOpenAuth={openAuth}
            onRefreshData={() => loadPortalData()}
          />
        )}

        {activeSection === 'spring-boot' && <SpringBootExportView />}
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1">
            <p className="font-bold text-slate-900 text-sm font-display">GreenGrid Commons</p>
            <p>
              Community Renewable Energy Awareness & Management Portal · Educational & Civic Initiative
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium text-slate-600">
            <button type="button" onClick={() => navigateTo('awareness')} className="hover:text-slate-900">
              Awareness
            </button>
            <button type="button" onClick={() => navigateTo('calculators')} className="hover:text-slate-900">
              Calculators
            </button>
            <button type="button" onClick={() => navigateTo('schemes')} className="hover:text-slate-900">
              PM Surya Ghar
            </button>
            <button type="button" onClick={() => navigateTo('community')} className="hover:text-slate-900">
              Community
            </button>
            <button type="button" onClick={() => navigateTo('spring-boot')} className="hover:text-slate-900">
              Spring Boot Source
            </button>
          </div>
        </div>
      </footer>

      {/* Notifications Drawer */}
      {notificationsOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Community Notifications"
        >
          <div className="w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Community Alerts & Updates</h2>
              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                aria-label="Close notifications"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-200">
              {notifications.length === 0 ? (
                <p className="p-6 text-sm text-slate-500">No announcements right now.</p>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className="p-5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-emerald-800">{n.type}</span>
                      <span className="font-mono tabular-nums">{n.createdAt.slice(0, 10)}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">{n.title}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
                    {currentUser && n.userId === currentUser.id && !n.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkNotificationRead(n.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline pt-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Mark read
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        currentUser={currentUser}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      <EnergyAdvisorDrawer isOpen={advisorOpen} onClose={() => setAdvisorOpen(false)} />
    </div>
  );
}
