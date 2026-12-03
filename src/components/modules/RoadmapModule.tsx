import { CheckCircle2, Circle, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api } from '../../lib/api.ts';
import type {
  CareerOSState,
  RoadmapCadence,
  RoadmapStage,
  RoadmapTask,
} from '../../types/careeros.ts';

interface RoadmapModuleProps {
  state: CareerOSState;
  token: string;
  onUpdateState: (updater: (prev: CareerOSState) => CareerOSState) => void;
}

const STAGES: RoadmapStage[] = ['Beginner', 'Intermediate', 'Advanced'];

export function RoadmapModule({ state, token, onUpdateState }: RoadmapModuleProps) {
  const [stageFilter, setStageFilter] = useState<'All' | RoadmapStage>('All');
  const [cadenceFilter, setCadenceFilter] = useState<'All' | RoadmapCadence>('All');

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStage, setNewStage] = useState<RoadmapStage>('Intermediate');
  const [newCadence, setNewCadence] = useState<RoadmapCadence>('Weekly');
  const [newTimeframe, setNewTimeframe] = useState('Week 5');

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const tasks = state.roadmapTasks;
  const completedCount = tasks.filter((t) => t.completed).length;
  const overallPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const filteredTasks = tasks.filter((t) => {
    if (stageFilter !== 'All' && t.stage !== stageFilter) return false;
    if (cadenceFilter !== 'All' && t.cadence !== cadenceFilter) return false;
    return true;
  });

  function toggleTask(taskId: string) {
    onUpdateState((prev) => {
      const target = prev.roadmapTasks.find((t) => t.id === taskId);
      const nextCompleted = target ? !target.completed : true;
      return {
        ...prev,
        roadmapTasks: prev.roadmapTasks.map((t) =>
          t.id === taskId ? { ...t, completed: !t.completed } : t
        ),
        activities: target
          ? [
              {
                id: `act-${Date.now()}`,
                module: 'roadmap',
                action: `${nextCompleted ? 'Completed' : 'Reopened'} roadmap milestone: ${target.title}`,
                timestamp: 'Just now',
              },
              ...prev.activities.slice(0, 12),
            ]
          : prev.activities,
      };
    });
  }

  function deleteTask(taskId: string) {
    onUpdateState((prev) => ({
      ...prev,
      roadmapTasks: prev.roadmapTasks.filter((t) => t.id !== taskId),
    }));
  }

  function handleAddMilestone(e: FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: RoadmapTask = {
      id: `rm-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || `Milestone toward ${state.profile.careerGoal}.`,
      stage: newStage,
      cadence: newCadence,
      timeframe: newTimeframe.trim() || 'This Month',
      completed: false,
    };
    onUpdateState((prev) => ({
      ...prev,
      roadmapTasks: [...prev.roadmapTasks, item],
      activities: [
        {
          id: `act-${Date.now()}`,
          module: 'roadmap',
          action: `Added ${item.stage} milestone: ${item.title}`,
          timestamp: 'Just now',
        },
        ...prev.activities.slice(0, 12),
      ],
    }));
    setNewTitle('');
    setNewDesc('');
  }

  async function handleGenerateAiRoadmap() {
    setAiError(null);
    setAiLoading(true);
    try {
      const res = await api.aiRoadmap(token, state);
      onUpdateState((prev) => ({
        ...prev,
        roadmapTasks: res.tasks,
        activities: [
          {
            id: `act-${Date.now()}`,
            module: 'roadmap',
            action: `Generated personalized AI roadmap for ${prev.profile.careerGoal}`,
            timestamp: 'Just now',
          },
          ...prev.activities.slice(0, 12),
        ],
      }));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI roadmap.');
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-blue-400">Module 02 · Execution Plan</p>
          <h1 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
            Personalized Roadmap: {state.profile.careerGoal}
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Track weekly and monthly milestones across Beginner, Intermediate, and Advanced stages.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateAiRoadmap}
          disabled={aiLoading}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-all cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-60"
        >
          {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {aiLoading ? 'Generating Roadmap...' : 'Generate AI Roadmap'}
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

      {/* Stage Progress Cards */}
      <section className="grid gap-4 md:grid-cols-4">
        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs text-slate-400">Overall Completion</p>
          <p className="font-mono-num mt-2 text-3xl font-bold text-white">{overallPct}%</p>
          <p className="mt-1 text-xs text-slate-400">
            {completedCount} of {tasks.length} tasks done
          </p>
        </div>

        {STAGES.map((stage) => {
          const stageTasks = tasks.filter((t) => t.stage === stage);
          const stageDone = stageTasks.filter((t) => t.completed).length;
          const pct = stageTasks.length > 0 ? Math.round((stageDone / stageTasks.length) * 100) : 0;
          return (
            <div key={stage} className="glass-surface rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">{stage} Stage</span>
                <span className="font-mono-num text-blue-400">{pct}%</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-400">
                {stageDone}/{stageTasks.length} milestones complete
              </p>
            </div>
          );
        })}
      </section>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-1">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStageFilter(s)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                stageFilter === s ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-1">
          {(['All', 'Weekly', 'Monthly'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCadenceFilter(c)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                cadenceFilter === c ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Milestone List */}
        <div className="space-y-3 lg:col-span-8">
          {filteredTasks.length === 0 ? (
            <div className="glass-surface rounded-2xl p-8 text-center">
              <p className="text-sm font-medium text-white">No milestones match this filter.</p>
              <p className="mt-1 text-xs text-slate-400">
                Switch filters or add a new milestone on the right.
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className={`glass-surface flex items-start justify-between gap-4 rounded-2xl p-5 transition-colors ${
                  task.completed ? 'opacity-80' : 'hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="flex flex-1 items-start gap-3.5 text-left cursor-pointer"
                >
                  {task.completed ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 text-slate-500 hover:text-blue-400 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        task.completed ? 'line-through text-slate-400' : 'text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {task.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span>{task.stage}</span>
                      <span aria-hidden="true">·</span>
                      <span>{task.cadence}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num text-blue-300">{task.timeframe}</span>
                      {task.linkedSkill && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Skill: {task.linkedSkill}</span>
                        </>
                      )}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-800 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                  aria-label={`Remove ${task.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Add Custom Milestone */}
        <form
          onSubmit={handleAddMilestone}
          className="glass-surface h-fit rounded-2xl p-6 space-y-4 lg:col-span-4"
        >
          <h2 className="font-display text-lg font-semibold text-white">Add Custom Milestone</h2>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Milestone Title</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Deploy REST API to Cloud Run"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Details</label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Concrete deliverable or target outcome"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Stage</label>
              <select
                value={newStage}
                onChange={(e) => setNewStage(e.target.value as RoadmapStage)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-2.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Cadence</label>
              <select
                value={newCadence}
                onChange={(e) => setNewCadence(e.target.value as RoadmapCadence)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-2.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Timeframe</label>
            <input
              type="text"
              value={newTimeframe}
              onChange={(e) => setNewTimeframe(e.target.value)}
              placeholder="Week 6 / Month 2"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:border-blue-500/60 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add to Roadmap
          </button>
        </form>
      </div>
    </div>
  );
}
