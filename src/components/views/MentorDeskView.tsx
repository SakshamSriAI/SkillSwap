import { Plus, Star, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { useAppState } from '../../context/AppStateContext';
import type {
  SessionDuration,
  SkillCategory,
  SkillLevel,
} from '../../types';
import {
  getAvailableSlots,
  getOfferAverageRating,
} from '../../utils/businessLogic';

const CATEGORIES: SkillCategory[] = [
  'Engineering',
  'Design',
  'Data & AI',
  'Product',
  'Communication',
  'Languages',
];

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export function MentorDeskView() {
  const { state, currentMember, createOffer, completeMentorSession } =
    useAppState();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Engineering');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [durationMinutes, setDurationMinutes] = useState<SessionDuration>(30);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [slotInputs, setSlotInputs] = useState<string[]>(['']);
  const [offerFeedback, setOfferFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [bookingFeedback, setBookingFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const memberById = useMemo(
    () => new Map(state.members.map((m) => [m.id, m])),
    [state.members],
  );
  const offerById = useMemo(
    () => new Map(state.offers.map((o) => [o.id, o])),
    [state.offers],
  );
  const slotById = useMemo(
    () => new Map(state.slots.map((s) => [s.id, s])),
    [state.slots],
  );

  const myOffers = useMemo(
    () => state.offers.filter((offer) => offer.mentorId === currentMember.id),
    [state.offers, currentMember.id],
  );

  const mentorBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === currentMember.id)
      .sort((a, b) => {
        const slotA = slotById.get(a.slotId);
        const slotB = slotById.get(b.slotId);
        const timeA = slotA ? new Date(slotA.startTime).getTime() : 0;
        const timeB = slotB ? new Date(slotB.startTime).getTime() : 0;
        return timeA - timeB;
      });
  }, [state.bookings, currentMember.id, slotById]);

  const handleAddSlotInput = () => {
    setSlotInputs((prev) => [...prev, '']);
  };

  const handleRemoveSlotInput = (index: number) => {
    setSlotInputs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSlotChange = (index: number, value: string) => {
    setSlotInputs((prev) =>
      prev.map((item, idx) => (idx === index ? value : item)),
    );
  };

  const handleCreateOffer = (e: FormEvent) => {
    e.preventDefault();
    const result = createOffer({
      title,
      description,
      category,
      level,
      durationMinutes,
      creditCost,
      slotStartTimes: slotInputs,
    });

    if (result.ok) {
      setOfferFeedback({
        type: 'success',
        message: `Created "${result.offer.title}" with ${result.slots.length} slot(s).`,
      });
      setTitle('');
      setDescription('');
      setCreditCost(2);
      setSlotInputs(['']);
    } else {
      setOfferFeedback({ type: 'error', message: result.error });
    }
  };

  const handleComplete = (bookingId: string) => {
    const result = completeMentorSession(bookingId);
    if (result.ok) {
      setBookingFeedback({
        type: 'success',
        message: `Session ${bookingId} marked Completed. Earned +${result.transaction.amount} cr.`,
      });
    } else {
      setBookingFeedback({ type: 'error', message: result.error });
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#333333] pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F4]">
          Mentor Desk
        </h1>
        <p className="mt-1 text-sm text-[#A3A3A3]">
          Create skill offers, manage incoming bookings, and complete sessions
          for {currentMember.name}.
        </p>
      </div>

      {/* Create Skill Offer Form */}
      <section className="rounded-lg border border-[#333333] bg-[#222222] p-4 sm:p-5">
        <h2 className="border-b border-[#333333] pb-3 text-sm font-semibold text-[#F5F5F4]">
          Create New Skill Offer
        </h2>

        {offerFeedback && (
          <div
            role="status"
            className={`mt-3 rounded-md border px-3.5 py-2 text-sm ${
              offerFeedback.type === 'success'
                ? 'border-[#22A06B]/50 bg-[#22A06B]/10 text-[#F5F5F4]'
                : 'border-[#DC6262]/50 bg-[#DC6262]/10 text-[#F5F5F4]'
            }`}
          >
            {offerFeedback.message}
          </div>
        )}

        <form onSubmit={handleCreateOffer} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-medium text-[#A3A3A3]"
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. React Hooks Deep Dive"
                className="mt-1.5 w-full rounded-md border border-[#333333] bg-[#292929] px-3 py-1.5 text-sm text-[#F5F5F4] placeholder-[#A3A3A3] focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-medium text-[#A3A3A3]"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="mt-1.5 w-full rounded-md border border-[#333333] bg-[#292929] px-2.5 py-1.5 text-sm text-[#F5F5F4] focus:border-[#EA580C] focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-medium text-[#A3A3A3]"
                >
                  Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="mt-1.5 w-full rounded-md border border-[#333333] bg-[#292929] px-2.5 py-1.5 text-sm text-[#F5F5F4] focus:border-[#EA580C] focus:outline-none"
                >
                  {LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="offer-description"
              className="block text-xs font-medium text-[#A3A3A3]"
            >
              Description *
            </label>
            <textarea
              id="offer-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will the learner practice or build?"
              className="mt-1.5 w-full rounded-md border border-[#333333] bg-[#292929] px-3 py-1.5 text-sm text-[#F5F5F4] placeholder-[#A3A3A3] focus:border-[#EA580C] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="offer-duration"
                className="block text-xs font-medium text-[#A3A3A3]"
              >
                Duration
              </label>
              <select
                id="offer-duration"
                value={durationMinutes}
                onChange={(e) =>
                  setDurationMinutes(Number(e.target.value) as SessionDuration)
                }
                className="mt-1.5 w-full rounded-md border border-[#333333] bg-[#292929] px-2.5 py-1.5 text-sm text-[#F5F5F4] focus:border-[#EA580C] focus:outline-none"
              >
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-cost"
                className="block text-xs font-medium text-[#A3A3A3]"
              >
                Credit Cost (1–5)
              </label>
              <input
                id="offer-cost"
                type="number"
                min={1}
                max={5}
                value={creditCost}
                onChange={(e) => setCreditCost(Number(e.target.value))}
                className="mt-1.5 w-full rounded-md border border-[#333333] bg-[#292929] px-3 py-1.5 text-sm text-[#F5F5F4] focus:border-[#EA580C] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#A3A3A3]">
                Available Future Time Slots *
              </span>
              <button
                type="button"
                onClick={handleAddSlotInput}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#EA580C] hover:text-[#F97316]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Slot</span>
              </button>
            </div>

            {slotInputs.map((slotVal, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="datetime-local"
                  value={slotVal}
                  onChange={(e) => handleSlotChange(idx, e.target.value)}
                  aria-label={`Time slot ${idx + 1}`}
                  className="min-w-0 flex-1 rounded-md border border-[#333333] bg-[#292929] px-3 py-1.5 text-sm text-[#F5F5F4] focus:border-[#EA580C] focus:outline-none"
                />
                {slotInputs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSlotInput(idx)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#333333] bg-[#292929] px-2.5 py-1.5 text-xs text-[#A3A3A3] hover:text-[#F5F5F4]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="rounded-md bg-[#EA580C] px-4 py-2 text-xs font-medium text-[#F5F5F4] transition-colors hover:bg-[#F97316]"
          >
            Publish Offer
          </button>
        </form>
      </section>

      {/* Bookings for Mentor's Offers */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[#F5F5F4]">
          Incoming Bookings ({mentorBookings.length})
        </h2>

        {bookingFeedback && (
          <div
            role="status"
            className={`rounded-md border px-3.5 py-2 text-sm ${
              bookingFeedback.type === 'success'
                ? 'border-[#22A06B]/50 bg-[#22A06B]/10 text-[#F5F5F4]'
                : 'border-[#DC6262]/50 bg-[#DC6262]/10 text-[#F5F5F4]'
            }`}
          >
            {bookingFeedback.message}
          </div>
        )}

        {mentorBookings.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#333333] bg-[#222222] p-6 text-sm text-[#A3A3A3]">
            No bookings for your offers yet.
          </div>
        ) : (
          <ul className="space-y-2.5">
            {mentorBookings.map((booking) => {
              const offer = offerById.get(booking.offerId);
              const slot = slotById.get(booking.slotId);
              const learner = memberById.get(booking.learnerId);

              return (
                <li
                  key={booking.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[#333333] bg-[#222222] p-4 text-sm sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#F5F5F4]">
                        {offer?.title ?? booking.offerId}
                      </span>
                      <span className="rounded border border-[#333333] bg-[#292929] px-2 py-0.5 text-[11px] font-medium text-[#A3A3A3]">
                        {booking.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#A3A3A3]">
                      Learner: {learner?.name ?? booking.learnerId} • Cost:{' '}
                      <span className="font-mono text-[#F5F5F4]">
                        {booking.creditCost} cr
                      </span>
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
                    <p className="font-mono text-[11px] text-[#A3A3A3]">
                      {booking.id}
                    </p>
                  </div>

                  {booking.status === 'Booked' && (
                    <button
                      type="button"
                      onClick={() => handleComplete(booking.id)}
                      className="shrink-0 rounded-md bg-[#22A06B] px-3 py-1.5 text-xs font-medium text-[#F5F5F4] transition-opacity hover:opacity-90"
                    >
                      Complete Session
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Mentor's Own Offers */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[#F5F5F4]">
          Your Skill Offers ({myOffers.length})
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {myOffers.map((offer) => {
            const openSlots = getAvailableSlots(
              offer.id,
              state.slots,
              state.bookings,
            );
            const rating = getOfferAverageRating(offer.id, state.reviews);
            return (
              <div
                key={offer.id}
                className="rounded-lg border border-[#333333] bg-[#222222] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#F5F5F4]">
                    {offer.title}
                  </h3>
                  <span className="shrink-0 rounded border border-[#333333] bg-[#292929] px-2 py-0.5 font-mono text-xs text-[#F5F5F4]">
                    {offer.creditCost} cr
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#A3A3A3]">
                  {offer.category} • {offer.level} • {offer.durationMinutes} min
                </p>
                <div className="mt-2 flex items-center gap-3 text-xs text-[#A3A3A3]">
                  <span>{openSlots.length} future slots available</span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 text-[#D69E36]" />
                    {rating.count > 0
                      ? `${rating.average} (${rating.count})`
                      : 'No reviews yet'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
