import { Sidebar } from './components/Sidebar';
import { MarketplaceView } from './components/views/MarketplaceView';
import { MentorDeskView } from './components/views/MentorDeskView';
import { MySessionsView } from './components/views/MySessionsView';
import { OverviewView, WalletView } from './components/views/Views';
import { AppStateProvider, useAppState } from './context/AppStateContext';

function AppShell() {
  const { activeView } = useAppState();

  return (
    <div className="flex min-h-screen flex-col bg-[#171717] text-[#F5F5F4] md:flex-row">
      <Sidebar />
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
  return (
    <AppStateProvider>
      <AppShell />
    </AppStateProvider>
  );
}

export default App;
