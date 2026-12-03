import { Check, CheckCircle2, Circle, Copy, Loader2, Printer, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../lib/api.ts';
import type { CareerOSState, ReadinessBreakdown } from '../../types/careeros.ts';

interface IdentityModuleProps {
  state: CareerOSState;
  readiness: ReadinessBreakdown;
  token: string;
  onUpdateState: (updater: (prev: CareerOSState) => CareerOSState) => void;
}

export function IdentityModule({
  state,
  readiness,
  token,
  onUpdateState,
}: IdentityModuleProps) {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'resume' | 'linkedin' | 'portfolio'>('resume');

  const { profile, resume, skills, projects } = state;

  async function handleGenerateAiIdentity() {
    setAiError(null);
    setAiLoading(true);
    try {
      const res = await api.aiIdentity(token, state);
      onUpdateState((prev) => ({
        ...prev,
        resume: {
          ...prev.resume,
          summary: res.summary,
          linkedinHeadline: res.linkedinHeadline,
          bioShort: res.bioShort,
          bioMedium: res.bioMedium,
        },
        activities: [
          {
            id: `act-${Date.now()}`,
            module: 'identity',
            action: 'Generated AI resume summary, LinkedIn headline, and portfolio bios',
            timestamp: 'Just now',
          },
          ...prev.activities.slice(0, 12),
        ],
      }));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI identity copy.');
    } finally {
      setAiLoading(false);
    }
  }

  function updateProfileField(field: keyof typeof profile, value: string) {
    onUpdateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        [field]: value,
      },
    }));
  }

  function updateResumeField(field: 'summary' | 'gpa' | 'bioShort' | 'bioMedium' | 'linkedinHeadline', value: string) {
    onUpdateState((prev) => ({
      ...prev,
      resume: {
        ...prev.resume,
        [field]: value,
      },
    }));
  }

  function toggleLinkedinItem(id: string) {
    onUpdateState((prev) => ({
      ...prev,
      resume: {
        ...prev.resume,
        linkedinChecklist: prev.resume.linkedinChecklist.map((item) =>
          item.id === id ? { ...item, done: !item.done } : item
        ),
      },
    }));
  }

  async function copyText(key: string, value: string) {
    if (!value.trim()) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-blue-400">Module 06 · Brand & Resume</p>
          <h1 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
            Professional Identity
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            Your resume, LinkedIn profile, and portfolio bio automatically pull live skills and
            completed projects from Modules 03 and 04.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateAiIdentity}
          disabled={aiLoading}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-all cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-60"
        >
          {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {aiLoading ? 'Drafting Copy...' : 'Generate AI Resume & Bio Copy'}
        </button>
      </div>

      {aiError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
        >
          {aiError}
        </div>
      )}

      {/* Profile Completion Strip */}
      <section className="glass-surface rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Profile Completion Tracker
            </h2>
            <p className="text-xs text-slate-400">
              Add your GitHub, LinkedIn, summary, and bio to maximize recruiter visibility
            </p>
          </div>
          <span className="font-mono-num text-2xl font-bold text-blue-400">
            {readiness.profileCompletionPct}%
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
            style={{ width: `${readiness.profileCompletionPct}%` }}
          />
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">GitHub URL</label>
            <input
              type="url"
              value={profile.githubUrl}
              onChange={(e) => updateProfileField('githubUrl', e.target.value)}
              placeholder="https://github.com/username"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">LinkedIn URL</label>
            <input
              type="url"
              value={profile.linkedinUrl}
              onChange={(e) => updateProfileField('linkedinUrl', e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Portfolio URL</label>
            <input
              type="url"
              value={profile.portfolioUrl}
              onChange={(e) => updateProfileField('portfolioUrl', e.target.value)}
              placeholder="https://yoursite.dev"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">GPA (Optional)</label>
            <input
              type="text"
              value={resume.gpa}
              onChange={(e) => updateResumeField('gpa', e.target.value)}
              placeholder="3.80 / 4.00"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-1 w-fit">
        {(
          [
            { id: 'resume', label: 'Resume Builder & Preview' },
            { id: 'linkedin', label: 'LinkedIn Optimizer' },
            { id: 'portfolio', label: 'Bio & Portfolio Preview' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'resume' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Editor */}
          <div className="glass-surface rounded-2xl p-6 space-y-5 lg:col-span-5">
            <h2 className="font-display text-lg font-semibold text-white">Resume Content Editor</h2>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Professional Summary
              </label>
              <textarea
                rows={4}
                value={resume.summary}
                onChange={(e) => updateResumeField('summary', e.target.value)}
                placeholder="Write a 2-sentence summary or click Generate AI Resume & Bio Copy above."
                className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="border-t border-slate-800/80 pt-4 text-xs text-slate-400 space-y-1.5">
              <p className="font-semibold text-slate-200">Auto-Synced Workspace Sections</p>
              <p>
                Skills synced: <strong className="text-white">{skills.length}</strong> (from Learn &
                Upskill)
              </p>
              <p>
                Projects synced:{' '}
                <strong className="text-white">
                  {projects.filter((p) => p.status !== 'Planned').length}
                </strong>{' '}
                (from Build & Showcase)
              </p>
            </div>
          </div>

          {/* Live Clean Resume Document Preview */}
          <div className="rounded-2xl border border-slate-700 bg-slate-950 p-7 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
              <div>
                <h3 className="font-display text-2xl font-bold text-white">{profile.name}</h3>
                <p className="mt-1 text-xs text-slate-300">
                  {profile.email}
                  {profile.location ? ` · ${profile.location}` : ''}
                  {profile.githubUrl ? ` · ${profile.githubUrl}` : ''}
                  {profile.linkedinUrl ? ` · ${profile.linkedinUrl}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500 cursor-pointer shrink-0"
              >
                <Printer className="h-3.5 w-3.5" />
                Print PDF
              </button>
            </div>

            {resume.summary && (
              <div className="mb-5">
                <p className="text-xs font-semibold text-blue-400 mb-1">Summary</p>
                <p className="text-xs leading-relaxed text-slate-200">{resume.summary}</p>
              </div>
            )}

            <div className="mb-5">
              <p className="text-xs font-semibold text-blue-400 mb-1">Education</p>
              <div className="flex items-center justify-between text-xs text-slate-200">
                <span className="font-semibold">{profile.college}</span>
                <span>{profile.year}</span>
              </div>
              <p className="text-xs text-slate-300">
                {profile.degree}
                {resume.gpa ? ` · GPA: ${resume.gpa}` : ''}
              </p>
            </div>

            <div className="mb-5">
              <p className="text-xs font-semibold text-blue-400 mb-1.5">Technical & Core Skills</p>
              <p className="text-xs leading-relaxed text-slate-200">
                {skills
                  .filter((s) => s.currentLevel >= 40)
                  .map((s) => s.name)
                  .join(' · ')}
              </p>
            </div>

            {resume.experience.length > 0 && (
              <div className="mb-5">
                <p className="text-xs font-semibold text-blue-400 mb-1.5">Experience</p>
                {resume.experience.map((exp) => (
                  <div key={exp.id} className="mb-3">
                    <div className="flex items-center justify-between text-xs text-white font-semibold">
                      <span>
                        {exp.role} — {exp.org}
                      </span>
                      <span className="text-slate-400 font-normal">{exp.period}</span>
                    </div>
                    <ul className="mt-1 list-disc pl-4 space-y-0.5 text-xs text-slate-300">
                      {exp.bullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            <div>
              <p className="text-xs font-semibold text-blue-400 mb-1.5">Selected Projects</p>
              {projects.filter((p) => p.status !== 'Planned').length === 0 ? (
                <p className="text-xs text-slate-500">
                  Move a project to In Progress or Completed in Build & Showcase to appear here.
                </p>
              ) : (
                <div className="space-y-3">
                  {projects
                    .filter((p) => p.status !== 'Planned')
                    .map((proj) => (
                      <div key={proj.id}>
                        <p className="text-xs font-semibold text-white">
                          {proj.title}{' '}
                          <span className="font-normal text-slate-400">
                            · {proj.techStack.join(', ')}
                          </span>
                        </p>
                        <p className="text-xs text-slate-300">{proj.tagline}</p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'linkedin' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="glass-surface rounded-2xl p-6 space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-white">LinkedIn Headline</h2>
              <button
                type="button"
                onClick={() => copyText('headline', resume.linkedinHeadline)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                {copiedKey === 'headline' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === 'headline' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <input
              type="text"
              value={resume.linkedinHeadline}
              onChange={(e) => updateResumeField('linkedinHeadline', e.target.value)}
              placeholder="CS @ University | Building Full-Stack AI Systems | Seeking Summer 2027 Internships"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
            <p className="text-xs text-slate-400">
              Formula: [Degree & School] | [What You Build / Focus] | [Target Internship Timeline]
            </p>
          </div>

          <div className="glass-surface rounded-2xl p-6 lg:col-span-6">
            <h2 className="font-display text-lg font-semibold text-white">
              LinkedIn Optimization Checklist
            </h2>
            <div className="mt-4 space-y-3">
              {resume.linkedinChecklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleLinkedinItem(item.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-left hover:border-slate-700 transition-colors cursor-pointer"
                >
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-500 shrink-0" />
                  )}
                  <span className={`text-sm ${item.done ? 'line-through text-slate-400' : 'text-slate-200'}`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'portfolio' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="glass-surface rounded-2xl p-6 space-y-5 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-300">Short Bio (1 sentence)</label>
                <button
                  type="button"
                  onClick={() => copyText('bioShort', resume.bioShort)}
                  className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
                >
                  {copiedKey === 'bioShort' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <textarea
                rows={2}
                value={resume.bioShort}
                onChange={(e) => updateResumeField('bioShort', e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Portfolio About Bio (2–3 sentences)
                </label>
                <button
                  type="button"
                  onClick={() => copyText('bioMedium', resume.bioMedium)}
                  className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
                >
                  {copiedKey === 'bioMedium' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <textarea
                rows={4}
                value={resume.bioMedium}
                onChange={(e) => updateResumeField('bioMedium', e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Live Portfolio Header Card Preview */}
          <div className="glass-surface-elevated rounded-2xl p-7 lg:col-span-6">
            <p className="text-xs font-medium text-blue-400">Personal Portfolio Preview</p>
            <div className="mt-4 flex items-center gap-4">
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-full object-cover border border-slate-700"
              />
              <div>
                <h3 className="font-display text-xl font-bold text-white">{profile.name}</h3>
                <p className="text-xs text-slate-400">
                  {profile.degree} · {profile.college}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-200">
              {resume.bioMedium || resume.bioShort || 'Generate or write your portfolio bio on the left.'}
            </p>
            <div className="mt-5 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
              Featured builds: {projects.map((p) => p.title).join(' · ') || 'No projects added yet'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
