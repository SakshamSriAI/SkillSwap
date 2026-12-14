import { useMemo, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import type { SkillCategory, SkillLevel } from '../../types';
import {
  getAvailableSlots,
  getOfferAverageRating,
} from '../../utils/businessLogic';

type SortOption = 'cost-asc' | 'cost-desc' | 'rating-desc';

const CATEGORIES: SkillCategory[] = [
  'Engineering',
  'Design',
  'Data & AI',
  'Product',
  'Communication',
  'Languages',
];

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

function formatSlotTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MarketplaceView() {
  const { state, currentMember, bookSession } = useAppState();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | SkillCategory>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | SkillLevel>('all');
  const [sortBy, setSortBy] = useState<SortOption>('cost-asc');
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const memberById = useMemo(
    () => new Map(state.members.map((m) => [m.id, m])),
    [state.members],
  );

  const filteredOffers = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = state.offers.filter((offer) => {
      if (!offer.isActive) return false;
      if (categoryFilter !== 'all' && offer.category !== categoryFilter) {
        return false;
      }
      if (levelFilter !== 'all' && offer.level !== levelFilter) {
        return false;
      }
      if (query) {
        const mentorName =
          memberById.get(offer.mentorId)?.name.toLowerCase() ?? '';
        const titleMatch = offer.title.toLowerCase().includes(query);
        const mentorMatch = mentorName.includes(query);
        if (!titleMatch && !mentorMatch) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
      if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
      const ratingA = getOfferAverageRating(a.id, state.reviews).average;
      const ratingB = getOfferAverageRating(b.id, state.reviews).average;
      return ratingB - ratingA;
    });
  }, [
    state.offers,
    state.reviews,
    memberById,
    search,
    categoryFilter,
    levelFilter,
    sortBy,
  ]);

  const handleBook = (offerId: string, fallbackSlotId: string) => {
    const slotId = selectedSlots[offerId] || fallbackSlotId;
    const result = bookSession(offerId, slotId);

    if (result.ok) {
      setFeedback({
        type: 'success',
        message: `Booking confirmed (${result.booking.id}). ${result.booking.creditCost} credits deducted.`,
      });
    } else {
      setFeedback({
        type: 'error',
        message: result.error,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Marketplace</h1>
        <p className="mt-1 text-sm text-slate-600">
          Browse and book peer skill sessions ({filteredOffers.length} of{' '}
          {state.offers.length} shown).
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded-md border px-4 py-2.5 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-red-300 bg-red-50 text-red-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search skill or mentor..."
          aria-label="Search skill or mentor"
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
        />

        <select
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as 'all' | SkillCategory)
          }
          aria-label="Filter by category"
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value as 'all' | SkillLevel)}
          aria-label="Filter by level"
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Levels</option>
          {LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          aria-label="Sort offers"
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="cost-asc">Sort: Lowest Cost</option>
          <option value="cost-desc">Sort: Highest Cost</option>
          <option value="rating-desc">Sort: Highest Rating</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredOffers.map((offer) => {
          const mentor = memberById.get(offer.mentorId);
          const availableSlots = getAvailableSlots(
            offer.id,
            state.slots,
            state.bookings,
          );
          const rating = getOfferAverageRating(offer.id, state.reviews);
          const isOwnOffer = offer.mentorId === currentMember.id;
          const isFullyBooked = availableSlots.length === 0;
          const isBookingDisabled = isOwnOffer || isFullyBooked;
          const activeSlotId =
            selectedSlots[offer.id] &&
            availableSlots.some((s) => s.id === selectedSlots[offer.id])
              ? selectedSlots[offer.id]
              : availableSlots[0]?.id ?? '';

          return (
            <div
              key={offer.id}
              className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-medium text-slate-900">{offer.title}</h2>
                  <span className="shrink-0 rounded bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                    {offer.creditCost} cr
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{offer.description}</p>

                <div className="mt-3 flex flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span>Mentor: {mentor?.name ?? 'Unknown'}</span>
                  <span>•</span>
                  <span>{offer.category}</span>
                  <span>•</span>
                  <span>{offer.level}</span>
                  <span>•</span>
                  <span>{offer.durationMinutes} min</span>
                  <span>•</span>
                  <span>
                    Rating:{' '}
                    {rating.count > 0
                      ? `${rating.average}★ (${rating.count})`
                      : 'No reviews'}
                  </span>
                  <span>•</span>
                  <span>{availableSlots.length} available slots</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 sm:flex-nowrap">
                {availableSlots.length > 0 ? (
                  <select
                    value={activeSlotId}
                    onChange={(e) =>
                      setSelectedSlots((prev) => ({
                        ...prev,
                        [offer.id]: e.target.value,
                      }))
                    }
                    disabled={isBookingDisabled}
                    aria-label={`Select slot for ${offer.title}`}
                    className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 disabled:bg-slate-100"
                  >
                    {availableSlots.map((slot) => (
                      <option key={slot.id} value={slot.id}>
                        {formatSlotTime(slot.startTime)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="flex-1 text-xs text-slate-400">
                    No available slots
                  </span>
                )}

                <button
                  type="button"
                  disabled={isBookingDisabled}
                  onClick={() => handleBook(offer.id, activeSlotId)}
                  className="shrink-0 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                >
                  {isOwnOffer
                    ? 'Your Offer'
                    : isFullyBooked
                      ? 'Fully Booked'
                      : 'Book Session'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
