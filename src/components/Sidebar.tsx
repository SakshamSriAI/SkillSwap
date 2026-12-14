import {
  ArrowLeft,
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

export function Sidebar({ onBackHome }: { onBackHome?: () => void }) {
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
    <aside className="flex w-full flex-col border-b border-[#333333] bg-[#1C1C1C] md:w-64 md:shrink-0 md:border-b-0 md:border-r">
      <div className="border-b border-[#333333] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#292929] border border-[#333333]">
            <Coins className="h-4 w-4 text-[#EA580C]" />
          </div>
          <div>
            <span className="block text-sm font-semibold tracking-tight text-[#F5F5F4]">
              SkillSwap
            </span>
            <span className="block text-[11px] text-[#A3A3A3]">
              Time-Credit Exchange
            </span>
          </div>
        </div>
      </div>

      <div className="border-b border-[#333333] px-4 py-3.5">
        <label
          htmlFor="member-switcher"
          className="block text-[11px] font-medium uppercase tracking-wider text-[#A3A3A3]"
        >
          Active Member
        </label>
        <select
          id="member-switcher"
          value={currentMember.id}
          onChange={(e) => setCurrentMemberId(e.target.value)}
          className="mt-1.5 w-full rounded-md border border-[#333333] bg-[#222222] px-2.5 py-1.5 text-sm text-[#F5F5F4] focus:border-[#EA580C] focus:outline-none"
        >
          {state.members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="truncate text-[#A3A3A3]">{currentMember.role}</span>
          <span className="shrink-0 rounded border border-[#EA580C]/40 bg-[#292929] px-2 py-0.5 font-medium text-[#F5F5F4]">
            {currentBalance} cr
          </span>
        </div>
      </div>

      <nav
        className="flex flex-wrap gap-1 p-2.5 md:flex-1 md:flex-col md:space-y-1 md:p-3"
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
              className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors md:w-full ${
                isActive
                  ? 'bg-[#292929] text-[#F5F5F4]'
                  : 'text-[#A3A3A3] hover:bg-[#222222] hover:text-[#F5F5F4]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-[#EA580C]' : 'text-[#A3A3A3]'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[#333333] p-3">
        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-[#333333] bg-[#222222] px-3 py-2 text-xs font-medium text-[#A3A3A3] transition-colors hover:bg-[#292929] hover:text-[#F5F5F4]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>
        )}
        <button
          type="button"
          onClick={resetDemoData}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-[#333333] bg-[#222222] px-3 py-2 text-xs font-medium text-[#A3A3A3] transition-colors hover:bg-[#292929] hover:text-[#F5F5F4]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>
    </aside>
  );
}
