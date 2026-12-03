import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthScreen } from './components/AuthScreen.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { SidebarLayout } from './components/SidebarLayout.tsx';
import { AgentModule } from './components/modules/AgentModule.tsx';
import { BuildModule } from './components/modules/BuildModule.tsx';
import { DashboardHome } from './components/modules/DashboardHome.tsx';
import { DiscoverModule } from './components/modules/DiscoverModule.tsx';
import { IdentityModule } from './components/modules/IdentityModule.tsx';
import { JobsModule } from './components/modules/JobsModule.tsx';
import { LearnModule } from './components/modules/LearnModule.tsx';
import { OpportunitiesModule } from './components/modules/OpportunitiesModule.tsx';
import { RoadmapModule } from './components/modules/RoadmapModule.tsx';
import { api } from './lib/api.ts';
import type { CareerOSState, ModuleId } from './types/careeros.ts';
import { computeReadiness } from './utils/readiness.ts';

type ScreenView = 'landing' | 'auth-login' | 'auth-register' | 'workspace';

export default function App() {
  // Keep auth token strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<CareerOSState | null>(null);
  const [view, setView] = useState<ScreenView>('landing');
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [demoLoading, setDemoLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const readiness = useMemo(() => {
    if (!workspace) return null;
    return computeReadiness(workspace);
  }, [workspace]);

  const persistWorkspace = useCallback(
    async (authToken: string, nextState: CareerOSState) => {
      setSaveStatus('saving');
      try {
        await api.saveWorkspace(authToken, nextState);
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
      }
    },
    []
  );

  const handleUpdateState = useCallback(
    (updater: (prev: CareerOSState) => CareerOSState) => {
      setWorkspace((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        if (token) {
          if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
          setSaveStatus('saving');
          saveTimerRef.current = setTimeout(() => {
            void persistWorkspace(token, next);
          }, 350);
        }
        return next;
      });
    },
    [token, persistWorkspace]
  );

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  function handleAuthenticated(newToken: string, state: CareerOSState) {
    setToken(newToken);
    setWorkspace(state);
    setActiveModule('dashboard');
    setView('workspace');
  }

  async function handleLaunchDemo() {
    setDemoLoading(true);
    try {
      const res = await api.demoSession();
      handleAuthenticated(res.token, res.state);
    } catch {
      setView('auth-login');
    } finally {
      setDemoLoading(false);
    }
  }

  function handleSignOut() {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setToken(null);
    setWorkspace(null);
    setView('landing');
  }

  if (view === 'landing') {
    return (
      <LandingPage
        onGetStarted={() => setView('auth-register')}
        onSignIn={() => setView('auth-login')}
        onLaunchDemo={handleLaunchDemo}
        demoLoading={demoLoading}
      />
    );
  }

  if (view === 'auth-login' || view === 'auth-register') {
    return (
      <AuthScreen
        initialMode={view === 'auth-register' ? 'register' : 'login'}
        onBack={() => setView('landing')}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  if (!workspace || !token || !readiness) {
    return (
      <LandingPage
        onGetStarted={() => setView('auth-register')}
        onSignIn={() => setView('auth-login')}
        onLaunchDemo={handleLaunchDemo}
        demoLoading={demoLoading}
      />
    );
  }

  return (
    <SidebarLayout
      activeModule={activeModule}
      onSelectModule={setActiveModule}
      profile={workspace.profile}
      readiness={readiness}
      saveStatus={saveStatus}
      onSignOut={handleSignOut}
    >
      {activeModule === 'dashboard' && (
        <DashboardHome
          state={workspace}
          readiness={readiness}
          token={token}
          onNavigate={setActiveModule}
          onUpdateState={handleUpdateState}
        />
      )}
      {activeModule === 'discover' && (
        <DiscoverModule
          state={workspace}
          token={token}
          onUpdateState={handleUpdateState}
          onNavigate={setActiveModule}
        />
      )}
      {activeModule === 'roadmap' && (
        <RoadmapModule state={workspace} token={token} onUpdateState={handleUpdateState} />
      )}
      {activeModule === 'learn' && (
        <LearnModule state={workspace} onUpdateState={handleUpdateState} />
      )}
      {activeModule === 'build' && (
        <BuildModule state={workspace} token={token} onUpdateState={handleUpdateState} />
      )}
      {activeModule === 'opportunities' && (
        <OpportunitiesModule state={workspace} onUpdateState={handleUpdateState} />
      )}
      {activeModule === 'identity' && (
        <IdentityModule
          state={workspace}
          readiness={readiness}
          token={token}
          onUpdateState={handleUpdateState}
        />
      )}
      {activeModule === 'jobs' && (
        <JobsModule state={workspace} token={token} onUpdateState={handleUpdateState} />
      )}
      {activeModule === 'agent' && (
        <AgentModule
          state={workspace}
          readiness={readiness}
          token={token}
          onUpdateState={handleUpdateState}
          onNavigate={setActiveModule}
        />
      )}
    </SidebarLayout>
  );
}
