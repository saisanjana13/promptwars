import type {
  CareerMatch,
  CareerOSState,
  DiscoveryAssessment,
  JobListing,
  ModuleId,
  ProjectItem,
  RoadmapTask,
  StudentProfile,
} from '../types/careeros.ts';

async function requestJson<T>(
  url: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(url, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health() {
    return requestJson<{ ok: boolean; aiConfigured: boolean }>('/api/health');
  },

  register(payload: { email: string; password: string; profile: Partial<StudentProfile> }) {
    return requestJson<{ token: string; state: CareerOSState }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }) {
    return requestJson<{ token: string; state: CareerOSState }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  demoSession() {
    return requestJson<{ token: string; state: CareerOSState }>('/api/auth/demo', {
      method: 'POST',
    });
  },

  saveWorkspace(token: string, state: CareerOSState) {
    return requestJson<{ state: CareerOSState }>('/api/workspace', {
      method: 'PUT',
      token,
      body: JSON.stringify({ state }),
    });
  },

  aiDiscover(token: string, assessment: DiscoveryAssessment) {
    return requestJson<{ matches: CareerMatch[] }>('/api/ai/discover', {
      method: 'POST',
      token,
      body: JSON.stringify({ assessment }),
    });
  },

  aiRoadmap(token: string, state: CareerOSState) {
    return requestJson<{ tasks: RoadmapTask[] }>('/api/ai/roadmap', {
      method: 'POST',
      token,
      body: JSON.stringify({ state }),
    });
  },

  aiProjects(token: string, state: CareerOSState) {
    return requestJson<{
      ideas: Array<Omit<ProjectItem, 'id' | 'status' | 'githubUrl' | 'liveUrl'>>;
    }>('/api/ai/projects', {
      method: 'POST',
      token,
      body: JSON.stringify({ state }),
    });
  },

  aiIdentity(token: string, state: CareerOSState) {
    return requestJson<{
      summary: string;
      linkedinHeadline: string;
      bioShort: string;
      bioMedium: string;
    }>('/api/ai/identity', {
      method: 'POST',
      token,
      body: JSON.stringify({ state }),
    });
  },

  aiInterviewPrep(
    token: string,
    state: CareerOSState,
    job: Pick<JobListing, 'title' | 'company' | 'requiredSkills' | 'description'>
  ) {
    return requestJson<{
      resumeTips: string[];
      technicalQuestions: Array<{ question: string; focus: string; talkingPoint: string }>;
      behavioralPrompt: string;
    }>('/api/ai/interview-prep', {
      method: 'POST',
      token,
      body: JSON.stringify({ state, job }),
    });
  },

  aiAgent(token: string, state: CareerOSState, message: string) {
    return requestJson<{
      reply: string;
      suggestedModule: ModuleId;
      suggestedLabel: string;
    }>('/api/ai/agent', {
      method: 'POST',
      token,
      body: JSON.stringify({ state, message }),
    });
  },
};
