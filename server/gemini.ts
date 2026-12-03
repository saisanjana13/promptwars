import { GoogleGenAI, Type } from '@google/genai';
import type {
  CareerMatch,
  CareerOSState,
  DiscoveryAssessment,
  JobListing,
  ModuleId,
  ProjectItem,
  RoadmapTask,
} from '../src/types/careeros.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to run live AI analysis.'
    );
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseAiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; statusCode?: number; message?: string };
  const msg = errObj?.message || 'AI service request failed.';
  if (errObj?.statusCode) {
    return { status: errObj.statusCode, message: msg };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 401,
      message: 'Your Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  return { status: 500, message: msg };
}

export async function generateCareerDiscoveryAI(
  state: CareerOSState,
  assessment: DiscoveryAssessment
): Promise<CareerMatch[]> {
  const ai = getGeminiClient();
  const skillSummary = state.skills.map((s) => `${s.name} (${s.currentLevel}%)`).join(', ');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Analyze this college student's profile and discovery assessment to recommend 4 realistic, specific career paths.
Student: ${state.profile.name}, ${state.profile.year}, ${state.profile.degree} at ${state.profile.college}.
Interests: ${state.profile.interests.join(', ')}.
Current Skills: ${skillSummary}.
Assessment:
- Problem solving style: ${assessment.problemStyle}
- Preferred work environment: ${assessment.workPreference}
- Desired impact area: ${assessment.impactArea}
- Strongest academic/technical area: ${assessment.strongestSubject}
- Weekly study availability: ${assessment.weeklyHours} hrs/week.

Provide 4 distinct, well-calibrated career matches ordered by matchScore descending.`,
    config: {
      systemInstruction:
        'You are a pragmatic university career strategist. Return grounded, specific career recommendations tailored to college students entering the tech and product ecosystem.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            matchScore: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            whyItFits: { type: Type.STRING },
            coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            avgEntrySalary: { type: Type.STRING },
            growthOutlook: { type: Type.STRING },
          },
          required: [
            'title',
            'matchScore',
            'summary',
            'whyItFits',
            'coreSkills',
            'avgEntrySalary',
            'growthOutlook',
          ],
        },
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '[]').trim()) as Array<Omit<CareerMatch, 'id'>>;
  return parsed.slice(0, 4).map((item, idx) => ({
    ...item,
    id: `ai-match-${Date.now()}-${idx}`,
    matchScore: Math.max(60, Math.min(99, Number(item.matchScore) || 85)),
    isAiGenerated: true,
  }));
}

export async function generateRoadmapAI(state: CareerOSState): Promise<RoadmapTask[]> {
  const ai = getGeminiClient();
  const gaps = state.skills
    .filter((s) => s.targetLevel > s.currentLevel)
    .map((s) => `${s.name} (current ${s.currentLevel}% vs target ${s.targetLevel}%)`)
    .join(', ');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Create a structured 6-milestone career roadmap for a college student targeting "${state.profile.careerGoal}".
Student: ${state.profile.degree}, ${state.profile.year}.
Weekly commitment: ${state.assessment.weeklyHours} hrs/week.
Priority skill gaps: ${gaps || 'Core technical & interview readiness'}.
Include exactly 2 Beginner tasks, 2 Intermediate tasks, and 2 Advanced tasks, mixing Weekly and Monthly cadences.`,
    config: {
      systemInstruction:
        'You are an engineering career mentor. Generate concrete, actionable milestones (never vague advice) with realistic timeframes.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            stage: { type: Type.STRING, description: 'Must be Beginner, Intermediate, or Advanced' },
            cadence: { type: Type.STRING, description: 'Must be Weekly or Monthly' },
            timeframe: { type: Type.STRING },
            linkedSkill: { type: Type.STRING },
          },
          required: ['title', 'description', 'stage', 'cadence', 'timeframe', 'linkedSkill'],
        },
      },
    },
  });

  const raw = JSON.parse((response.text ?? '[]').trim()) as Array<{
    title: string;
    description: string;
    stage: string;
    cadence: string;
    timeframe: string;
    linkedSkill: string;
  }>;

  return raw.slice(0, 8).map((item, idx) => ({
    id: `ai-rm-${Date.now()}-${idx}`,
    title: item.title,
    description: item.description,
    stage:
      item.stage === 'Intermediate' || item.stage === 'Advanced' ? item.stage : 'Beginner',
    cadence: item.cadence === 'Monthly' ? 'Monthly' : 'Weekly',
    timeframe: item.timeframe,
    completed: false,
    linkedSkill: item.linkedSkill,
  }));
}

