import { useCallback, useEffect, useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { Sidebar } from './components/Sidebar';
import { MarketplaceView } from './components/views/MarketplaceView';
import { MentorDeskView } from './components/views/MentorDeskView';
import { MySessionsView } from './components/views/MySessionsView';
import { OverviewView, WalletView } from './components/views/Views';
import { AppStateProvider, useAppState } from './context/AppStateContext';

function isAppPath(pathname: string): boolean {
  return pathname === '/app' || pathname.startsWith('/app/');
}

function AppShell({ onBackHome }: { onBackHome: () => void }) {
  const { activeView } = useAppState();

  return (
    <div className="flex min-h-screen flex-col bg-[#171717] text-[#F5F5F4] md:flex-row">
      <Sidebar onBackHome={onBackHome} />
      <main className="min-w-0 flex-1 px-4 py-5 sm:px-8 sm:py-7">
        <div className="mx-auto max-w-5xl">
          {activeView === 'overview' && <OverviewView />}
          {activeView === 'marketplace' && <MarketplaceView />}
          {activeView === 'my-sessions' && <MySessionsView />}
          {activeView === 'mentor-desk' && <MentorDeskView />}
          {activeView === 'wallet' && <WalletView />}
        </div>
      </main>
    </div>
  );
}

export function App() {
  const [pathname, setPathname] = useState<string>(
    () => window.location.pathname,
  );

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const inApp = isAppPath(pathname);

  useEffect(() => {
    document.title = inApp
      ? 'SkillSwap — Platform'
      : 'SkillSwap — Your Skills Have Value.';
  }, [inApp]);

  const navigate = useCallback((target: '/' | '/app') => {
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setPathname(target);
    window.scrollTo(0, 0);
  }, []);

  if (!inApp) {
    return <LandingPage onEnterApp={() => navigate('/app')} />;
  }

  return (
    <AppStateProvider>
      <AppShell onBackHome={() => navigate('/')} />
    </AppStateProvider>
  );
}

export default App;
