import { Search, Star } from 'lucide-react';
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
    <div className="space-y-5">
      <div className="border-b border-[#333333] pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F4]">
          Marketplace
        </h1>
        <p className="mt-1 text-sm text-[#A3A3A3]">
          Browse and book peer skill sessions ({filteredOffers.length} of{' '}
          {state.offers.length} shown).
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

      <div className="grid grid-cols-1 gap-2.5 rounded-lg border border-[#333333] bg-[#222222] p-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skill or mentor..."
            aria-label="Search skill or mentor"
            className="w-full rounded-md border border-[#333333] bg-[#292929] py-1.5 pl-8 pr-3 text-sm text-[#F5F5F4] placeholder-[#A3A3A3] focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as 'all' | SkillCategory)
          }
          aria-label="Filter by category"
          className="rounded-md border border-[#333333] bg-[#292929] px-3 py-1.5 text-sm text-[#F5F5F4] focus:border-[#EA580C] focus:outline-none"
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
          className="rounded-md border border-[#333333] bg-[#292929] px-3 py-1.5 text-sm text-[#F5F5F4] focus:border-[#EA580C] focus:outline-none"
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
          className="rounded-md border border-[#333333] bg-[#292929] px-3 py-1.5 text-sm text-[#F5F5F4] focus:border-[#EA580C] focus:outline-none"
        >
          <option value="cost-asc">Sort: Lowest Cost</option>
          <option value="cost-desc">Sort: Highest Cost</option>
          <option value="rating-desc">Sort: Highest Rating</option>
        </select>
      </div>

      {filteredOffers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#333333] bg-[#222222] p-8 text-center text-sm text-[#A3A3A3]">
          No skill offers match your current filters.
        </div>
      ) : (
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
                className="flex flex-col justify-between rounded-lg border border-[#333333] bg-[#222222] p-4 transition-colors hover:border-[#444444]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-sm font-semibold text-[#F5F5F4]">
                      {offer.title}
                    </h2>
                    <span className="shrink-0 rounded border border-[#EA580C]/40 bg-[#292929] px-2 py-0.5 font-mono text-xs font-medium text-[#F5F5F4]">
                      {offer.creditCost} cr
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A3A3A3]">
                    {offer.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="rounded bg-[#292929] px-2 py-0.5 text-[#F5F5F4]">
                      {mentor?.name ?? 'Unknown'}
                    </span>
                    <span className="rounded bg-[#292929] px-2 py-0.5 text-[#A3A3A3]">
                      {offer.category}
                    </span>
                    <span className="rounded bg-[#292929] px-2 py-0.5 text-[#A3A3A3]">
                      {offer.level}
                    </span>
                    <span className="rounded bg-[#292929] px-2 py-0.5 text-[#A3A3A3]">
                      {offer.durationMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1 rounded bg-[#292929] px-2 py-0.5 text-[#A3A3A3]">
                      <Star className="h-3 w-3 text-[#D69E36]" />
                      {rating.count > 0
                        ? `${rating.average} (${rating.count})`
                        : 'No reviews'}
                    </span>
                    <span className="rounded bg-[#292929] px-2 py-0.5 text-[#A3A3A3]">
                      {availableSlots.length} open
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#333333] pt-3 sm:flex-nowrap">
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
                      className="min-w-0 flex-1 rounded-md border border-[#333333] bg-[#292929] px-2.5 py-1.5 text-xs text-[#F5F5F4] focus:border-[#EA580C] focus:outline-none disabled:opacity-50"
                    >
                      {availableSlots.map((slot) => (
                        <option key={slot.id} value={slot.id}>
                          {formatSlotTime(slot.startTime)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="flex-1 text-xs text-[#A3A3A3]">
                      No available slots
                    </span>
                  )}

                  <button
                    type="button"
                    disabled={isBookingDisabled}
                    onClick={() => handleBook(offer.id, activeSlotId)}
                    className="shrink-0 rounded-md bg-[#EA580C] px-3 py-1.5 text-xs font-medium text-[#F5F5F4] transition-colors hover:bg-[#F97316] disabled:cursor-not-allowed disabled:border disabled:border-[#333333] disabled:bg-[#292929] disabled:text-[#A3A3A3]"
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
      )}
    </div>
  );
}
