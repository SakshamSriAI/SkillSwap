import { Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import type { BookingStatus } from '../../types';

type SessionTab = 'Booked' | 'Completed' | 'Cancelled';

const TABS: Array<{ id: SessionTab; label: string }> = [
  { id: 'Booked', label: 'Upcoming' },
  { id: 'Completed', label: 'Completed' },
  { id: 'Cancelled', label: 'Cancelled' },
];

const STATUS_STYLES: Record<BookingStatus, string> = {
  Booked: 'border-[#EA580C]/40 bg-[#EA580C]/15 text-[#F97316]',
  Completed: 'border-[#22A06B]/40 bg-[#22A06B]/15 text-[#22A06B]',
  Cancelled: 'border-[#333333] bg-[#292929] text-[#A3A3A3]',
};

export function MySessionsView() {
  const { state, currentMember, cancelSession, rateSession } = useAppState();
  const [activeTab, setActiveTab] = useState<SessionTab>('Booked');
  const [ratingValues, setRatingValues] = useState<Record<string, number>>({});
  const [ratingComments, setRatingComments] = useState<Record<string, string>>(
    {},
  );
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const offerById = useMemo(
    () => new Map(state.offers.map((o) => [o.id, o])),
    [state.offers],
  );
  const slotById = useMemo(
    () => new Map(state.slots.map((s) => [s.id, s])),
    [state.slots],
  );
  const memberById = useMemo(
    () => new Map(state.members.map((m) => [m.id, m])),
    [state.members],
  );
  const reviewByBookingId = useMemo(
    () => new Map(state.reviews.map((r) => [r.bookingId, r])),
    [state.reviews],
  );

  const myBookings = useMemo(() => {
    return state.bookings
      .filter(
        (b) =>
          b.learnerId === currentMember.id || b.mentorId === currentMember.id,
      )
      .sort((a, b) => {
        const slotA = slotById.get(a.slotId);
        const slotB = slotById.get(b.slotId);
        const timeA = slotA ? new Date(slotA.startTime).getTime() : 0;
        const timeB = slotB ? new Date(slotB.startTime).getTime() : 0;
        return timeA - timeB;
      });
  }, [state.bookings, currentMember.id, slotById]);

  const counts = useMemo(() => {
    return {
      Booked: myBookings.filter((b) => b.status === 'Booked').length,
      Completed: myBookings.filter((b) => b.status === 'Completed').length,
      Cancelled: myBookings.filter((b) => b.status === 'Cancelled').length,
    };
  }, [myBookings]);

  const filteredBookings = useMemo(
    () => myBookings.filter((b) => b.status === activeTab),
    [myBookings, activeTab],
  );

  const handleCancel = (bookingId: string) => {
    const result = cancelSession(bookingId);
    if (result.ok) {
      setFeedback({
        type: 'success',
        message: `Session cancelled (${bookingId}). Refunded ${result.refundAmount} cr.`,
      });
    } else {
      setFeedback({ type: 'error', message: result.error });
    }
  };

  const handleRate = (bookingId: string) => {
    const rating = ratingValues[bookingId] ?? 5;
    const comment = ratingComments[bookingId] ?? '';
    const result = rateSession(bookingId, rating, comment);
    if (result.ok) {
      setFeedback({
        type: 'success',
        message: `Submitted ${rating}-star rating for session ${bookingId}.`,
      });
    } else {
      setFeedback({ type: 'error', message: result.error });
    }
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-[#333333] pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F4]">
          My Sessions
        </h1>
        <p className="mt-1 text-sm text-[#A3A3A3]">
          Manage upcoming, completed, and cancelled sessions for{' '}
          {currentMember.name}.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded-md border px-4 py-2.5 text-sm ${
            feedback.type === 'success'
              ? 'border-[#22A06B]/50 bg-[#22A06B]/10 text-[#F5F5F4]'
              : 'border-[#DC6262]/50 bg-[#DC6262]/10 text-[#F5F5F4]'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="flex gap-1 border-b border-[#333333]">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-3.5 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-[#EA580C] text-[#F5F5F4]'
                  : 'border-transparent text-[#A3A3A3] hover:text-[#F5F5F4]'
              }`}
            >
              {tab.label} ({counts[tab.id]})
            </button>
          );
        })}
      </div>

      {filteredBookings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#333333] bg-[#222222] p-8 text-center text-sm text-[#A3A3A3]">
          No {activeTab.toLowerCase()} sessions found.
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredBookings.map((booking) => {
            const offer = offerById.get(booking.offerId);
            const slot = slotById.get(booking.slotId);
            const mentor = memberById.get(booking.mentorId);
            const learner = memberById.get(booking.learnerId);
            const existingReview = reviewByBookingId.get(booking.id);
            const isLearner = booking.learnerId === currentMember.id;

            return (
              <li
                key={booking.id}
                className="rounded-lg border border-[#333333] bg-[#222222] p-4 text-sm"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#F5F5F4]">
                        {offer?.title ?? booking.offerId}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLES[booking.status]}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <p className="text-xs text-[#A3A3A3]">
                      Mentor: {mentor?.name ?? booking.mentorId} • Learner:{' '}
                      {learner?.name ?? booking.learnerId}
                    </p>

                    {slot && (
                      <p className="text-xs text-[#F5F5F4]">
                        {new Date(slot.startTime).toLocaleDateString()} •{' '}
                        {new Date(slot.startTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        –{' '}
                        {new Date(slot.endTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    )}

                    <p className="text-xs text-[#A3A3A3]">
                      Booking ID:{' '}
                      <span className="font-mono text-[#F5F5F4]">
                        {booking.id}
                      </span>{' '}
                      • Cost:{' '}
                      <span className="font-mono text-[#F5F5F4]">
                        {booking.creditCost} cr
                      </span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {booking.status === 'Booked' && (
                      <button
                        type="button"
                        onClick={() => handleCancel(booking.id)}
                        className="rounded-md border border-[#DC6262]/60 bg-[#292929] px-3 py-1.5 text-xs font-medium text-[#DC6262] transition-colors hover:bg-[#DC6262]/15"
                      >
                        Cancel Session
                      </button>
                    )}
                  </div>
                </div>

                {booking.status === 'Completed' && isLearner && (
                  <div className="mt-3 border-t border-[#333333] pt-3">
                    {existingReview ? (
                      <p className="inline-flex items-center gap-1.5 text-xs text-[#A3A3A3]">
                        <span>Your rating:</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#D69E36]">
                          <Star className="h-3.5 w-3.5" />
                          {existingReview.rating}
                        </span>
                        {existingReview.comment && (
                          <span className="text-[#F5F5F4]">
                            — &ldquo;{existingReview.comment}&rdquo;
                          </span>
                        )}
                      </p>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          htmlFor={`rating-${booking.id}`}
                          className="text-xs font-medium text-[#A3A3A3]"
                        >
                          Rate session:
                        </label>
                        <select
                          id={`rating-${booking.id}`}
                          value={ratingValues[booking.id] ?? 5}
                          onChange={(e) =>
                            setRatingValues((prev) => ({
                              ...prev,
                              [booking.id]: Number(e.target.value),
                            }))
                          }
                          className="rounded-md border border-[#333333] bg-[#292929] px-2.5 py-1 text-xs text-[#F5F5F4] focus:border-[#EA580C] focus:outline-none"
                        >
                          {[5, 4, 3, 2, 1].map((stars) => (
                            <option key={stars} value={stars}>
                              {stars} Star{stars > 1 ? 's' : ''}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={ratingComments[booking.id] ?? ''}
                          onChange={(e) =>
                            setRatingComments((prev) => ({
                              ...prev,
                              [booking.id]: e.target.value,
                            }))
                          }
                          placeholder="Optional feedback..."
                          className="min-w-0 w-full rounded-md border border-[#333333] bg-[#292929] px-2.5 py-1 text-xs text-[#F5F5F4] placeholder-[#A3A3A3] focus:border-[#EA580C] focus:outline-none sm:w-auto sm:flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => handleRate(booking.id)}
                          className="rounded-md bg-[#EA580C] px-3 py-1 text-xs font-medium text-[#F5F5F4] transition-colors hover:bg-[#F97316]"
                        >
                          Submit Rating
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
