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

export function MySessionsView() {
  const { state, currentMember } = useAppState();
  const offerById = new Map(state.offers.map((o) => [o.id, o]));
  const slotById = new Map(state.slots.map((s) => [s.id, s]));
  const memberById = new Map(state.members.map((m) => [m.id, m]));

  const myBookings = state.bookings.filter(
    (b) => b.learnerId === currentMember.id || b.mentorId === currentMember.id,
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">My Sessions</h1>
        <p className="mt-1 text-sm text-slate-600">
          Upcoming and past sessions for {currentMember.name}.
        </p>
      </div>

      {myBookings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          No sessions booked yet. Visit the Marketplace to book a session.
        </div>
      ) : (
        <ul className="space-y-2">
          {myBookings.map((booking) => {
            const offer = offerById.get(booking.offerId);
            const slot = slotById.get(booking.slotId);
            const mentor = memberById.get(booking.mentorId);
            const learner = memberById.get(booking.learnerId);
            const roleLabel =
              booking.learnerId === currentMember.id ? 'Learner' : 'Mentor';

            return (
              <li
                key={booking.id}
                className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-white p-4 text-sm sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {offer?.title ?? booking.offerId}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Role: {roleLabel} • Mentor: {mentor?.name ?? booking.mentorId}{' '}
                    • Learner: {learner?.name ?? booking.learnerId}
                  </p>
                  {slot && (
                    <p className="mt-0.5 text-xs text-slate-500">
                      Scheduled: {new Date(slot.startTime).toLocaleString()}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                    {booking.creditCost} cr
                  </span>
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                    {booking.status}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function MentorDeskView() {
  const { state, currentMember } = useAppState();
  const myOffers = state.offers.filter(
    (offer) => offer.mentorId === currentMember.id,
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Mentor Desk</h1>
        <p className="mt-1 text-sm text-slate-600">
          Skill offers and availability managed by {currentMember.name}.
        </p>
      </div>

      <div className="space-y-3">
        {myOffers.map((offer) => {
          const openSlots = getAvailableSlots(
            offer.id,
            state.slots,
            state.bookings,
          );
          return (
            <div
              key={offer.id}
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-medium text-slate-900">{offer.title}</h2>
                <span className="text-xs text-slate-500">
                  {offer.durationMinutes} min • {offer.creditCost} cr
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {openSlots.length} future slots available
              </p>
            </div>
          );
        })}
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

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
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
