import { motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Briefcase,
  Compass,
  FolderGit2,
  GraduationCap,
  Map,
  Sparkles,
  Trophy,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';

interface LandingPageProps {
  onGetStarted: () => void;
  onSignIn: () => void;
  onLaunchDemo: () => Promise<void>;
  demoLoading: boolean;
}

const MODULES = [
  {
    num: '01',
    name: 'Discover',
    outcome: 'Turn vague interests into ranked career paths',
    detail:
      'Combine problem-solving preferences, academic strengths, and skill confidence into matched roles with salary and demand context.',
    icon: Compass,
    span: 'lg:col-span-2',
  },
  {
    num: '02',
    name: 'Roadmap',
    outcome: 'Beginner to interview-ready sprints',
    detail:
      'Break your target career into weekly and monthly milestones across Beginner, Intermediate, and Advanced stages.',
    icon: Map,
    span: 'lg:col-span-1',
  },
  {
    num: '03',
    name: 'Learn & Upskill',
    outcome: 'Close exact skill gaps faster',
    detail:
      'Compare technical and soft skills against target job benchmarks and follow curated free and university-grade resources.',
    icon: GraduationCap,
    span: 'lg:col-span-1',
  },
  {
    num: '04',
    name: 'Build & Showcase',
    outcome: 'Ship projects recruiters can inspect',
    detail:
      'Generate role-aligned capstone ideas, track GitHub repositories and live demos, and feed completed builds straight into your resume.',
    icon: FolderGit2,
    span: 'lg:col-span-2',
  },
  {
    num: '05',
    name: 'Opportunities',
    outcome: 'Never miss hackathons or fellowships',
    detail:
      'Search and bookmark verified competitions, workshops, and fellowships with clear eligibility and deadline tracking.',
    icon: Trophy,
    span: 'lg:col-span-1',
  },
  {
    num: '06',
    name: 'Professional Identity',
    outcome: 'Resume, LinkedIn, and bio synced to your work',
    detail:
      'Compose clean resume bullets, headlines, and third-person bios backed by your real completed skills and repositories.',
    icon: UserCheck,
    span: 'lg:col-span-1',
  },
  {
    num: '07',
    name: 'Internships & Jobs',
    outcome: 'Track applications with live skill match',
    detail:
      'Filter internships by skill match percentage, manage application stages, and run targeted interview prep per role.',
    icon: Briefcase,
    span: 'lg:col-span-1',
  },
  {
    num: '08',
    name: 'AI Career Agent',
    outcome: 'One context-aware strategist across all modules',
    detail:
      'Reads your roadmap progress, skill gaps, projects, and upcoming deadlines to answer questions and route your next weekly action.',
    icon: Bot,
    span: 'lg:col-span-3',
  },
];

const JOURNEY_NODES = [
  { step: 'Discover', metric: '94% Match', detail: 'Interest + skill baseline' },
  { step: 'Roadmap', metric: '12 Weeks', detail: 'Staged milestones' },
  { step: 'Build', metric: '3 Demos', detail: 'Verified GitHub proof' },
  { step: 'Apply', metric: 'Interview', detail: 'Role-matched pipeline' },
];

const TESTIMONIALS = [
  {
    name: 'Elena Rostova',
    role: 'Software Engineering Intern, Datadog · B.S. CS, Georgia Tech',
    avatar: '/src/assets/images/avatar_testimonial_one_1796282587418.jpg',
    quote:
      'Before CareerOS I had 14 half-finished tutorials and no coherent story. Mapping my skill gaps to two focused backend projects took me from zero callbacks to 3 summer internship offers in 11 weeks.',
  },
  {
    name: 'Marcus Chen',
    role: 'Applied ML Intern, Scale AI · M.S. Data Science, UMich',
    avatar: '/src/assets/images/avatar_testimonial_two_1796282586952.jpg',
    quote:
      'Having my roadmap, GitHub deliverables, and interview prep share the same workspace changed how I prepared. Every weekly milestone visibly moved my readiness score forward.',
  },
  {
    name: 'Ananya Nair',
    role: 'Associate Product Engineer, Figma · B.Tech CS, IIT Madras',
    avatar: '/src/assets/images/avatar_testimonial_three_1796282586990.jpg',
    quote:
      'The connection between Build & Showcase and Professional Identity saved hours before career fairs. My resume bullets updated from real project outcomes instead of generic templates.',
  },
];

export function LandingPage({
  onGetStarted,
  onSignIn,
  onLaunchDemo,
  demoLoading,
}: LandingPageProps) {
  const [activeNode, setActiveNode] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100">
      {/* Top Bar Contract: 3 exact zones */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060913]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            CareerOS
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a
              href="#modules"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Modules
            </a>
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#outcomes"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Outcomes
            </a>
            <button
              type="button"
              onClick={onSignIn}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section className="mx-auto max-w-7xl px-6 pt-14 pb-12 lg:pt-20 lg:pb-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-blue-400 mb-4">
                Built for college students · 8 interconnected career modules
              </p>

              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                Your Career. Your Roadmap. Your Future.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                One intelligent platform to discover your potential, build your skills, showcase
                your talent and unlock career opportunities.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/50 hover:from-blue-500 hover:to-violet-500 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onLaunchDemo}
                  disabled={demoLoading}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-slate-100 hover:border-blue-500/60 hover:bg-slate-800/80 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {demoLoading ? 'Launching Workspace...' : 'Explore CareerOS'}
                </button>
              </div>
            </div>

            {/* Animated Career Journey Illustration + Architectural Visual */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="glass-surface relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6">
                <div className="relative h-56 sm:h-64 w-full overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950">
                  {!heroImgFailed ? (
                    <img
                      src="/src/assets/images/hero_careeros_journey_1796282587669.jpg"
                      alt="Ascending glass architectural pathway representing a structured college career trajectory"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950/40 to-violet-950/40">
                      <Sparkles className="h-10 w-10 text-blue-400" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/90 via-[#060913]/25 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-blue-300">Live Trajectory Simulation</p>
                      <p className="font-display text-lg font-semibold text-white">
                        {JOURNEY_NODES[activeNode].step} Stage · {JOURNEY_NODES[activeNode].detail}
                      </p>
                    </div>
                    <span className="font-mono-num text-sm font-semibold text-emerald-400">
                      {JOURNEY_NODES[activeNode].metric}
                    </span>
                  </div>
                </div>

                {/* Interactive Animated Journey Stepper */}
                <div className="mt-5">
                  <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                    <span>Interactive career progression</span>
                    <span>Click any stage to inspect</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {JOURNEY_NODES.map((node, index) => {
                      const isActive = index === activeNode;
                      return (
                        <button
                          key={node.step}
                          type="button"
                          onClick={() => setActiveNode(index)}
                          className={`relative rounded-xl border px-3 py-3 text-left transition-all cursor-pointer ${
                            isActive
                              ? 'border-blue-500/70 bg-blue-500/10 text-white'
                              : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-num text-xs text-slate-500">
                              0{index + 1}
                            </span>
                            <span className="font-mono-num text-xs text-blue-400">
                              {node.metric}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-semibold">{node.step}</p>
                          {isActive && (
                            <motion.div
                              layoutId="journeyActiveBar"
                              transition={{ duration: 0.2 }}
                              className="mt-2 h-0.5 w-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Statistics Strip below hero */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-y border-slate-800/80 py-8 lg:grid-cols-4">
            <div>
              <p className="font-mono-num text-3xl font-bold text-white">8 Modules</p>
              <p className="mt-1 text-sm text-slate-400">
                Connected in one shared student career graph
              </p>
            </div>
            <div>
              <p className="font-mono-num text-3xl font-bold text-white">3 Stages</p>
              <p className="mt-1 text-sm text-slate-400">
                Beginner, Intermediate, and Advanced milestones
              </p>
            </div>
            <div>
              <p className="font-mono-num text-3xl font-bold text-white">100 pts</p>
              <p className="mt-1 text-sm text-slate-400">
                Transparent Career Readiness calculation
              </p>
            </div>
            <div>
              <p className="font-mono-num text-3xl font-bold text-white">14 hrs/wk</p>
              <p className="mt-1 text-sm text-slate-400">
                Calibrated around university course loads
              </p>
            </div>
          </div>
        </section>

        {/* Features Overview: 8 Core Modules */}
        <section id="modules" className="mx-auto max-w-7xl px-6 py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-400">Core Ecosystem</p>
            <h2
              className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Eight specialized modules sharing one live student profile.
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Every assessment, roadmap task, skill upgrade, and GitHub repository updates your
              resume, job match percentage, and AI Career Agent automatically.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.num}
                  className={`glass-surface rounded-2xl p-6 transition-colors hover:border-slate-700 ${mod.span}`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono-num text-xs font-medium text-blue-400">
                      {mod.num}. {mod.name}
                    </span>
                    <Icon className="h-5 w-5 text-slate-400" />
                  </div>
                  <h3 className="font-display mt-3 text-xl font-semibold text-white">
                    {mod.outcome}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{mod.detail}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-t border-slate-800/80 bg-slate-950/40 py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-violet-400">How CareerOS Works</p>
              <h2
                className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                From zero direction to internship-ready in four connected loops.
              </h2>
            </div>

            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: '01. Establish Baseline',
                  body: 'Share your degree, year, interests, and weekly hours. Run Discovery to rank matched career paths with honest skill gaps.',
                },
                {
                  step: '02. Follow Your Roadmap',
                  body: 'Lock in a target role to generate weekly and monthly milestones paired with vetted courses and documentation.',
                },
                {
                  step: '03. Build Verifiable Proof',
                  body: 'Turn skill gaps into portfolio projects with GitHub links, live demos, and quantified resume bullets.',
                },
                {
                  step: '04. Convert Opportunities',
                  body: 'Track hackathons and internships sorted by live skill match, then practice role-specific interview drills with your AI Agent.',
                },
              ].map((item) => (
                <div key={item.step} className="border-t border-slate-800 pt-5">
                  <h3 className="font-display text-lg font-semibold text-white">{item.step}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section id="outcomes" className="mx-auto max-w-7xl px-6 py-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-blue-400">Student Outcomes</p>
              <h2
                className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Built around real internship pipelines.
              </h2>
            </div>
            <button
              type="button"
              onClick={onLaunchDemo}
              disabled={demoLoading}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Open live demo student workspace
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <article key={t.name} className="glass-surface flex flex-col justify-between rounded-2xl p-6">
                <p className="text-sm leading-relaxed text-slate-200">"{t.quote}"</p>
                <div className="mt-6 flex items-center gap-3 border-t border-slate-800/80 pt-4">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 rounded-full object-cover border border-slate-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{t.name}</p>
                    <p className="truncate text-xs text-slate-400">{t.role}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Final Conversion CTA */}
        <section className="mx-auto max-w-7xl px-6 pb-20">
          <div className="glass-surface-elevated flex flex-col items-start justify-between gap-6 rounded-2xl p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Ready to replace career guesswork with a single operating system?
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Create your student profile in 60 seconds or explore the pre-populated demo
                workspace right away.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onGetStarted}
                className="rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-all cursor-pointer whitespace-nowrap"
              >
                Create Student Account
              </button>
              <button
                type="button"
                onClick={onLaunchDemo}
                disabled={demoLoading}
                className="rounded-lg border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 hover:border-slate-500 transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore Demo
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-800/80 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-semibold text-white">CareerOS</span>
            <span aria-hidden="true">·</span>
            <span>Personal Career Operating System for College Students</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#modules" className="hover:text-slate-200 transition-colors">
              8 Modules
            </a>
            <a href="#how-it-works" className="hover:text-slate-200 transition-colors">
              How It Works
            </a>
            <button type="button" onClick={onSignIn} className="hover:text-slate-200 cursor-pointer">
              Student Login
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
