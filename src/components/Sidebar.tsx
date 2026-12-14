import {
  CalendarCheck,
  Coins,
  Compass,
  GraduationCap,
  LayoutDashboard,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { NavView } from '../types';

const NAV_ITEMS: Array<{
  id: NavView;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Marketplace', icon: Compass },
  { id: 'my-sessions', label: 'My Sessions', icon: CalendarCheck },
  { id: 'mentor-desk', label: 'Mentor Desk', icon: GraduationCap },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
];

export function Sidebar() {
  const {
    state,
    activeView,
    setActiveView,
    currentMember,
    currentBalance,
    setCurrentMemberId,
    resetDemoData,
  } = useAppState();

  return (
    <aside className="flex w-full flex-col border-b border-slate-200 bg-white md:w-64 md:shrink-0 md:border-b-0 md:border-r">
      <div className="border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2">
          <Coins className="h-5 w-5 text-blue-600" />
          <span className="text-lg font-semibold text-slate-900">SkillSwap</span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500">Peer Skill & Time-Credit Exchange</p>
      </div>

      <div className="border-b border-slate-200 px-4 py-3">
        <label
          htmlFor="member-switcher"
          className="block text-xs font-medium uppercase tracking-wide text-slate-500"
        >
          Active Member
        </label>
        <select
          id="member-switcher"
          value={currentMember.id}
          onChange={(e) => setCurrentMemberId(e.target.value)}
          className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
        >
          {state.members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
          <span className="truncate">{currentMember.role}</span>
          <span className="ml-2 shrink-0 rounded bg-blue-50 px-2 py-0.5 font-medium text-blue-700">
            {currentBalance} cr
          </span>
        </div>
      </div>

      <nav
        className="flex flex-wrap gap-1 p-2 md:flex-1 md:flex-col md:space-y-1 md:p-3"
        aria-label="Primary Navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors md:w-full md:gap-3 ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <button
          type="button"
          onClick={resetDemoData}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>
    </aside>
  );
}
