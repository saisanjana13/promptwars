export type ModuleId =
  | 'dashboard'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'build'
  | 'opportunities'
  | 'identity'
  | 'jobs'
  | 'agent';

export interface StudentProfile {
  id: string;
  email: string;
  name: string;
  college: string;
  degree: string;
  year: string;
  interests: string[];
  careerGoal: string;
  headline: string;
  location: string;
  avatarUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  onboardingComplete: boolean;
}

export interface DiscoveryAssessment {
  problemStyle: string;
  workPreference: string;
  impactArea: string;
  strongestSubject: string;
  weeklyHours: number;
  completedAt?: string;
}

export interface CareerMatch {
  id: string;
  title: string;
  matchScore: number;
  summary: string;
  whyItFits: string;
  coreSkills: string[];
  avgEntrySalary: string;
  growthOutlook: string;
  isAiGenerated?: boolean;
}

export type RoadmapStage = 'Beginner' | 'Intermediate' | 'Advanced';
export type RoadmapCadence = 'Weekly' | 'Monthly';

export interface RoadmapTask {
  id: string;
  title: string;
  description: string;
  stage: RoadmapStage;
  cadence: RoadmapCadence;
  timeframe: string;
  completed: boolean;
  linkedSkill?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: 'Technical' | 'Soft';
  currentLevel: number;
  targetLevel: number;
  priority: 'Core' | 'Recommended' | 'Optional';
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  type: 'Course' | 'Certification' | 'Documentation' | 'Workshop';
  skillName: string;
  duration: string;
  cost: 'Free' | 'Paid' | 'Audit Free';
  url: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  techStack: string[];
  status: 'Planned' | 'In Progress' | 'Completed';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  careerAlignment: string;
  githubUrl: string;
  liveUrl: string;
  highlights: string[];
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: 'Hackathon' | 'Competition' | 'Workshop' | 'Fellowship' | 'Event';
  deadline: string;
  eligibility: string;
  location: string;
  url: string;
  description: string;
  tags: string[];
  bookmarked: boolean;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  org: string;
  period: string;
  bullets: string[];
}

export interface ResumeData {
  summary: string;
  educationLine: string;
  gpa: string;
  coursework: string[];
  experience: ExperienceEntry[];
  bioShort: string;
  bioMedium: string;
  linkedinHeadline: string;
  linkedinChecklist: Array<{ id: string; label: string; done: boolean }>;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  type: 'Internship' | 'New Grad' | 'Co-op';
  location: string;
  compensation: string;
  requiredSkills: string[];
  deadline: string;
  applyUrl: string;
  description: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  title: string;
  company: string;
  location: string;
  status: 'Saved' | 'Applied' | 'Interviewing' | 'Offer' | 'Archived';
  appliedDate: string;
  notes: string;
  interviewPrepNotes?: string;
}

export interface ActivityItem {
  id: string;
  module: ModuleId;
  action: string;
  timestamp: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedModule?: ModuleId;
  suggestedLabel?: string;
}

export interface CareerOSState {
  profile: StudentProfile;
  assessment: DiscoveryAssessment;
  careerMatches: CareerMatch[];
  roadmapTasks: RoadmapTask[];
  skills: SkillItem[];
  resources: LearningResource[];
  projects: ProjectItem[];
  opportunities: OpportunityItem[];
  resume: ResumeData;
  jobs: JobListing[];
  applications: JobApplication[];
  activities: ActivityItem[];
  agentMessages: AgentMessage[];
}

export interface ReadinessBreakdown {
  overallScore: number;
  discoveryScore: number;
  roadmapScore: number;
  skillsScore: number;
  projectsScore: number;
  identityScore: number;
  applicationsScore: number;
  roadmapCompletionPct: number;
  profileCompletionPct: number;
  topSkillGaps: SkillItem[];
  nextSteps: Array<{
    id: string;
    title: string;
    reason: string;
    module: ModuleId;
    ctaLabel: string;
    priority: 'High' | 'Medium';
  }>;
}