export async function generateProjectIdeasAI(state: CareerOSState): Promise<Array<Omit<ProjectItem, 'id' | 'status' | 'githubUrl' | 'liveUrl'>>> {
  const ai = getGeminiClient();
  const gaps = state.skills
    .sort((a, b) => (b.targetLevel - b.currentLevel) - (a.targetLevel - a.currentLevel))
    .slice(0, 3)
    .map((s) => s.name)
    .join(', ');

  const existingTitles = state.projects.map((p) => p.title).join(', ');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Suggest 3 standout portfolio project ideas for a college student pursuing "${state.profile.careerGoal}".
Top skills to strengthen: ${gaps}.
Existing projects to avoid duplicating: ${existingTitles || 'None yet'}.
Each project should be portfolio-worthy for internship recruiters, solvable in 2–4 weeks, and include specific engineering highlights.`,
    config: {
      systemInstruction:
        'You are a staff engineer mentoring university students on portfolio projects that stand out to hiring managers.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            tagline: { type: Type.STRING },
            description: { type: Type.STRING },
            techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
            difficulty: { type: Type.STRING, description: 'Beginner, Intermediate, or Advanced' },
            careerAlignment: { type: Type.STRING },
            highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['title', 'tagline', 'description', 'techStack', 'difficulty', 'careerAlignment', 'highlights'],
        },
      },
    },
  });

  const raw = JSON.parse((response.text ?? '[]').trim()) as Array<{
    title: string;
    tagline: string;
    description: string;
    techStack: string[];
    difficulty: string;
    careerAlignment: string;
    highlights: string[];
  }>;

  return raw.slice(0, 3).map((p) => ({
    title: p.title,
    tagline: p.tagline,
    description: p.description,
    techStack: p.techStack.slice(0, 5),
    difficulty: p.difficulty === 'Beginner' || p.difficulty === 'Advanced' ? p.difficulty : 'Intermediate',
    careerAlignment: p.careerAlignment || state.profile.careerGoal,
    highlights: p.highlights.slice(0, 3),
  }));
}

export async function generateIdentityCopyAI(state: CareerOSState): Promise<{
  summary: string;
  linkedinHeadline: string;
  bioShort: string;
  bioMedium: string;
}> {
  const ai = getGeminiClient();
  const completedProjects = state.projects
    .map((p) => `${p.title} (${p.techStack.join(', ')})`)
    .join('; ');
  const topSkills = [...state.skills]
    .sort((a, b) => b.currentLevel - a.currentLevel)
    .slice(0, 5)
    .map((s) => s.name)
    .join(', ');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Generate crisp, credible professional identity copy for this college student:
Name: ${state.profile.name}
College & Degree: ${state.profile.degree} at ${state.profile.college} (${state.profile.year})
Target Career Goal: ${state.profile.careerGoal}
Top Skills: ${topSkills}
Projects: ${completedProjects || 'Building foundational projects'}
Interests: ${state.profile.interests.join(', ')}

Return:
1. summary: 2-sentence resume summary
2. linkedinHeadline: 1-line LinkedIn headline (under 140 chars)
3. bioShort: 1-sentence third-person speaker/portfolio bio
4. bioMedium: 2-3 sentence third-person portfolio bio`,
    config: {
      systemInstruction:
        'Write grounded, human, buzzword-free career copy. Avoid clichés like "passionate rockstar" or "synergy".',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          linkedinHeadline: { type: Type.STRING },
          bioShort: { type: Type.STRING },
          bioMedium: { type: Type.STRING },
        },
        required: ['summary', 'linkedinHeadline', 'bioShort', 'bioMedium'],
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim()) as {
    summary: string;
    linkedinHeadline: string;
    bioShort: string;
    bioMedium: string;
  };
}

