import { ArrowRight, Bot, Calendar, Loader2, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api } from '../../lib/api.ts';
import type { CareerOSState, ModuleId, ReadinessBreakdown } from '../../types/careeros.ts';

interface AgentModuleProps {
  state: CareerOSState;
  readiness: ReadinessBreakdown;
  token: string;
  onUpdateState: (updater: (prev: CareerOSState) => CareerOSState) => void;
  onNavigate: (mod: ModuleId) => void;
}

const QUICK_PROMPTS = [
  'Analyze my top skill gaps and build my 7-day study plan',
  'Which portfolio project should I build next for internships?',
  'Prep me for my upcoming technical interview',
  'Audit my career readiness across all 8 modules',
];

export function AgentModule({
  state,
  readiness,
  token,
  onUpdateState,
  onNavigate,
}: AgentModuleProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nextTask = state.roadmapTasks.find((t) => !t.completed);
  const nextBookmarked = state.opportunities.find((o) => o.bookmarked);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;
    setError(null);
    const trimmed = text.trim();

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user' as const,
      content: trimmed,
      timestamp: 'Just now',
    };

    onUpdateState((prev) => ({
      ...prev,
      agentMessages: [...prev.agentMessages, userMsg],
    }));
    setInput('');
    setLoading(true);

    try {
      const res = await api.aiAgent(token, state, trimmed);
      onUpdateState((prev) => ({
        ...prev,
        agentMessages: [
          ...prev.agentMessages,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: res.reply,
            timestamp: 'Just now',
            suggestedModule: res.suggestedModule,
            suggestedLabel: res.suggestedLabel,
          },
        ],
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to get response from AI Career Agent.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-blue-400">Module 08 · Central Intelligence</p>
        <h1 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
          AI Career Agent
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
          Connected to all 8 modules in real time — ask about skill gaps, weekly focus, projects,
          or interview strategy grounded in your actual workspace state.
        </p>
      </div>

      {/* Personalized Daily & Weekly Recommendations derived from live modules */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs font-medium text-blue-400">Today's Focus</p>
          <p className="mt-2 text-sm font-semibold text-white">
            {nextTask ? nextTask.title : 'All roadmap milestones complete'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {nextTask
              ? `${nextTask.stage} · ${nextTask.timeframe}`
              : 'Generate a next-level roadmap in Module 02.'}
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs font-medium text-violet-400">This Week's Skill Priority</p>
          <p className="mt-2 text-sm font-semibold text-white">
            {readiness.topSkillGaps[0]
              ? `Close ${readiness.topSkillGaps[0].name} (${readiness.topSkillGaps[0].currentLevel}% -> ${readiness.topSkillGaps[0].targetLevel}%)`
              : 'Maintain core skill mastery'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Weekly budget: {state.assessment.weeklyHours} hrs/week
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs font-medium text-amber-300">Upcoming Deadline</p>
          <p className="mt-2 text-sm font-semibold text-white">
            {nextBookmarked ? nextBookmarked.title : 'Explore hackathons & fellowships'}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            {nextBookmarked ? `Due ${nextBookmarked.deadline}` : 'Bookmark an opportunity in Module 05'}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Chat Interface */}
        <div className="glass-surface flex h-[560px] flex-col justify-between rounded-2xl p-5 lg:col-span-8">
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {state.agentMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-800 bg-slate-950/75 text-slate-200'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-blue-400">
                      <Bot className="h-3.5 w-3.5" />
                      <span>CareerOS Agent</span>
                    </div>
                  )}
                  <p className="whitespace-pre-line">{msg.content}</p>
                  {msg.suggestedModule && msg.suggestedLabel && (
                    <button
                      type="button"
                      onClick={() => onNavigate(msg.suggestedModule!)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-300 hover:bg-blue-500/20 transition-colors cursor-pointer"
                    >
                      {msg.suggestedLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-400 px-2">
                <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
                CareerOS Agent is synthesizing your connected workspace...
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-slate-800/80 pt-4 space-y-3">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {error}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendMessage(prompt)}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-300 hover:border-blue-500/50 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your roadmap, skill gaps, projects, resume, or interviews..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-all cursor-pointer disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </button>
            </form>
          </div>
        </div>

        {/* Live Context Sidebar */}
        <aside className="glass-surface h-fit rounded-2xl p-6 space-y-4 lg:col-span-4">
          <h2 className="font-display text-lg font-semibold text-white">
            Connected Workspace Context
          </h2>
          <p className="text-xs text-slate-400">
            Data automatically shared with the AI Career Agent on every turn:
          </p>

          <dl className="space-y-3 text-xs border-t border-slate-800/80 pt-4">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-400">Target Career</dt>
              <dd className="font-semibold text-white text-right">{state.profile.careerGoal}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-400">Readiness Score</dt>
              <dd className="font-mono-num font-semibold text-blue-400">
                {readiness.overallScore} / 100
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-400">Roadmap Progress</dt>
              <dd className="font-mono-num text-white">{readiness.roadmapCompletionPct}%</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-400">Portfolio Projects</dt>
              <dd className="font-mono-num text-white">{state.projects.length}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-400">Active Applications</dt>
              <dd className="font-mono-num text-white">{state.applications.length}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-400">Top Gap</dt>
              <dd className="text-amber-300 text-right">
                {readiness.topSkillGaps[0]?.name || 'None'}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
