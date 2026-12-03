import { ArrowUpRight, Briefcase, Check, Loader2, Search, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../lib/api.ts';
import type { CareerOSState, JobApplication, JobListing } from '../../types/careeros.ts';
import { computeJobMatchScore } from '../../utils/readiness.ts';

interface JobsModuleProps {
  state: CareerOSState;
  token: string;
  onUpdateState: (updater: (prev: CareerOSState) => CareerOSState) => void;
}

export function JobsModule({ state, token, onUpdateState }: JobsModuleProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | JobListing['type']>('All');
  const [viewMode, setViewMode] = useState<'discover' | 'tracker'>('discover');

  const [prepJob, setPrepJob] = useState<JobListing | null>(null);
  const [prepLoading, setPrepLoading] = useState(false);
  const [prepError, setPrepError] = useState<string | null>(null);
  const [prepData, setPrepData] = useState<{
    resumeTips: string[];
    technicalQuestions: Array<{ question: string; focus: string; talkingPoint: string }>;
    behavioralPrompt: string;
  } | null>(null);

  const filteredJobs = state.jobs
    .filter((job) => {
      if (typeFilter !== 'All' && job.type !== typeFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          job.title.toLowerCase().includes(q) ||
          job.company.toLowerCase().includes(q) ||
          job.location.toLowerCase().includes(q) ||
          job.requiredSkills.some((s) => s.toLowerCase().includes(q))
        );
      }
      return true;
    })
    .map((job) => ({
      ...job,
      matchScore: computeJobMatchScore(job.requiredSkills, state.skills),
    }))
    .sort((a, b) => b.matchScore - a.matchScore);

  function trackApplication(job: JobListing, status: JobApplication['status'] = 'Applied') {
    const existing = state.applications.find((a) => a.jobId === job.id);
    if (existing) return;

    const app: JobApplication = {
      id: `app-${Date.now()}`,
      jobId: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      status,
      appliedDate: new Date().toISOString().slice(0, 10),
      notes: '',
    };
    onUpdateState((prev) => ({
      ...prev,
      applications: [app, ...prev.applications],
      activities: [
        {
          id: `act-${Date.now()}`,
          module: 'jobs',
          action: `${status === 'Saved' ? 'Saved' : 'Applied to'} ${job.title} at ${job.company}`,
          timestamp: 'Just now',
        },
        ...prev.activities.slice(0, 12),
      ],
    }));
  }

  function updateAppStatus(appId: string, status: JobApplication['status']) {
    onUpdateState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => (a.id === appId ? { ...a, status } : a)),
    }));
  }

  function updateAppNotes(appId: string, notes: string) {
    onUpdateState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => (a.id === appId ? { ...a, notes } : a)),
    }));
  }

  async function handleRunInterviewPrep(job: JobListing) {
    setPrepJob(job);
    setPrepData(null);
    setPrepError(null);
    setPrepLoading(true);
    try {
      const res = await api.aiInterviewPrep(token, state, job);
      setPrepData(res);
    } catch (err) {
      setPrepError(err instanceof Error ? err.message : 'Unable to generate interview prep.');
    } finally {
      setPrepLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-blue-400">Module 07 · Roles & Pipeline</p>
          <h1 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
            Internships & Entry-Level Jobs
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            Listings are ranked by live Skill Match % against your Module 03 skill levels. Track
            applications and run role-specific interview preparation.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-1 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('discover')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'discover' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Role Discovery ({filteredJobs.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('tracker')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'tracker' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Application Tracker ({state.applications.length})
          </button>
        </div>
      </div>

      {viewMode === 'discover' ? (
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by role, skill, company, or location..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950/80 pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-1 w-fit">
              {(['All', 'Internship', 'Co-op', 'New Grad'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    typeFilter === t ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredJobs.map((job) => {
              const tracked = state.applications.find((a) => a.jobId === job.id);
              return (
                <article key={job.id} className="glass-surface rounded-2xl p-6">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="font-semibold text-blue-400">{job.company}</span>
                        <span aria-hidden="true">·</span>
                        <span>{job.type}</span>
                        <span aria-hidden="true">·</span>
                        <span>{job.location}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num text-emerald-300">{job.compensation}</span>
                      </div>
                      <h2 className="font-display text-xl font-bold text-white">{job.title}</h2>
                      <p className="text-sm text-slate-300">{job.description}</p>
                      <p className="pt-1 text-xs text-slate-400">
                        Required skills:{' '}
                        <span className="text-slate-200">{job.requiredSkills.join(' · ')}</span>
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-3 lg:items-end shrink-0">
                      <span className="font-mono-num text-lg font-bold text-blue-400">
                        {job.matchScore}% Skill Match
                      </span>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleRunInterviewPrep(job)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/20 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Interview Prep
                        </button>

                        {tracked ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300">
                            <Check className="h-3.5 w-3.5" />
                            Tracked ({tracked.status})
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => trackApplication(job, 'Applied')}
                            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Track Application
                          </button>
                        )}

                        <a
                          href={job.applyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500 transition-colors whitespace-nowrap"
                        >
                          Apply
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <div className="glass-surface rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-white mb-4">
            Application Tracking Dashboard
          </h2>
          {state.applications.length === 0 ? (
            <div className="py-10 text-center">
              <Briefcase className="mx-auto h-8 w-8 text-slate-500" />
              <p className="mt-3 text-sm font-semibold text-white">No tracked applications yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Switch to Role Discovery and click "Track Application" on any internship.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {state.applications.map((app) => (
                <div key={app.id} className="py-4 first:pt-1 last:pb-0 space-y-3">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {app.title} · <span className="text-blue-400">{app.company}</span>
                      </p>
                      <p className="text-xs text-slate-400">
                        {app.location} · Tracked on{' '}
                        <span className="font-mono-num">{app.appliedDate}</span>
                      </p>
                    </div>
                    <select
                      value={app.status}
                      onChange={(e) =>
                        updateAppStatus(app.id, e.target.value as JobApplication['status'])
                      }
                      aria-label={`Application status for ${app.title}`}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white focus:border-blue-500 focus:outline-none shrink-0"
                    >
                      <option value="Saved">Saved</option>
                      <option value="Applied">Applied</option>
                      <option value="Interviewing">Interviewing</option>
                      <option value="Offer">Offer</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={app.notes}
                    onChange={(e) => updateAppNotes(app.id, e.target.value)}
                    placeholder="Add recruiter contact, OA deadline, or interview prep notes..."
                    className="w-full rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Interview Prep Modal Drawer */}
      {prepJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-surface-elevated max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <p className="text-xs font-medium text-violet-300">
                  AI Interview & Resume Prep · {prepJob.company}
                </p>
                <h2 className="font-display mt-1 text-xl font-bold text-white">{prepJob.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setPrepJob(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                aria-label="Close interview prep"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {prepLoading && (
              <div className="flex items-center gap-3 py-10 text-sm text-slate-300 justify-center">
                <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                Generating tailored resume tips and interview questions...
              </div>
            )}

            {prepError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                {prepError}
              </div>
            )}

            {prepData && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-semibold text-blue-400 mb-2">
                    Resume Tweaks for This Role
                  </h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-200">
                    {prepData.resumeTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-blue-400 mb-2">
                    Targeted Technical Questions
                  </h3>
                  <div className="space-y-3">
                    {prepData.technicalQuestions.map((q, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                      >
                        <p className="text-sm font-semibold text-white">{q.question}</p>
                        <p className="mt-1 text-xs text-violet-300">Focus: {q.focus}</p>
                        <p className="mt-1.5 text-xs text-slate-300">
                          Talking point: {q.talkingPoint}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <h3 className="text-xs font-semibold text-blue-400 mb-1">
                    Behavioral Prompt Practice
                  </h3>
                  <p className="text-sm text-slate-200">{prepData.behavioralPrompt}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
