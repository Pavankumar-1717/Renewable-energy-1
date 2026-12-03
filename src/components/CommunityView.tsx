import { useState, type FormEvent } from 'react';
import {
  FolderKanban,
  CalendarDays,
  MessageSquareWarning,
  Newspaper,
  Trophy,
  CheckCircle2,
  MapPin,
  Users,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { PortalImage } from './PortalImage';
import type {
  AuthUser,
  CommunityEvent,
  CommunityProject,
  Complaint,
  ComplaintType,
  LeaderboardEntry,
  NewsItem,
  ProjectProposal,
} from '../types/portal';

type CommunityTab = 'projects' | 'events' | 'feedback' | 'news' | 'leaderboard';

interface CommunityViewProps {
  currentUser: AuthUser | null;
  projects: CommunityProject[];
  proposals: ProjectProposal[];
  events: CommunityEvent[];
  complaints: Complaint[];
  news: NewsItem[];
  leaderboard: LeaderboardEntry[];
  onRefreshData: () => Promise<void>;
  onOpenAuth: () => void;
}

export function CommunityView({
  currentUser,
  projects,
  proposals,
  events,
  complaints,
  news,
  leaderboard,
  onRefreshData,
  onOpenAuth,
}: CommunityViewProps) {
  const [activeTab, setActiveTab] = useState<CommunityTab>('projects');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Proposal form
  const [propTitle, setPropTitle] = useState('');
  const [propCategory, setPropCategory] = useState('Rooftop Solar');
  const [propLocation, setPropLocation] = useState('');
  const [propBudget, setPropBudget] = useState('150000');
  const [propDescription, setPropDescription] = useState('');
  const [submittingProp, setSubmittingProp] = useState(false);

  // Complaint / Feedback form
  const [compType, setCompType] = useState<ComplaintType>('SUGGESTION');
  const [compSubject, setCompSubject] = useState('');
  const [compLocation, setCompLocation] = useState('');
  const [compDesc, setCompDesc] = useState('');
  const [submittingComp, setSubmittingComp] = useState(false);

  // News filter
  const [newsSearch, setNewsSearch] = useState('');
  const [newsCategory, setNewsCategory] = useState('ALL');
  const [expandedNewsId, setExpandedNewsId] = useState<number | null>(null);

  // Project filter
  const [projectFilter, setProjectFilter] = useState('ALL');

  function clearBanners() {
    setStatusMessage(null);
    setErrorMessage(null);
  }

  async function handleVolunteerProject(projectId: number) {
    clearBanners();
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    try {
      const res = await apiFetch<{ message: string; pointsAwarded: number }>(
        `/api/projects/${projectId}/volunteer`,
        {
          method: 'POST',
          body: JSON.stringify({ roleNote: 'Community Volunteer' }),
        }
      );
      setStatusMessage(`${res.message} (+${res.pointsAwarded} Green Points)`);
      await onRefreshData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to register volunteer.');
    }
  }

  async function handleSubmitProposal(e: FormEvent) {
    e.preventDefault();
    clearBanners();
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    setSubmittingProp(true);
    try {
      const res = await apiFetch<{ message: string; pointsAwarded: number }>('/api/proposals', {
        method: 'POST',
        body: JSON.stringify({
          title: propTitle,
          category: propCategory,
          location: propLocation,
          estimatedBudget: Number(propBudget) || 0,
          description: propDescription,
        }),
      });
      setStatusMessage(`${res.message} (+${res.pointsAwarded} Green Points)`);
      setPropTitle('');
      setPropLocation('');
      setPropDescription('');
      await onRefreshData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to submit proposal.');
    } finally {
      setSubmittingProp(false);
    }
  }

  async function handleEventRegister(eventId: number, registrationType: 'ATTENDEE' | 'VOLUNTEER') {
    clearBanners();
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    try {
      const res = await apiFetch<{ message: string; pointsAwarded: number }>(
        `/api/events/${eventId}/register`,
        {
          method: 'POST',
          body: JSON.stringify({ registrationType }),
        }
      );
      setStatusMessage(
        res.pointsAwarded > 0
          ? `${res.message} (+${res.pointsAwarded} Green Points)`
          : res.message
      );
      await onRefreshData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Event registration failed.');
    }
  }

  async function handleCancelEvent(eventId: number) {
    clearBanners();
    try {
      await apiFetch(`/api/events/${eventId}/register`, { method: 'DELETE' });
      setStatusMessage('Event registration cancelled.');
      await onRefreshData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not cancel registration.');
    }
  }

  async function handleSubmitComplaint(e: FormEvent) {
    e.preventDefault();
    clearBanners();
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    setSubmittingComp(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/complaints', {
        method: 'POST',
        body: JSON.stringify({
          type: compType,
          subject: compSubject,
          location: compLocation,
          description: compDesc,
        }),
      });
      setStatusMessage(res.message);
      setCompSubject('');
      setCompLocation('');
      setCompDesc('');
      await onRefreshData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to submit feedback.');
    } finally {
      setSubmittingComp(false);
    }
  }

  const filteredProjects = projects.filter(
    (p) => projectFilter === 'ALL' || p.status === projectFilter
  );
  const upcomingEvents = events.filter((e) => !e.isPast);
  const pastEvents = events.filter((e) => e.isPast);

  const filteredNews = news.filter((item) => {
    const matchesCat = newsCategory === 'ALL' || item.category === newsCategory;
    const q = newsSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.body.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-3 max-w-3xl">
        <p className="text-xs font-medium text-emerald-800">
          Community Participation · Projects, Events & Civic Feedback
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
          Community Projects, Events & Clean Energy Hub
        </h1>
        <p className="text-base text-slate-600">
          Volunteer for neighborhood solar installations, propose new projects, register for workshops,
          report equipment issues, and follow local renewable energy updates.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => {
            setActiveTab('projects');
            clearBanners();
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'projects'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FolderKanban className="w-4 h-4 text-emerald-700" />
          Projects & Proposals
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('events');
            clearBanners();
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'events'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CalendarDays className="w-4 h-4 text-emerald-700" />
          Events & Gallery
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('feedback');
            clearBanners();
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'feedback'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MessageSquareWarning className="w-4 h-4 text-emerald-700" />
          Feedback & Complaints
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('news');
            clearBanners();
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'news'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Newspaper className="w-4 h-4 text-emerald-700" />
          Energy News
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('leaderboard');
            clearBanners();
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'leaderboard'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Trophy className="w-4 h-4 text-emerald-700" />
          Leaderboard
        </button>
      </div>

      {statusMessage && (
        <div className="p-4 text-sm text-emerald-950 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="p-4 text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl">
          {errorMessage}
        </div>
      )}

      {/* TAB 1: PROJECTS & PROPOSALS */}
      {activeTab === 'projects' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900">Community Projects</h2>
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter projects by status"
                className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg"
              >
                <option value="ALL">All Statuses</option>
                <option value="PLANNING">Planning</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>

            <div className="space-y-4">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {project.category} · {project.status.replace('_', ' ')}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700">
                      {project.capacityKw > 0 ? `${project.capacityKw} kW` : 'Awareness Initiative'}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-slate-900">{project.title}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {project.location}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed pt-1">
                      {project.description}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-600">Completion Progress</span>
                      <span className="font-mono tabular-nums text-emerald-800">
                        {project.progressPercent}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-700 rounded-full"
                        style={{ width: `${project.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500 flex items-center gap-1.5 font-mono tabular-nums">
                      <Users className="w-3.5 h-3.5" />
                      {project.volunteerCount} volunteers joined
                    </span>
                    {project.userVolunteered ? (
                      <span className="text-xs font-semibold text-emerald-800">
                        Registered as Volunteer
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleVolunteerProject(project.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Volunteer (+25 pts)
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Submit New Proposal */}
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleSubmitProposal}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="text-xl font-bold text-slate-900">Propose a New Project</h2>
              <p className="text-xs text-slate-600">
                Suggest a rooftop solar array, streetlight corridor, or campus awareness drive for
                coordinator review.
              </p>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={propTitle}
                  onChange={(e) => setPropTitle(e.target.value)}
                  placeholder="e.g., Library Annex 10 kW Solar Array"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={propCategory}
                    onChange={(e) => setPropCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Rooftop Solar">Rooftop Solar</option>
                    <option value="Solar Streetlights">Solar Streetlights</option>
                    <option value="Solar Water Pumps">Solar Water Pumps</option>
                    <option value="Awareness Campaign">Awareness Campaign</option>
                    <option value="Biogas Unit">Biogas Unit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Est. Budget (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={propBudget}
                    onChange={(e) => setPropBudget(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Ward / Campus Location
                </label>
                <input
                  type="text"
                  required
                  value={propLocation}
                  onChange={(e) => setPropLocation(e.target.value)}
                  placeholder="Sector 2 / Hostel Wing C"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Project Scope & Community Impact
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={15}
                  value={propDescription}
                  onChange={(e) => setPropDescription(e.target.value)}
                  placeholder="Describe expected beneficiaries, roof suitability, and energy savings..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <button
                type="submit"
                disabled={submittingProp}
                className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
              >
                {currentUser
                  ? submittingProp
                    ? 'Submitting Proposal...'
                    : 'Submit Proposal (+20 pts)'
                  : 'Sign In to Submit Proposal'}
              </button>
            </form>

            {currentUser && proposals.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <h3 className="text-base font-bold text-slate-900">My Submitted Proposals</h3>
                <div className="divide-y divide-slate-100">
                  {proposals.map((p) => (
                    <div key={p.id} className="py-3 space-y-1">
                      <div className="flex justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-900">{p.title}</span>
                        <span className="font-mono font-semibold text-emerald-800">{p.status}</span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {p.category} · {p.location}
                      </p>
                      {p.adminNotes && (
                        <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded">
                          Admin note: {p.adminNotes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EVENTS & PREVIOUS GALLERY */}
      {activeTab === 'events' && (
        <div className="space-y-10">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900">Upcoming Workshops & Drives</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingEvents.map((evt) => (
                <article
                  key={evt.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                      <PortalImage
                        src={evt.imageUrl}
                        alt={evt.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 space-y-2.5">
                      <p className="text-xs text-slate-500">
                        {evt.category} ·{' '}
                        <span className="font-mono tabular-nums">{evt.eventDate}</span>
                      </p>
                      <h3 className="text-lg font-bold text-slate-900">{evt.title}</h3>
                      <p className="text-xs text-slate-600">
                        {evt.eventTime} · {evt.location}
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed">{evt.description}</p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex justify-between text-xs text-slate-500 font-mono tabular-nums">
                      <span>{evt.registeredCount} attendees</span>
                      <span>{evt.volunteerCount} volunteers</span>
                      <span>Cap {evt.maxCapacity}</span>
                    </div>

                    {evt.userRegistrationType ? (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-emerald-800">
                          Registered ({evt.userRegistrationType})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCancelEvent(evt.id)}
                          className="text-xs text-red-700 hover:underline font-medium"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEventRegister(evt.id, 'ATTENDEE')}
                          className="flex-1 py-2 px-3 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                          Register (+15 pts)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEventRegister(evt.id, 'VOLUNTEER')}
                          className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors"
                        >
                          Volunteer (+25 pts)
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h2 className="text-2xl font-bold text-slate-900">Previous Event Gallery</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {pastEvents.map((evt) => (
                <article
                  key={evt.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden grid sm:grid-cols-5"
                >
                  <div className="sm:col-span-2 aspect-[4/3] sm:aspect-auto bg-slate-100">
                    <PortalImage
                      src={evt.imageUrl}
                      alt={evt.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="sm:col-span-3 p-5 space-y-2">
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      Completed · {evt.eventDate} · {evt.location}
                    </p>
                    <h3 className="text-base font-bold text-slate-900">{evt.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{evt.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FEEDBACK & COMPLAINTS */}
      {activeTab === 'feedback' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSubmitComplaint}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
          >
            <h2 className="text-xl font-bold text-slate-900">
              Submit Suggestion, Question or Issue
            </h2>
            <p className="text-xs text-slate-600">
              Report damaged solar streetlights, ask technical questions, or share community ideas.
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Submission Type
              </label>
              <select
                value={compType}
                onChange={(e) => setCompType(e.target.value as ComplaintType)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="SUGGESTION">Community Suggestion</option>
                <option value="QUESTION">Technical Question</option>
                <option value="ISSUE">Energy / Portal Issue</option>
                <option value="EQUIPMENT_DAMAGE">Damaged Community Equipment</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
              <input
                type="text"
                required
                minLength={4}
                value={compSubject}
                onChange={(e) => setCompSubject(e.target.value)}
                placeholder="e.g., Streetlight pole #14 flickering near Gate 2"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Location / Pole or Block ID (optional)
              </label>
              <input
                type="text"
                value={compLocation}
                onChange={(e) => setCompLocation(e.target.value)}
                placeholder="Ward 4 / Academic Block B"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={compDesc}
                onChange={(e) => setCompDesc(e.target.value)}
                placeholder="Provide clear details so coordinators can inspect or respond..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={submittingComp}
              className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
            >
              {currentUser
                ? submittingComp
                  ? 'Submitting...'
                  : 'Submit Feedback / Report'
                : 'Sign In to Submit Feedback'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Your Tracked Submissions</h2>
            {!currentUser ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
                <p className="text-sm text-slate-600">
                  Sign in to view your submitted complaints, equipment reports, and administrator
                  responses.
                </p>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-4 py-2 bg-emerald-800 text-white text-xs font-semibold rounded-lg"
                >
                  Sign In
                </button>
              </div>
            ) : complaints.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
                You have not submitted any feedback or equipment reports yet.
              </div>
            ) : (
              <div className="space-y-4">
                {complaints.map((c) => (
                  <article
                    key={c.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-500">
                        {c.type.replace('_', ' ')} {c.location ? `· ${c.location}` : ''}
                      </span>
                      <span
                        className={`font-mono font-semibold ${
                          c.status === 'RESOLVED'
                            ? 'text-emerald-800'
                            : c.status === 'IN_REVIEW'
                            ? 'text-amber-700'
                            : 'text-slate-700'
                        }`}
                      >
                        Status: {c.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{c.subject}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{c.description}</p>
                    {c.adminResponse && (
                      <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg text-xs text-emerald-950">
                        <span className="font-semibold">Administrator Response:</span>{' '}
                        {c.adminResponse}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: NEWS */}
      {activeTab === 'news' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-slate-900">Renewable Energy News & Bulletins</h2>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                value={newsSearch}
                onChange={(e) => setNewsSearch(e.target.value)}
                placeholder="Search news..."
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
              <select
                value={newsCategory}
                onChange={(e) => setNewsCategory(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="ALL">All Categories</option>
                <option value="Government Policy">Government Policy</option>
                <option value="Community Update">Community Update</option>
                <option value="Energy Conservation">Energy Conservation</option>
                <option value="Solar Technology">Solar Technology</option>
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {filteredNews.map((item) => {
              const expanded = expandedNewsId === item.id;
              return (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-emerald-800">{item.category}</span> ·{' '}
                      {item.sourceLabel} ·{' '}
                      <span className="font-mono tabular-nums">
                        {item.publishedAt.slice(0, 10)}
                      </span>
                    </p>
                    <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {expanded ? item.body : item.summary}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs">
                    <span className="text-slate-500">By {item.authorName}</span>
                    <button
                      type="button"
                      onClick={() => setExpandedNewsId(expanded ? null : item.id)}
                      className="font-semibold text-emerald-800 hover:underline"
                    >
                      {expanded ? 'Collapse' : 'Read Full Bulletin'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: LEADERBOARD */}
      {activeTab === 'leaderboard' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Community Green Points Leaderboard</h2>
              <p className="text-xs text-slate-500 mt-1">
                Earn points by logging monthly bills (+10), completing the quiz (+up to 105),
                joining events (+15–25), volunteering (+25), and submitting approved proposals (+40).
              </p>
            </div>
          </div>

          {leaderboard.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-600">
              No community members ranked yet. Register and log your first reading to claim Rank #1.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-6">Rank</th>
                    <th className="py-3 px-6">Community Member</th>
                    <th className="py-3 px-6">City / Ward</th>
                    <th className="py-3 px-6 text-right">Green Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {leaderboard.map((entry) => (
                    <tr
                      key={`${entry.rank}-${entry.name}`}
                      className={entry.isCurrentUser ? 'bg-emerald-50/60 font-semibold' : ''}
                    >
                      <td className="py-3.5 px-6 font-mono tabular-nums text-slate-700">
                        #{entry.rank}
                      </td>
                      <td className="py-3.5 px-6 text-slate-900">
                        {entry.name} {entry.isCurrentUser ? '(You)' : ''}
                      </td>
                      <td className="py-3.5 px-6 text-slate-600">{entry.city}</td>
                      <td className="py-3.5 px-6 text-right font-mono font-bold text-emerald-800 tabular-nums">
                        {entry.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
