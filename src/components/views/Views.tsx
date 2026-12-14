import {
  ArrowRight,
  CalendarCheck,
  Coins,
  Compass,
  GraduationCap,
  Wallet,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import type { TransactionType } from '../../types';
import { getAvailableSlots } from '../../utils/businessLogic';

const TRANSACTION_LABELS: Record<TransactionType, string> = {
  initial_grant: 'Initial Grant',
  booking_debit: 'Booking',
  cancellation_refund: 'Refund',
  session_earned: 'Earning',
};

export function OverviewView() {
  const {
    state,
    currentMember,
    currentBalance,
    activeBookingCount,
    setActiveView,
  } = useAppState();

  const myOffers = state.offers.filter(
    (offer) => offer.mentorId === currentMember.id,
  );

  const availableCommunityOffersCount = state.offers.filter(
    (offer) =>
      offer.isActive &&
      getAvailableSlots(offer.id, state.slots, state.bookings).length > 0,
  ).length;

  const recentTransactions = state.transactions
    .filter((tx) => tx.memberId === currentMember.id)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-[#333333] pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F4]">
            Welcome, {currentMember.name}
          </h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">{currentMember.bio}</p>
          <p className="mt-2 inline-block rounded border border-[#333333] bg-[#222222] px-2.5 py-1 text-xs font-medium text-[#F5F5F4]">
            College Roll Number: 2601070029
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveView('marketplace')}
          className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[#EA580C] px-3.5 py-2 text-xs font-medium text-[#F5F5F4] transition-colors hover:bg-[#F97316]"
        >
          <Compass className="h-3.5 w-3.5" />
          <span>Browse Marketplace</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#333333] bg-[#222222] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#A3A3A3]">
            <span>Time-Credit Balance</span>
            <Coins className="h-4 w-4 text-[#EA580C]" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#F5F5F4]">
            {currentBalance}{' '}
            <span className="text-sm font-normal text-[#A3A3A3]">credits</span>
          </p>
        </div>

        <div className="rounded-lg border border-[#333333] bg-[#222222] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#A3A3A3]">
            <span>Active Bookings</span>
            <CalendarCheck className="h-4 w-4 text-[#A3A3A3]" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#F5F5F4]">
            {activeBookingCount}
          </p>
        </div>

        <div className="rounded-lg border border-[#333333] bg-[#222222] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#A3A3A3]">
            <span>Available Offers</span>
            <Compass className="h-4 w-4 text-[#A3A3A3]" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#F5F5F4]">
            {availableCommunityOffersCount}{' '}
            <span className="text-sm font-normal text-[#A3A3A3]">
              / {state.offers.length}
            </span>
          </p>
        </div>

        <div className="rounded-lg border border-[#333333] bg-[#222222] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#A3A3A3]">
            <span>My Skill Offers</span>
            <GraduationCap className="h-4 w-4 text-[#A3A3A3]" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#F5F5F4]">
            {myOffers.length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-lg border border-[#333333] bg-[#222222] p-4 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#333333] pb-3">
            <h2 className="text-sm font-semibold text-[#F5F5F4]">
              Recent Activity
            </h2>
            <button
              type="button"
              onClick={() => setActiveView('wallet')}
              className="text-xs font-medium text-[#EA580C] hover:text-[#F97316]"
            >
              View ledger
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <p className="py-6 text-sm text-[#A3A3A3]">
              No recent activity recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-[#333333]">
              {recentTransactions.map((tx) => (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#F5F5F4]">
                      {tx.description}
                    </p>
                    <p className="text-xs text-[#A3A3A3]">
                      {TRANSACTION_LABELS[tx.type]} •{' '}
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-xs font-medium tabular-nums ${
                      tx.amount >= 0 ? 'text-[#22A06B]' : 'text-[#DC6262]'
                    }`}
                  >
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-[#333333] bg-[#222222] p-4">
          <h2 className="border-b border-[#333333] pb-3 text-sm font-semibold text-[#F5F5F4]">
            Quick Shortcuts
          </h2>
          <div className="mt-3 space-y-2">
            {(
              [
                {
                  view: 'marketplace',
                  label: 'Book a Peer Session',
                  icon: Compass,
                },
                {
                  view: 'my-sessions',
                  label: 'Manage My Sessions',
                  icon: CalendarCheck,
                },
                {
                  view: 'mentor-desk',
                  label: 'Publish a Skill Offer',
                  icon: GraduationCap,
                },
                {
                  view: 'wallet',
                  label: 'Review Credit Ledger',
                  icon: Wallet,
                },
              ] as const
            ).map((shortcut) => {
              const Icon = shortcut.icon;
              return (
                <button
                  key={shortcut.view}
                  type="button"
                  onClick={() => setActiveView(shortcut.view)}
                  className="flex w-full items-center justify-between rounded-md border border-[#333333] bg-[#292929] px-3 py-2.5 text-left text-xs font-medium text-[#F5F5F4] transition-colors hover:border-[#EA580C]/60"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 text-[#A3A3A3]" />
                    <span>{shortcut.label}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#A3A3A3]" />
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export function WalletView() {
  const { state, currentMember, walletSummary } = useAppState();
  const memberTransactions = state.transactions.filter(
    (tx) => tx.memberId === currentMember.id,
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-[#333333] pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F4]">
          Wallet
        </h1>
        <p className="mt-1 text-sm text-[#A3A3A3]">
          Time-credit ledger for {currentMember.name}.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[#333333] bg-[#222222] p-4">
          <p className="text-xs font-medium text-[#A3A3A3]">Current Balance</p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-[#F5F5F4]">
            {walletSummary.balance} cr
          </p>
        </div>
        <div className="rounded-lg border border-[#333333] bg-[#222222] p-4">
          <p className="text-xs font-medium text-[#A3A3A3]">Total Earned</p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-[#22A06B]">
            +{walletSummary.totalEarned} cr
          </p>
        </div>
        <div className="rounded-lg border border-[#333333] bg-[#222222] p-4">
          <p className="text-xs font-medium text-[#A3A3A3]">Total Spent</p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-[#DC6262]">
            -{walletSummary.totalSpent} cr
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#333333] bg-[#222222]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#333333] bg-[#292929] text-[11px] font-medium uppercase tracking-wider text-[#A3A3A3]">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#333333]">
            {memberTransactions.map((tx) => (
              <tr
                key={tx.id}
                className="transition-colors hover:bg-[#292929]/50"
              >
                <td className="whitespace-nowrap px-4 py-3 text-xs text-[#A3A3A3]">
                  {new Date(tx.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-[#F5F5F4]">{tx.description}</td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-[#A3A3A3]">
                  {TRANSACTION_LABELS[tx.type]}
                </td>
                <td
                  className={`whitespace-nowrap px-4 py-3 text-right font-mono text-xs font-medium tabular-nums ${
                    tx.amount >= 0 ? 'text-[#22A06B]' : 'text-[#DC6262]'
                  }`}
                >
                  {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
