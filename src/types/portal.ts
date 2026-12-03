export type UserRole = 'USER' | 'ADMIN';

export interface UserProfile {
  phone: string;
  address: string;
  city: string;
  householdSize: number;
  rooftopAreaSqft: number;
  monthlyTargetKwh: number;
  bio: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  points: number;
  createdAt: string;
  profile: UserProfile;
}

export interface EnergyRecord {
  id: number;
  userId: number;
  billingMonth: string;
  unitsKwh: number;
  ratePerUnit: number;
  monthlyExpense: number;
  estimatedSolarSavings: number;
  co2Kg: number;
  notes: string;
  createdAt: string;
}

export type EnergySourceType = 'SOLAR' | 'WIND' | 'HYDRO' | 'BIOMASS' | 'GEOTHERMAL' | 'CONSERVATION';

export interface Article {
  id: number;
  title: string;
  energyType: EnergySourceType;
  summary: string;
  content: string;
  readingMinutes: number;
  authorName: string;
  createdAt: string;
}

export type ProjectStatus = 'PROPOSED' | 'PLANNING' | 'IN_PROGRESS' | 'COMPLETED';

export interface CommunityProject {
  id: number;
  title: string;
  category: string;
  description: string;
  location: string;
  capacityKw: number;
  status: ProjectStatus;
  progressPercent: number;
  volunteerCount: number;
  userVolunteered?: boolean;
  createdAt: string;
}

export type ProposalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ProjectProposal {
  id: number;
  userId: number;
  proposerName?: string;
  title: string;
  category: string;
  location: string;
  estimatedBudget: number;
  description: string;
  status: ProposalStatus;
  adminNotes: string;
  createdAt: string;
}

export interface CommunityEvent {
  id: number;
  title: string;
  category: string;
  eventDate: string;
  eventTime: string;
  location: string;
  description: string;
  maxCapacity: number;
  registeredCount: number;
  volunteerCount: number;
  userRegistrationType?: 'ATTENDEE' | 'VOLUNTEER' | null;
  isPast: boolean;
  imageUrl: string;
  createdAt: string;
}

export type ComplaintType = 'SUGGESTION' | 'QUESTION' | 'ISSUE' | 'EQUIPMENT_DAMAGE';
export type ComplaintStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED';

export interface Complaint {
  id: number;
  userId: number;
  reporterName?: string;
  reporterEmail?: string;
  type: ComplaintType;
  subject: string;
  location: string;
  description: string;
  status: ComplaintStatus;
  adminResponse: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewsItem {
  id: number;
  title: string;
  category: string;
  summary: string;
  body: string;
  sourceLabel: string;
  publishedAt: string;
  authorName: string;
}

export interface PortalNotification {
  id: number;
  userId: number | null;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface QuizQuestion {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  pointsValue: number;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  city: string;
  points: number;
  isCurrentUser?: boolean;
}

export interface PortalStats {
  totalUsers: number;
  totalProjects: number;
  activeVolunteers: number;
  totalEvents: number;
  openComplaints: number;
  pendingProposals: number;
  totalInstalledKw: number;
  avgMonthlyUnits: number;
}
