import { useAppState } from '../../context/AppStateContext';
import type { TransactionType } from '../../types';

const TRANSACTION_LABELS: Record<TransactionType, string> = {
  initial_grant: 'Initial Grant',
  booking_debit: 'Booking',
  cancellation_refund: 'Refund',
  session_earned: 'Earning',
};

export function OverviewView() {
  const { state, currentMember, currentBalance, activeBookingCount } =
    useAppState();

  const myOffers = state.offers.filter(
    (offer) => offer.mentorId === currentMember.id,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Welcome, {currentMember.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{currentMember.bio}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Time-Credit Balance</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {currentBalance} credits
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Active Bookings</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {activeBookingCount}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">My Skill Offers</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {myOffers.length}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Community Offers</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {state.offers.length}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
        Foundation active: {state.members.length} members, {state.offers.length}{' '}
        skill offers, and {state.slots.length} scheduled slots persisted in
        LocalStorage (schema v{state.version}).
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
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Wallet</h1>
        <p className="mt-1 text-sm text-slate-600">
          Time-credit ledger for {currentMember.name}.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Current Balance</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {walletSummary.balance} cr
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Earned</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700">
            +{walletSummary.totalEarned} cr
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Spent</p>
          <p className="mt-1 text-2xl font-semibold text-rose-700">
            -{walletSummary.totalSpent} cr
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Date</th>
              <th className="px-4 py-2.5">Description</th>
              <th className="px-4 py-2.5">Type</th>
              <th className="px-4 py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {memberTransactions.map((tx) => (
              <tr key={tx.id}>
                <td className="px-4 py-2.5 text-xs text-slate-500">
                  {new Date(tx.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-2.5 text-slate-900">{tx.description}</td>
                <td className="px-4 py-2.5 text-slate-600">
                  {TRANSACTION_LABELS[tx.type]}
                </td>
                <td
                  className={`px-4 py-2.5 text-right font-medium ${
                    tx.amount >= 0 ? 'text-emerald-700' : 'text-rose-700'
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
