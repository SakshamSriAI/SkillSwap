import { Sidebar } from './components/Sidebar';
import { MarketplaceView } from './components/views/MarketplaceView';
import {
  MentorDeskView,
  MySessionsView,
  OverviewView,
  WalletView,
} from './components/views/Views';
import { AppStateProvider, useAppState } from './context/AppStateContext';

function AppShell() {
  const { activeView } = useAppState();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar />
      <main className="flex-1 p-6">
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