export async function generateInterviewPrepAI(
  state: CareerOSState,
  job: Pick<JobListing, 'title' | 'company' | 'requiredSkills' | 'description'>
): Promise<{
  resumeTips: string[];
  technicalQuestions: Array<{ question: string; focus: string; talkingPoint: string }>;
  behavioralPrompt: string;
}> {
  const ai = getGeminiClient();
  const projectList = state.projects.map((p) => `${p.title}: ${p.tagline}`).join('; ');
  const skillsList = state.skills.map((s) => `${s.name} (${s.currentLevel}%)`).join(', ');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Prepare interview guidance and resume feedback for this student applying to:
Role: ${job.title} at ${job.company}
Required Skills: ${job.requiredSkills.join(', ')}
Description: ${job.description}

Student Skills: ${skillsList}
Student Projects: ${projectList || 'None added yet'}
Resume Summary: ${state.resume.summary || 'Not written yet'}`,
    config: {
      systemInstruction:
        'You are a technical hiring manager. Provide actionable, role-specific resume tweaks and realistic interview questions.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          resumeTips: { type: Type.ARRAY, items: { type: Type.STRING } },
          technicalQuestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                focus: { type: Type.STRING },
                talkingPoint: { type: Type.STRING },
              },
              required: ['question', 'focus', 'talkingPoint'],
            },
          },
          behavioralPrompt: { type: Type.STRING },
        },
        required: ['resumeTips', 'technicalQuestions', 'behavioralPrompt'],
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim()) as {
    resumeTips: string[];
    technicalQuestions: Array<{ question: string; focus: string; talkingPoint: string }>;
    behavioralPrompt: string;
  };
}

export async function runCareerAgentAI(
  state: CareerOSState,
  userMessage: string
): Promise<{
  reply: string;
  suggestedModule: ModuleId;
  suggestedLabel: string;
}> {
  const ai = getGeminiClient();

  const completedTasks = state.roadmapTasks.filter((t) => t.completed).length;
  const skillGaps = state.skills
    .filter((s) => s.targetLevel > s.currentLevel)
    .sort((a, b) => b.targetLevel - b.currentLevel - (a.targetLevel - a.currentLevel))
    .slice(0, 3)
    .map((s) => `${s.name} (${s.currentLevel}%/${s.targetLevel}%)`)
    .join(', ');
  const projects = state.projects.map((p) => `${p.title} [${p.status}]`).join(', ');
  const apps = state.applications.map((a) => `${a.title} @ ${a.company} (${a.status})`).join(', ');
  const bookmarkedOpps = state.opportunities
    .filter((o) => o.bookmarked)
    .map((o) => `${o.title} (deadline ${o.deadline})`)
    .join(', ');

  const recentHistory = state.agentMessages
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : 'CareerOS Agent'}: ${m.content}`)
    .join('\n');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `LIVE STUDENT WORKSPACE SNAPSHOT:
- Student: ${state.profile.name}, ${state.profile.year}, ${state.profile.degree} at ${state.profile.college}
- Current Career Goal: ${state.profile.careerGoal}
- Roadmap Progress: ${completedTasks}/${state.roadmapTasks.length} tasks completed
- Top Skill Gaps: ${skillGaps || 'None'}
- Portfolio Projects: ${projects || 'None yet'}
- Bookmarked Opportunities: ${bookmarkedOpps || 'None'}
- Active Job Applications: ${apps || 'None yet'}
- Resume Summary Set: ${state.resume.summary ? 'Yes' : 'No'}

RECENT CONVERSATION:
${recentHistory}

NEW STUDENT MESSAGE:
${userMessage}

Respond directly, referencing the student's actual data above. Keep the reply crisp (under 180 words), structured with concrete next actions, and pick the single most relevant CareerOS module for the follow-up button.`,
    config: {
      systemInstruction:
        'You are the CareerOS AI Career Agent, the central intelligence connecting Discovery, Roadmap, Learn & Upskill, Build & Showcase, Opportunities, Professional Identity, and Internships & Jobs. Give specific, grounded advice based strictly on the student snapshot.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          suggestedModule: {
            type: Type.STRING,
            description:
              'One of: dashboard, discover, roadmap, learn, build, opportunities, identity, jobs, agent',
          },
          suggestedLabel: {
            type: Type.STRING,
            description: 'Short 2-4 word button label for the suggested module',
          },
        },
        required: ['reply', 'suggestedModule', 'suggestedLabel'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    reply?: string;
    suggestedModule?: string;
    suggestedLabel?: string;
  };

  const validModules: ModuleId[] = [
    'dashboard',
    'discover',
    'roadmap',
    'learn',
    'build',
    'opportunities',
    'identity',
    'jobs',
    'agent',
  ];
  const mod = validModules.includes(parsed.suggestedModule as ModuleId)
    ? (parsed.suggestedModule as ModuleId)
    : 'roadmap';

  return {
    reply: parsed.reply || 'Here is your next recommended step based on your CareerOS workspace.',
    suggestedModule: mod,
    suggestedLabel: parsed.suggestedLabel || 'Open Module',
  };
}

export { parseAiError };
