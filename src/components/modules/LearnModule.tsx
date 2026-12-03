import { ArrowUpRight, BookOpen, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { CareerOSState, LearningResource, SkillItem } from '../../types/careeros.ts';

interface LearnModuleProps {
  state: CareerOSState;
  onUpdateState: (updater: (prev: CareerOSState) => CareerOSState) => void;
}

export function LearnModule({ state, onUpdateState }: LearnModuleProps) {
  const [skillCategory, setSkillCategory] = useState<'All' | 'Technical' | 'Soft'>('All');
  const [resourceStatus, setResourceStatus] = useState<'All' | LearningResource['status']>('All');
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCat, setNewSkillCat] = useState<'Technical' | 'Soft'>('Technical');

  const topGaps = [...state.skills]
    .filter((s) => s.targetLevel > s.currentLevel)
    .sort((a, b) => (b.targetLevel - b.currentLevel) - (a.targetLevel - a.currentLevel));

  const filteredSkills = state.skills.filter((s) =>
    skillCategory === 'All' ? true : s.category === skillCategory
  );

  const filteredResources = state.resources.filter((r) =>
    resourceStatus === 'All' ? true : r.status === resourceStatus
  );

  const nextRecommendedResource =
    state.resources.find(
      (r) =>
        r.status !== 'Completed' &&
        topGaps[0] &&
        r.skillName.toLowerCase().includes(topGaps[0].name.toLowerCase())
    ) || state.resources.find((r) => r.status !== 'Completed');

  function updateSkillLevel(skillId: string, level: number) {
    onUpdateState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === skillId ? { ...s, currentLevel: level } : s)),
    }));
  }

  function handleAddSkill(e: FormEvent) {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    const skill: SkillItem = {
      id: `sk-${Date.now()}`,
      name: newSkillName.trim(),
      category: newSkillCat,
      currentLevel: 35,
      targetLevel: 80,
      priority: 'Recommended',
    };
    onUpdateState((prev) => ({
      ...prev,
      skills: [...prev.skills, skill],
      activities: [
        {
          id: `act-${Date.now()}`,
          module: 'learn',
          action: `Added ${skill.category} skill tracker: ${skill.name}`,
          timestamp: 'Just now',
        },
        ...prev.activities.slice(0, 12),
      ],
    }));
    setNewSkillName('');
  }

  function cycleResourceStatus(resId: string, nextStatus: LearningResource['status']) {
    onUpdateState((prev) => {
      const target = prev.resources.find((r) => r.id === resId);
      const boostSkill = nextStatus === 'Completed' && target ? target.skillName : null;

      return {
        ...prev,
        resources: prev.resources.map((r) => (r.id === resId ? { ...r, status: nextStatus } : r)),
        skills: boostSkill
          ? prev.skills.map((s) =>
              s.name.toLowerCase() === boostSkill.toLowerCase()
                ? { ...s, currentLevel: Math.min(100, s.currentLevel + 10) }
                : s
            )
          : prev.skills,
        activities: target
          ? [
              {
                id: `act-${Date.now()}`,
                module: 'learn',
                action: `Marked "${target.title}" as ${nextStatus}`,
                timestamp: 'Just now',
              },
              ...prev.activities.slice(0, 12),
            ]
          : prev.activities,
      };
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-blue-400">Module 03 · Skill Architecture</p>
        <h1 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
          Learn & Upskill
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
          Track Technical and Soft skill mastery, diagnose gaps against {state.profile.careerGoal}{' '}
          expectations, and complete targeted learning resources.
        </p>
      </div>

      {/* Skill-Gap Analysis & What to Learn Next */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="glass-surface rounded-2xl p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-semibold text-white">Skill-Gap Analysis</h2>
          <p className="mt-1 text-xs text-slate-400">
            Highest leverage gaps between your current level and role benchmark
          </p>

          {topGaps.length === 0 ? (
            <p className="mt-4 text-sm text-emerald-300">
              All tracked skills currently meet or exceed target benchmarks.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {topGaps.slice(0, 3).map((gap) => (
                <div
                  key={gap.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <p className="text-xs text-slate-400">{gap.category}</p>
                  <p className="mt-1 text-sm font-semibold text-white">{gap.name}</p>
                  <p className="font-mono-num mt-2 text-lg font-bold text-amber-400">
                    -{gap.targetLevel - gap.currentLevel}% gap
                  </p>
                  <p className="font-mono-num text-[11px] text-slate-400">
                    {gap.currentLevel}% → {gap.targetLevel}%
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-surface-elevated rounded-2xl p-6 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-blue-400">
              <BookOpen className="h-4 w-4" />
              <span>Recommended What to Learn Next</span>
            </div>
            {nextRecommendedResource ? (
              <>
                <h2 className="font-display mt-2 text-lg font-bold text-white">
                  {nextRecommendedResource.title}
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  {nextRecommendedResource.provider} · {nextRecommendedResource.duration} ·{' '}
                  {nextRecommendedResource.cost}
                </p>
                <p className="mt-3 text-xs text-slate-400">
                  Directly strengthens{' '}
                  <strong className="text-slate-200">{nextRecommendedResource.skillName}</strong>.
                  Marking a resource complete boosts your skill score automatically.
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-300">
                You have completed all curated resources in this track.
              </p>
            )}
          </div>

          {nextRecommendedResource && (
            <div className="mt-4 flex items-center gap-3">
              <a
                href={nextRecommendedResource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
              >
                Open Resource
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => cycleResourceStatus(nextRecommendedResource.id, 'Completed')}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50 transition-colors cursor-pointer"
              >
                Mark Complete
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Skills Matrix */}
      <section className="glass-surface rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Technical & Soft Skill Matrix
            </h2>
            <p className="text-xs text-slate-400">
              Adjust sliders as you practice — updates your Readiness Score & Job Match % live
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-1">
            {(['All', 'Technical', 'Soft'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSkillCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  skillCategory === cat ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {filteredSkills.map((sk) => (
            <div key={sk.id} className="rounded-xl border border-slate-800/90 bg-slate-950/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-white">{sk.name}</p>
                  <p className="text-xs text-slate-400">
                    {sk.category} · {sk.priority}
                  </p>
                </div>
                <span className="font-mono-num text-xs font-semibold text-blue-300">
                  {sk.currentLevel}% / {sk.targetLevel}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={sk.currentLevel}
                onChange={(e) => updateSkillLevel(sk.id, Number(e.target.value))}
                aria-label={`${sk.name} proficiency`}
                className="mt-3 w-full accent-blue-500 cursor-pointer"
              />
            </div>
          ))}
        </div>

        <form onSubmit={handleAddSkill} className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-5">
          <input
            type="text"
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            placeholder="Add a skill to track (e.g. Docker, Public Speaking)"
            className="flex-1 min-w-[220px] rounded-lg border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <select
            value={newSkillCat}
            onChange={(e) => setNewSkillCat(e.target.value as 'Technical' | 'Soft')}
            className="rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="Technical">Technical</option>
            <option value="Soft">Soft</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Skill
          </button>
        </form>
      </section>

      {/* Curated Courses & Resources */}
      <section className="glass-surface rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
          <h2 className="font-display text-lg font-semibold text-white">
            Courses, Certifications & Learning Resources
          </h2>
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-1">
            {(['All', 'Not Started', 'In Progress', 'Completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setResourceStatus(st)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  resourceStatus === st ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 divide-y divide-slate-800/80">
          {filteredResources.map((res) => (
            <div
              key={res.id}
              className="flex flex-col justify-between gap-4 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-center"
            >
              <div>
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-blue-400 transition-colors"
                >
                  {res.title}
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                </a>
                <p className="mt-1 text-xs text-slate-400">
                  {res.provider} · {res.type} · {res.skillName} · {res.duration} · {res.cost}
                </p>
              </div>

              <select
                value={res.status}
                onChange={(e) =>
                  cycleResourceStatus(res.id, e.target.value as LearningResource['status'])
                }
                aria-label={`Learning status for ${res.title}`}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-white focus:border-blue-500 focus:outline-none shrink-0"
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
