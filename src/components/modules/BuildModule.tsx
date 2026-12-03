import { ExternalLink, FolderGit2, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api } from '../../lib/api.ts';
import type { CareerOSState, ProjectItem } from '../../types/careeros.ts';

interface BuildModuleProps {
  state: CareerOSState;
  token: string;
  onUpdateState: (updater: (prev: CareerOSState) => CareerOSState) => void;
}

function isSafeHttpUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function BuildModule({ state, token, onUpdateState }: BuildModuleProps) {
  const [ideas, setIdeas] = useState<
    Array<Omit<ProjectItem, 'id' | 'status' | 'githubUrl' | 'liveUrl'>>
  >([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [techInput, setTechInput] = useState('TypeScript, React, Node.js');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  async function handleGenerateIdeas() {
    setAiError(null);
    setAiLoading(true);
    try {
      const res = await api.aiProjects(token, state);
      setIdeas(res.ideas);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate project ideas.');
    } finally {
      setAiLoading(false);
    }
  }

  function addIdeaToPortfolio(
    idea: Omit<ProjectItem, 'id' | 'status' | 'githubUrl' | 'liveUrl'>
  ) {
    const project: ProjectItem = {
      ...idea,
      id: `proj-${Date.now()}`,
      status: 'Planned',
      githubUrl: '',
      liveUrl: '',
    };
    onUpdateState((prev) => ({
      ...prev,
      projects: [project, ...prev.projects],
      activities: [
        {
          id: `act-${Date.now()}`,
          module: 'build',
          action: `Added portfolio project: ${project.title}`,
          timestamp: 'Just now',
        },
        ...prev.activities.slice(0, 12),
      ],
    }));
    setIdeas((prev) => prev.filter((i) => i.title !== idea.title));
  }

  function handleAddCustomProject(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!title.trim() || !tagline.trim()) {
      setFormError('Project title and summary tagline are required.');
      return;
    }
    if (!isSafeHttpUrl(githubUrl) || !isSafeHttpUrl(liveUrl)) {
      setFormError('GitHub and Live URLs must start with https:// or http://');
      return;
    }
    const project: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: title.trim(),
      tagline: tagline.trim(),
      description: tagline.trim(),
      techStack: techInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      status: 'In Progress',
      difficulty: 'Intermediate',
      careerAlignment: state.profile.careerGoal,
      githubUrl: githubUrl.trim(),
      liveUrl: liveUrl.trim(),
      highlights: [`Built to demonstrate ${state.profile.careerGoal} engineering capabilities.`],
    };
    onUpdateState((prev) => ({
      ...prev,
      projects: [project, ...prev.projects],
      activities: [
        {
          id: `act-${Date.now()}`,
          module: 'build',
          action: `Added project "${project.title}" to portfolio`,
          timestamp: 'Just now',
        },
        ...prev.activities.slice(0, 12),
      ],
    }));
    setTitle('');
    setTagline('');
    setGithubUrl('');
    setLiveUrl('');
  }

  function updateProjectStatus(id: string, status: ProjectItem['status']) {
    onUpdateState((prev) => {
      const target = prev.projects.find((p) => p.id === id);
      return {
        ...prev,
        projects: prev.projects.map((p) => (p.id === id ? { ...p, status } : p)),
        activities:
          target && status === 'Completed'
            ? [
                {
                  id: `act-${Date.now()}`,
                  module: 'build',
                  action: `Shipped completed project: ${target.title}`,
                  timestamp: 'Just now',
                },
                ...prev.activities.slice(0, 12),
              ]
            : prev.activities,
      };
    });
  }

  function updateProjectLinks(id: string, field: 'githubUrl' | 'liveUrl', value: string) {
    onUpdateState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    }));
  }

  function removeProject(id: string) {
    onUpdateState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-blue-400">Module 04 · Portfolio Proof</p>
          <h1 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
            Build & Showcase
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            Generate project briefs tailored to {state.profile.careerGoal}, track GitHub & live
            links, and automatically sync completed work into your Resume.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateIdeas}
          disabled={aiLoading}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-all cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-60"
        >
          {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {aiLoading ? 'Generating Ideas...' : 'Generate AI Project Ideas'}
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

      {/* AI Generated Ideas Drawer */}
      {ideas.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">
            AI-Recommended Project Briefs
          </h2>
          <div className="grid gap-4 lg:grid-cols-3">
            {ideas.map((idea) => (
              <div
                key={idea.title}
                className="glass-surface-elevated flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <p className="text-xs text-violet-300">
                    {idea.difficulty} · {idea.careerAlignment}
                  </p>
                  <h3 className="font-display mt-1.5 text-lg font-bold text-white">{idea.title}</h3>
                  <p className="mt-1 text-xs font-medium text-blue-300">{idea.tagline}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{idea.description}</p>
                  <p className="mt-3 text-xs text-slate-400">
                    Stack: <span className="text-slate-200">{idea.techStack.join(' · ')}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => addIdeaToPortfolio(idea)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add to Portfolio
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Portfolio List */}
        <div className="space-y-4 lg:col-span-8">
          <h2 className="font-display text-lg font-semibold text-white">
            Personal Project Portfolio ({state.projects.length})
          </h2>

          {state.projects.length === 0 ? (
            <div className="glass-surface rounded-2xl p-8 text-center">
              <FolderGit2 className="mx-auto h-8 w-8 text-slate-500" />
              <p className="mt-3 text-sm font-semibold text-white">No portfolio projects yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Click "Generate AI Project Ideas" above or log a project using the form.
              </p>
            </div>
          ) : (
            state.projects.map((proj) => (
              <article key={proj.id} className="glass-surface rounded-2xl p-6 space-y-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">{proj.title}</h3>
                    <p className="mt-0.5 text-sm text-blue-300">{proj.tagline}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {proj.difficulty} · {proj.techStack.join(' · ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={proj.status}
                      onChange={(e) =>
                        updateProjectStatus(proj.id, e.target.value as ProjectItem['status'])
                      }
                      aria-label={`Project status for ${proj.title}`}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="Planned">Planned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removeProject(proj.id)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-800 hover:text-rose-400 transition-colors cursor-pointer"
                      aria-label={`Remove ${proj.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-300">{proj.description}</p>

                {proj.highlights.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1 text-xs text-slate-300">
                    {proj.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}

                <div className="grid gap-3 border-t border-slate-800/80 pt-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">GitHub URL</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={proj.githubUrl}
                        onChange={(e) => updateProjectLinks(proj.id, 'githubUrl', e.target.value)}
                        placeholder="https://github.com/username/repo"
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-xs text-white focus:border-blue-500 focus:outline-none"
                      />
                      {proj.githubUrl && isSafeHttpUrl(proj.githubUrl) && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white"
                          aria-label="Open GitHub repository"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Live Demo URL</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={proj.liveUrl}
                        onChange={(e) => updateProjectLinks(proj.id, 'liveUrl', e.target.value)}
                        placeholder="https://your-demo.app"
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-xs text-white focus:border-blue-500 focus:outline-none"
                      />
                      {proj.liveUrl && isSafeHttpUrl(proj.liveUrl) && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white"
                          aria-label="Open Live Demo"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Add Custom Project Form */}
        <form
          onSubmit={handleAddCustomProject}
          className="glass-surface h-fit rounded-2xl p-6 space-y-4 lg:col-span-4"
        >
          <h2 className="font-display text-lg font-semibold text-white">Log a Project</h2>
          {formError && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {formError}
            </p>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Project Name</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. CampusRide Carpool API"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              One-line Summary
            </label>
            <textarea
              rows={2}
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="What problem does it solve and how?"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Tech Stack (comma-separated)
            </label>
            <input
              type="text"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              GitHub Repository (optional)
            </label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Live Demo URL (optional)
            </label>
            <input
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:border-blue-500/60 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add to Portfolio
          </button>
        </form>
      </div>
    </div>
  );
}
