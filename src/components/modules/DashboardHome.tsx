import { ArrowRight, Bot, Calendar, CheckCircle2, Loader2, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api } from '../../lib/api.ts';
import type { CareerOSState, ModuleId, ReadinessBreakdown } from '../../types/careeros.ts';

interface DashboardHomeProps {
  state: CareerOSState;
  readiness: ReadinessBreakdown;
  token: string;
  onNavigate: (module: ModuleId) => void;
  onUpdateState: (updater: (prev: CareerOSState) => CareerOSState) => void;
}

export function DashboardHome({
  state,
  readiness,
  token,
  onNavigate,
  onUpdateState,
}: DashboardHomeProps) {
  const [quickPrompt, setQuickPrompt] = useState('');
  const [agentReply, setAgentReply] = useState<{
    reply: string;
    suggestedModule: ModuleId;
    suggestedLabel: string;
  } | null>(null);
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);

  const { profile, skills, roadmapTasks, opportunities, activities, applications } = state;
  const completedTasks = roadmapTasks.filter((t) => t.completed).length;
  const upcomingOpps = opportunities.filter((o) => o.bookmarked).slice(0, 3);
  const displayedOpps = upcomingOpps.length > 0 ? upcomingOpps : opportunities.slice(0, 2);

  // SVG circular gauge geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (readiness.overallScore / 100) * circumference;

  async function handleQuickAgent(e: FormEvent) {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    setAgentError(null);
    setAgentLoading(true);
    try {
      const res = await api.aiAgent(token, state, quickPrompt.trim());
      setAgentReply(res);
      onUpdateState((prev) => ({
        ...prev,
        agentMessages: [
          ...prev.agentMessages,
          {
            id: `u-${Date.now()}`,
            role: 'user',
            content: quickPrompt.trim(),
            timestamp: 'Just now',
          },
          {
            id: `a-${Date.now() + 1}`,
            role: 'assistant',
            content: res.reply,
            timestamp: 'Just now',
            suggestedModule: res.suggestedModule,
            suggestedLabel: res.suggestedLabel,
          },
        ],
      }));
      setQuickPrompt('');
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : 'Unable to reach AI Career Agent.');
    } finally {
      setAgentLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header & Profile Snapshot */}
      <section className="glass-surface rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-2xl object-cover border border-slate-700 shrink-0"
            />
            <div>
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Welcome back, {profile.name.split(' ')[0]}
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                {profile.degree} · {profile.college} · {profile.year}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                <span>
                  Current Goal:{' '}
                  <strong className="font-semibold text-blue-300">{profile.careerGoal}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Applications Active:{' '}
                  <strong className="font-mono-num text-white">{applications.length}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Projects Shipped:{' '}
                  <strong className="font-mono-num text-white">
                    {state.projects.filter((p) => p.status === 'Completed').length}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="rounded-lg border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/60 transition-colors cursor-pointer whitespace-nowrap"
            >
              Adjust Career Goal
            </button>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-all cursor-pointer whitespace-nowrap"
            >
              Continue Roadmap
            </button>
          </div>
        </div>
      </section>

      {/* Primary KPI Row: Career Readiness + Roadmap Progress + Profile Completion */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Career Readiness Gauge */}
        <div className="glass-surface rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Career Readiness Score</h2>
            <span className="font-mono-num text-xs text-slate-400">Live 100-pt Index</span>
          </div>

          <div className="mt-5 flex items-center gap-6">
            <div className="relative h-32 w-32 shrink-0">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.14)"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="url(#readinessGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-500"
                />
                <defs>
                  <linearGradient id="readinessGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-num text-3xl font-bold text-white">
                  {readiness.overallScore}
                </span>
                <span className="text-[11px] text-slate-400">of 100</span>
              </div>
            </div>

            <div className="flex-1 space-y-2 text-xs">
              {[
                { label: 'Discovery & Fit', val: readiness.discoveryScore, max: 15 },
                { label: 'Roadmap Execution', val: readiness.roadmapScore, max: 25 },
                { label: 'Skills & Courses', val: readiness.skillsScore, max: 20 },
                { label: 'Portfolio Projects', val: readiness.projectsScore, max: 20 },
                { label: 'Identity & Pipeline', val: readiness.identityScore + readiness.applicationsScore, max: 20 },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2">
                  <span className="text-slate-300 truncate">{row.label}</span>
                  <span className="font-mono-num text-slate-200 shrink-0">
                    {row.val}/{row.max}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Skills Progress & Roadmap Completion */}
        <div className="glass-surface rounded-2xl p-6 lg:col-span-7 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Skills Progress vs. Target Benchmarks
              </h2>
              <p className="text-xs text-slate-400">
                Top skills calibrated for {profile.careerGoal}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
            >
              Manage Skills →
            </button>
          </div>

          <div className="mt-5 space-y-3.5">
            {skills.slice(0, 5).map((sk) => {
              const gap = sk.targetLevel - sk.currentLevel;
              return (
                <div key={sk.id}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-200">
                      {sk.name}{' '}
                      <span className="text-slate-500 font-normal">· {sk.category}</span>
                    </span>
                    <span className="font-mono-num text-slate-300">
                      {sk.currentLevel}%{' '}
                      <span className="text-slate-500">/ {sk.targetLevel}% target</span>
                      {gap > 15 && (
                        <span className="ml-2 text-amber-400">(-{gap}% gap)</span>
                      )}
                    </span>
                  </div>
                  <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
                      style={{ width: `${sk.currentLevel}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-white/70"
                      style={{ left: `${sk.targetLevel}%` }}
                      title={`Target benchmark: ${sk.targetLevel}%`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Roadmap Completion Footer Strip */}
          <div className="mt-6 flex flex-col gap-2 border-t border-slate-800/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-300">
              Roadmap Completion:{' '}
              <strong className="font-mono-num text-white">
                {readiness.roadmapCompletionPct}%
              </strong>{' '}
              <span className="text-slate-500">
                ({completedTasks} of {roadmapTasks.length} milestones completed)
              </span>
            </div>
            <div className="text-xs text-slate-300">
              Identity Profile:{' '}
              <strong className="font-mono-num text-white">
                {readiness.profileCompletionPct}%
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Next Steps + AI Career Agent Widget */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Recommended Next Steps */}
        <div className="glass-surface rounded-2xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">
              Recommended Next Steps
            </h2>
            <span className="text-xs text-slate-400">Cross-module priorities</span>
          </div>

          <div className="mt-4 divide-y divide-slate-800/80">
            {readiness.nextSteps.map((step) => (
              <div
                key={step.id}
                className="flex flex-col justify-between gap-3 py-4 first:pt-1 last:pb-0 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">{step.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{step.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(step.module)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-blue-300 hover:border-blue-500/60 hover:text-white transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                >
                  {step.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* AI Career Agent Quick Widget */}
        <div className="glass-surface-elevated rounded-2xl p-6 lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Bot className="h-5 w-5 text-blue-400" />
                <h2 className="font-display text-lg font-semibold text-white">
                  AI Career Agent
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('agent')}
                className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                Open Full Agent →
              </button>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Connected to your skills, roadmap, projects, and internship applications.
            </p>

            {agentError && (
              <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                {agentError}
              </div>
            )}

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              {agentLoading ? (
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
                  Analyzing your workspace snapshot with Gemini...
                </div>
              ) : agentReply ? (
                <div>
                  <p className="text-sm leading-relaxed text-slate-200 whitespace-pre-line">
                    {agentReply.reply}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate(agentReply.suggestedModule)}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
                  >
                    {agentReply.suggestedLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-slate-300">
                  {state.agentMessages[state.agentMessages.length - 1]?.content}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {[
                'What should I learn next this week?',
                'Which project boosts my resume fastest?',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setQuickPrompt(preset)}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-700 hover:text-white transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            <form onSubmit={handleQuickAgent} className="flex gap-2">
              <input
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="Ask your Career Agent anything..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950/90 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={agentLoading || !quickPrompt.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Ask
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Upcoming Opportunities & Recent Activity */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="glass-surface rounded-2xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">
              Upcoming Opportunities
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
            >
              Browse All →
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-800/80">
            {displayedOpps.map((opp) => (
              <div key={opp.id} className="py-3.5 first:pt-1 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <a
                      href={opp.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-white hover:text-blue-400 transition-colors"
                    >
                      {opp.title}
                    </a>
                    <p className="mt-1 text-xs text-slate-400">
                      {opp.organizer} · {opp.category} · {opp.location}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono-num text-xs text-amber-300 shrink-0">
                    <Calendar className="h-3.5 w-3.5" />
                    {opp.deadline}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-6 lg:col-span-6">
          <h2 className="font-display text-lg font-semibold text-white">Recent Activity</h2>
          <div className="mt-4 divide-y divide-slate-800/80">
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} className="flex items-start justify-between gap-4 py-3 first:pt-1 last:pb-0">
                <div className="flex items-start gap-2.5 min-w-0">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0" />
                  <p className="text-sm text-slate-200">{act.action}</p>
                </div>
                <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                  {act.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
