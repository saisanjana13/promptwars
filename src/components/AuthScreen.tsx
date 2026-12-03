import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api } from '../lib/api.ts';
import type { CareerOSState } from '../types/careeros.ts';

interface AuthScreenProps {
  initialMode: 'login' | 'register';
  onBack: () => void;
  onAuthenticated: (token: string, state: CareerOSState) => void;
}

const INTEREST_OPTIONS = [
  'AI Systems',
  'Full-Stack Web',
  'Data Science & ML',
  'Product Engineering',
  'Cloud & DevOps',
  'Cybersecurity',
  'UI / Product Design',
  'Mobile Apps',
  'Developer Tools',
  'FinTech',
];

const CAREER_GOAL_OPTIONS = [
  'Full-Stack AI Engineer',
  'Product Engineer',
  'Machine Learning Engineer',
  'Backend & Cloud Engineer',
  'Data Scientist',
  'Product Designer',
  'Not sure yet — help me discover',
];

const YEAR_OPTIONS = [
  'Freshman (Class of 2030)',
  'Sophomore (Class of 2029)',
  'Junior (Class of 2028)',
  'Senior (Class of 2027)',
  'Graduate Student',
];

export function AuthScreen({ initialMode, onBack, onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [year, setYear] = useState(YEAR_OPTIONS[2]);
  const [interests, setInterests] = useState<string[]>(['AI Systems', 'Full-Stack Web']);
  const [careerGoal, setCareerGoal] = useState(CAREER_GOAL_OPTIONS[0]);
  const [customGoal, setCustomGoal] = useState('');

  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleInterest(item: string) {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid college or personal email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim() || !college.trim() || !degree.trim()) {
        setError('Please fill in your name, college, and degree to personalize your workspace.');
        return;
      }
      if (interests.length === 0) {
        setError('Select at least one area of interest.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email: email.trim(), password });
        onAuthenticated(res.token, res.state);
      } else {
        const resolvedGoal =
          careerGoal === 'Not sure yet — help me discover'
            ? 'Exploring Career Paths'
            : customGoal.trim() || careerGoal;

        const res = await api.register({
          email: email.trim(),
          password,
          profile: {
            name: name.trim(),
            college: college.trim(),
            degree: degree.trim(),
            year,
            interests,
            careerGoal: resolvedGoal,
            onboardingComplete: true,
          },
        });
        onAuthenticated(res.token, res.state);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemo() {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await api.demoSession();
      onAuthenticated(res.token, res.state);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open demo workspace.');
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060913] px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-2xl">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to CareerOS
        </button>

        <div className="glass-surface mt-6 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-2xl font-bold text-white">
                {mode === 'register' ? 'Create Your CareerOS Profile' : 'Sign In to CareerOS'}
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                {mode === 'register'
                  ? 'Your profile connects all 8 modules and calibrates your Career Readiness Score.'
                  : 'Resume your roadmap, skill progress, portfolio, and job applications.'}
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-900 p-1 border border-slate-800 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'login' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'register' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      College / University
                    </label>
                    <input
                      type="text"
                      required
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="University of Michigan"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Degree & Major
                    </label>
                    <input
                      type="text"
                      required
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      placeholder="B.S. Computer Science"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Academic Year
                    </label>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    >
                      {YEAR_OPTIONS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    Areas of Interest (select at least 1)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {INTEREST_OPTIONS.map((item) => {
                      const selected = interests.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleInterest(item)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            selected
                              ? 'border-blue-500 bg-blue-500/15 text-blue-200'
                              : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5 text-blue-400" />}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Primary Career Goal
                    </label>
                    <select
                      value={careerGoal}
                      onChange={(e) => setCareerGoal(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    >
                      {CAREER_GOAL_OPTIONS.map((goal) => (
                        <option key={goal} value={goal}>
                          {goal}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Or Custom Career Target (Optional)
                    </label>
                    <input
                      type="text"
                      value={customGoal}
                      onChange={(e) => setCustomGoal(e.target.value)}
                      placeholder="e.g. Robotics Software Engineer"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-all cursor-pointer disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'register' ? 'Launch My CareerOS Workspace' : 'Sign In'}
              </button>

              <button
                type="button"
                onClick={handleDemo}
                disabled={demoLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-blue-500/60 transition-colors cursor-pointer disabled:opacity-60"
              >
                {demoLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Continue as Demo Student (Maya Lin)
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
