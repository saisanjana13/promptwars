import { ArrowUpRight, Bookmark, Calendar, Search } from 'lucide-react';
import { useState } from 'react';
import type { CareerOSState, OpportunityItem } from '../../types/careeros.ts';

interface OpportunitiesModuleProps {
  state: CareerOSState;
  onUpdateState: (updater: (prev: CareerOSState) => CareerOSState) => void;
}

const CATEGORIES: Array<'All' | OpportunityItem['category']> = [
  'All',
  'Hackathon',
  'Competition',
  'Fellowship',
  'Workshop',
  'Event',
];

export function OpportunitiesModule({ state, onUpdateState }: OpportunitiesModuleProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | OpportunityItem['category']>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = state.opportunities.filter((opp) => {
    if (category !== 'All' && opp.category !== category) return false;
    if (savedOnly && !opp.bookmarked) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.organizer.toLowerCase().includes(q) ||
        opp.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  function toggleBookmark(oppId: string) {
    onUpdateState((prev) => {
      const target = prev.opportunities.find((o) => o.id === oppId);
      const nextBookmarked = target ? !target.bookmarked : true;
      return {
        ...prev,
        opportunities: prev.opportunities.map((o) =>
          o.id === oppId ? { ...o, bookmarked: !o.bookmarked } : o
        ),
        activities: target
          ? [
              {
                id: `act-${Date.now()}`,
                module: 'opportunities',
                action: `${nextBookmarked ? 'Bookmarked' : 'Removed bookmark for'} ${target.title}`,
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
        <p className="text-xs font-medium text-blue-400">Module 05 · Competitions & Fellowships</p>
        <h1 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
          Opportunities Hub
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
          Discover hackathons, coding competitions, and fellowships. Bookmarked events appear on
          your Student Dashboard so you never miss a deadline.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hackathons, fellowships, organizers..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950/80 pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  category === cat ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              savedOnly
                ? 'border-blue-500 bg-blue-500/15 text-blue-200'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Bookmarked ({state.opportunities.filter((o) => o.bookmarked).length})
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-white">No matching opportunities found</p>
          <p className="mt-1 text-xs text-slate-400">
            Clear your search query or category filter to view all verified opportunities.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((opp) => (
            <article
              key={opp.id}
              className="glass-surface flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-blue-400">
                      {opp.category} · {opp.organizer}
                    </p>
                    <h2 className="font-display mt-1 text-lg font-bold text-white">{opp.title}</h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(opp.id)}
                    aria-label={opp.bookmarked ? `Remove bookmark for ${opp.title}` : `Bookmark ${opp.title}`}
                    className={`rounded-lg border p-2 transition-colors cursor-pointer shrink-0 ${
                      opp.bookmarked
                        ? 'border-blue-500/50 bg-blue-500/15 text-blue-300'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={opp.bookmarked ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-300">{opp.description}</p>

                <div className="mt-4 space-y-1 text-xs text-slate-400">
                  <p>
                    Eligibility: <span className="text-slate-200">{opp.eligibility}</span>
                  </p>
                  <p>
                    Format: <span className="text-slate-200">{opp.location}</span> · Focus:{' '}
                    <span className="text-slate-200">{opp.tags.join(', ')}</span>
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4">
                <span className="inline-flex items-center gap-1.5 font-mono-num text-xs text-amber-300">
                  <Calendar className="h-3.5 w-3.5" />
                  Deadline: {opp.deadline}
                </span>

                <a
                  href={opp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Official Page
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
