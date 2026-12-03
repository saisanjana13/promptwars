import { ArrowRight, Check, Compass, Loader2, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api } from '../../lib/api.ts';
import type { CareerMatch, CareerOSState, ModuleId } from '../../types/careeros.ts';

interface DiscoverModuleProps {
  state: CareerOSState;
  token: string;
  onUpdateState: (updater: (prev: CareerOSState) => CareerOSState) => void;
  onNavigate: (mod: ModuleId) => void;
}

export function DiscoverModule({
  state,
  token,
  onUpdateState,
  onNavigate,
}: DiscoverModuleProps) {
  const [problemStyle, setProblemStyle] = useState(state.assessment.problemStyle);
  const [workPreference, setWorkPreference] = useState(state.assessment.workPreference);
  const [impactArea, setImpactArea] = useState(state.assessment.impactArea);
  const [strongestSubject, setStrongestSubject] = useState(state.assessment.strongestSubject);
  const [weeklyHours, setWeeklyHours] = useState(state.assessment.weeklyHours);
  const [interestsInput, setInterestsInput] = useState(state.profile.interests.join(', '));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleRunDiscovery(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const parsedInterests = interestsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const updatedAssessment = {
      problemStyle: problemStyle.trim(),
      workPreference: workPreference.trim(),
      impactArea: impactArea.trim(),
      strongestSubject: strongestSubject.trim(),
      weeklyHours,
      completedAt: new Date().toISOString(),
    };

    // Save assessment & interests immediately
    onUpdateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        interests: parsedInterests.length ? parsedInterests : prev.profile.interests,
      },
      assessment: updatedAssessment,
    }));

    setLoading(true);
    try {
      const res = await api.aiDiscover(token, updatedAssessment);
      onUpdateState((prev) => ({
        ...prev,
        assessment: updatedAssessment,
        careerMatches: res.matches,
        activities: [
          {
            id: `act-${Date.now()}`,
            module: 'discover',
            action: `Ran AI Career Discovery and matched top role: ${res.matches[0]?.title || 'Updated'}`,
            timestamp: 'Just now',
          },
          ...prev.activities.slice(0, 12),
        ],
      }));
      setSuccessMsg('Career Discovery analysis updated with Gemini recommendations.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to run AI Career Discovery. Your assessment inputs were saved.'
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSelectCareerGoal(match: CareerMatch) {
    onUpdateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        careerGoal: match.title,
        headline: `${prev.profile.year} ${prev.profile.degree} student at ${prev.profile.college} targeting ${match.title} roles`,
      },
      activities: [
        {
          id: `act-${Date.now()}`,
          module: 'discover',
          action: `Set primary career goal to ${match.title} (${match.matchScore}% match)`,
          timestamp: 'Just now',
        },
        ...prev.activities.slice(0, 12),
      ],
    }));
    setSuccessMsg(`Primary Career Goal updated to "${match.title}". Roadmap, Learn, and Jobs now align to this target.`);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-blue-400">Module 01 · Career Clarity</p>
          <h1 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
            Discover Your Career Direction
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            Calibrate your problem-solving style, strengths, and weekly availability. Selecting a
            matched career path syncs your Roadmap, Skill Benchmarks, and Internship Feed.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('roadmap')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/60 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          Go to Roadmap
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Assessment Form */}
        <form
          onSubmit={handleRunDiscovery}
          className="glass-surface rounded-2xl p-6 space-y-5 lg:col-span-5"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-800/80 pb-4">
            <Compass className="h-5 w-5 text-blue-400" />
            <h2 className="font-display text-lg font-semibold text-white">
              Interest & Strength Assessment
            </h2>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              What kinds of problems energize you?
            </label>
            <textarea
              rows={2}
              required
              value={problemStyle}
              onChange={(e) => setProblemStyle(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Preferred team & work environment
            </label>
            <input
              type="text"
              required
              value={workPreference}
              onChange={(e) => setWorkPreference(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Strongest coursework or technical domain
            </label>
            <input
              type="text"
              required
              value={strongestSubject}
              onChange={(e) => setStrongestSubject(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Impact areas & interests (comma-separated)
            </label>
            <input
              type="text"
              value={interestsInput}
              onChange={(e) => setInterestsInput(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Impact mission focus
            </label>
            <input
              type="text"
              value={impactArea}
              onChange={(e) => setImpactArea(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label className="font-medium text-slate-300">
                Weekly career prep commitment
              </label>
              <span className="font-mono-num font-semibold text-blue-400">
                {weeklyHours} hrs / week
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={30}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-all cursor-pointer disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? 'Analyzing Matches with AI...' : 'Run AI Career Discovery'}
          </button>
        </form>

        {/* Career Matches Output */}
        <div className="space-y-4 lg:col-span-7">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
            >
              {error}
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">
              {successMsg}
            </div>
          )}

          {state.careerMatches.map((match) => {
            const isCurrentGoal =
              state.profile.careerGoal.toLowerCase() === match.title.toLowerCase();
            return (
              <article
                key={match.id}
                className={`glass-surface rounded-2xl p-6 transition-colors ${
                  isCurrentGoal ? 'border-blue-500/60' : 'hover:border-slate-700'
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-display text-xl font-bold text-white">{match.title}</h3>
                      {match.isAiGenerated && (
                        <span className="text-xs font-medium text-violet-300">· AI Matched</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {match.avgEntrySalary} · {match.growthOutlook}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono-num text-lg font-bold text-blue-400">
                      {match.matchScore}% match
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-200">{match.summary}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  <strong className="text-slate-300">Why it fits:</strong> {match.whyItFits}
                </p>

                <div className="mt-4 flex flex-col justify-between gap-4 border-t border-slate-800/80 pt-4 sm:flex-row sm:items-center">
                  <p className="text-xs text-slate-400">
                    Core skills: <span className="text-slate-200">{match.coreSkills.join(' · ')}</span>
                  </p>

                  <button
                    type="button"
                    onClick={() => handleSelectCareerGoal(match)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors shrink-0 cursor-pointer whitespace-nowrap ${
                      isCurrentGoal
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    {isCurrentGoal && <Check className="h-3.5 w-3.5" />}
                    {isCurrentGoal ? 'Active Career Goal' : 'Set as Career Goal'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
