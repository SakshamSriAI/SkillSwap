import type {
  PersistedAppData,
  Review,
  SessionBooking,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  TimeSlot,
  Transaction,
} from '../types';

export const MAX_ACTIVE_BOOKINGS_PER_LEARNER = 3;
export const FULL_REFUND_HOURS_THRESHOLD = 2;

export interface WalletSummary {
  balance: number;
  totalEarned: number;
  totalSpent: number;
}

export type BookingResult =
  | {
      ok: true;
      booking: SessionBooking;
      transaction: Transaction;
      nextState: PersistedAppData;
    }
  | {
      ok: false;
      error: string;
    };

export type CancelBookingResult =
  | {
      ok: true;
      booking: SessionBooking;
      refundAmount: number;
      transaction: Transaction | null;
      nextState: PersistedAppData;
    }
  | {
      ok: false;
      error: string;
    };

export type CompleteSessionResult =
  | {
      ok: true;
      booking: SessionBooking;
      transaction: Transaction;
      nextState: PersistedAppData;
    }
  | {
      ok: false;
      error: string;
    };

export type SubmitReviewResult =
  | {
      ok: true;
      review: Review;
      nextState: PersistedAppData;
    }
  | {
      ok: false;
      error: string;
    };

export type CreateOfferResult =
  | {
      ok: true;
      offer: SkillOffer;
      slots: TimeSlot[];
      nextState: PersistedAppData;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Sums all transaction amounts for a member to derive their current time-credit balance.
 * Ledger is the single source of truth: initial grant (+10) + signed transactions.
 */
export function calculateWalletBalance(
  memberId: string,
  transactions: Transaction[],
): number {
  return transactions.reduce((total, tx) => {
    return tx.memberId === memberId ? total + tx.amount : total;
  }, 0);
}

/**
 * Computes wallet balance, total earned, and total spent from the transaction ledger.
 */
export function getWalletSummary(
  memberId: string,
  transactions: Transaction[],
): WalletSummary {
  let balance = 0;
  let totalEarned = 0;
  let totalSpent = 0;

  for (const tx of transactions) {
    if (tx.memberId !== memberId) continue;
    balance += tx.amount;
    if (tx.type === 'session_earned' && tx.amount > 0) {
      totalEarned += tx.amount;
    } else if (tx.type === 'booking_debit' && tx.amount < 0) {
      totalSpent += Math.abs(tx.amount);
    }
  }

  return { balance, totalEarned, totalSpent };
}

/**
 * Counts active ('Booked') bookings for a learner.
 */
export function getActiveBookingCount(
  memberId: string,
  bookings: SessionBooking[],
): number {
  return bookings.filter(
    (booking) =>
      booking.status === 'Booked' && booking.learnerId === memberId,
  ).length;
}

/**
 * Returns future, unbooked time slots for a given offer within the next 7 days, sorted chronologically.
 */
export function getAvailableSlots(
  offerId: string,
  slots: TimeSlot[],
  bookings: SessionBooking[],
  now: Date = new Date(),
): TimeSlot[] {
  const activeSlotIds = new Set(
    bookings
      .filter((booking) => booking.status === 'Booked')
      .map((booking) => booking.slotId),
  );

  const nowMs = now.getTime();
  const sevenDaysMs = nowMs + 7 * 24 * 60 * 60_000;

  return slots
    .filter((slot) => {
      if (slot.offerId !== offerId) return false;
      if (slot.isBooked || activeSlotIds.has(slot.id)) return false;
      const startMs = new Date(slot.startTime).getTime();
      return startMs > nowMs && startMs <= sevenDaysMs + 24 * 60 * 60_000;
    })
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );
}

/**
 * Checks whether two ISO time intervals [startA, endA) and [startB, endB) overlap.
 * Uses: startA < endB && endA > startB
 */
export function checkTimeOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
): boolean {
  const aStart = new Date(startA).getTime();
  const aEnd = new Date(endA).getTime();
  const bStart = new Date(startB).getTime();
  const bEnd = new Date(endB).getTime();

  if (
    Number.isNaN(aStart) ||
    Number.isNaN(aEnd) ||
    Number.isNaN(bStart) ||
    Number.isNaN(bEnd)
  ) {
    return false;
  }

  return aStart < bEnd && aEnd > bStart;
}

/**
 * Calculates the credit refund for cancelling a booking.
 * - Non-'Booked' bookings return 0.
 * - Full refund (100%) if cancelled at least 2 hours before the slot start (or if slot is omitted).
 * - 50% refund (rounded down) if cancelled less than 2 hours before the slot start.
 */
export function calculateRefund(
  booking: SessionBooking,
  slot?: TimeSlot,
  cancelledAt: Date = new Date(),
): number {
  if (booking.status !== 'Booked') {
    return 0;
  }

  if (!slot) {
    return booking.creditCost;
  }

  const hoursUntilStart =
    (new Date(slot.startTime).getTime() - cancelledAt.getTime()) /
    (60 * 60_000);

  if (hoursUntilStart >= FULL_REFUND_HOURS_THRESHOLD) {
    return booking.creditCost;
  }

  return Math.floor(booking.creditCost * 0.5);
}

/**
 * Computes the average star rating and review count for a given skill offer.
 */
export function getOfferAverageRating(
  offerId: string,
  reviews: Review[],
): { average: number; count: number } {
  const matching = reviews.filter((review) => review.offerId === offerId);
  if (matching.length === 0) {
    return { average: 0, count: 0 };
  }

  const sum = matching.reduce((acc, review) => acc + review.rating, 0);
  return {
    average: Number((sum / matching.length).toFixed(1)),
    count: matching.length,
  };
}

function generateUniqueId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Validates all 7 booking rules and produces the updated state atomically.
 */
export function executeBooking(
  state: PersistedAppData,
  params: {
    offerId: string;
    slotId: string;
    learnerId: string;
    notes?: string;
    now?: Date;
  },
): BookingResult {
  const now = params.now ?? new Date();
  const nowIso = now.toISOString();

  // 7. Offer is valid
  const offer = state.offers.find(
    (item) => item.id === params.offerId && item.isActive,
  );
  if (!offer) {
    return { ok: false, error: 'Selected skill offer is invalid or inactive.' };
  }

  // 2. No self-booking
  if (offer.mentorId === params.learnerId) {
    return { ok: false, error: 'You cannot book your own skill offer.' };
  }

  const slot = state.slots.find(
    (item) => item.id === params.slotId && item.offerId === offer.id,
  );
  if (!slot) {
    return { ok: false, error: 'Selected time slot does not exist.' };
  }

  // 3. Slot is in the future
  if (new Date(slot.startTime).getTime() <= now.getTime()) {
    return { ok: false, error: 'Selected time slot is in the past.' };
  }

  // 4. Slot is not already occupied
  const slotHasActiveBooking = state.bookings.some(
    (b) => b.slotId === slot.id && b.status === 'Booked',
  );
  if (slot.isBooked || slotHasActiveBooking) {
    return { ok: false, error: 'This time slot is already occupied.' };
  }

  // 1. Sufficient credits
  const balance = calculateWalletBalance(params.learnerId, state.transactions);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits. You have ${balance} cr, but this session costs ${offer.creditCost} cr.`,
    };
  }

  // 5. Maximum 3 active bookings per learner
  const activeCount = getActiveBookingCount(params.learnerId, state.bookings);
  if (activeCount >= MAX_ACTIVE_BOOKINGS_PER_LEARNER) {
    return {
      ok: false,
      error: `Maximum ${MAX_ACTIVE_BOOKINGS_PER_LEARNER} active bookings reached.`,
    };
  }

  // 6. No overlapping active sessions for this learner
  const slotById = new Map(state.slots.map((s) => [s.id, s]));
  const hasOverlap = state.bookings.some((existing) => {
    if (existing.status !== 'Booked') return false;
    if (
      existing.learnerId !== params.learnerId &&
      existing.mentorId !== params.learnerId
    ) {
      return false;
    }
    const existingSlot = slotById.get(existing.slotId);
    if (!existingSlot) return false;
    return checkTimeOverlap(
      slot.startTime,
      slot.endTime,
      existingSlot.startTime,
      existingSlot.endTime,
    );
  });

  if (hasOverlap) {
    return {
      ok: false,
      error: 'This slot overlaps with one of your existing active sessions.',
    };
  }

  const bookingId = generateUniqueId('bk');
  const booking: SessionBooking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    mentorId: offer.mentorId,
    learnerId: params.learnerId,
    status: 'Booked',
    creditCost: offer.creditCost,
    notes: params.notes?.trim() || undefined,
    bookedAt: nowIso,
  };

  const transaction: Transaction = {
    id: generateUniqueId('tx'),
    memberId: params.learnerId,
    type: 'booking_debit',
    amount: -offer.creditCost,
    description: `Booked: ${offer.title}`,
    relatedBookingId: bookingId,
    createdAt: nowIso,
  };

  const nextState: PersistedAppData = {
    ...state,
    slots: state.slots.map((s) =>
      s.id === slot.id ? { ...s, isBooked: true } : s,
    ),
    bookings: [booking, ...state.bookings],
    transactions: [transaction, ...state.transactions],
  };

  return { ok: true, booking, transaction, nextState };
}

/**
 * Cancels a Booked session, frees its slot, and issues at most one refund transaction.
 */
export function cancelBooking(
  state: PersistedAppData,
  params: {
    bookingId: string;
    memberId: string;
    now?: Date;
  },
): CancelBookingResult {
  const now = params.now ?? new Date();
  const nowIso = now.toISOString();

  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (
    booking.learnerId !== params.memberId &&
    booking.mentorId !== params.memberId
  ) {
    return { ok: false, error: 'You are not authorized to cancel this session.' };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Cannot cancel a session that is already ${booking.status}.`,
    };
  }

  const alreadyRefunded = state.transactions.some(
    (tx) =>
      tx.relatedBookingId === booking.id && tx.type === 'cancellation_refund',
  );
  if (alreadyRefunded) {
    return { ok: false, error: 'Refund has already been issued for this booking.' };
  }

  const slot = state.slots.find((s) => s.id === booking.slotId);
  const offer = state.offers.find((o) => o.id === booking.offerId);
  const refundAmount = calculateRefund(booking, slot, now);

  const updatedBooking: SessionBooking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: nowIso,
  };

  const transaction: Transaction | null =
    refundAmount > 0
      ? {
          id: generateUniqueId('tx'),
          memberId: booking.learnerId,
          type: 'cancellation_refund',
          amount: refundAmount,
          description: `Refund: ${offer?.title ?? booking.offerId}`,
          relatedBookingId: booking.id,
          createdAt: nowIso,
        }
      : null;

  const nextState: PersistedAppData = {
    ...state,
    slots: state.slots.map((s) =>
      s.id === booking.slotId ? { ...s, isBooked: false } : s,
    ),
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b,
    ),
    transactions: transaction
      ? [transaction, ...state.transactions]
      : state.transactions,
  };

  return {
    ok: true,
    booking: updatedBooking,
    refundAmount,
    transaction,
    nextState,
  };
}

/**
 * Marks a Booked session as Completed and credits the mentor exactly once.
 */
export function completeSession(
  state: PersistedAppData,
  params: {
    bookingId: string;
    mentorId: string;
    now?: Date;
  },
): CompleteSessionResult {
  const now = params.now ?? new Date();
  const nowIso = now.toISOString();

  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (
    booking.mentorId !== params.mentorId ||
    (offer && offer.mentorId !== params.mentorId)
  ) {
    return {
      ok: false,
      error: 'Only the mentor who owns this offer can complete the session.',
    };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Cannot complete a session with status ${booking.status}.`,
    };
  }

  const slot = state.slots.find((s) => s.id === booking.slotId);
  if (!slot) {
    return { ok: false, error: 'Associated time slot not found.' };
  }

  if (now.getTime() < new Date(slot.startTime).getTime()) {
    return {
      ok: false,
      error: 'Session cannot be completed before its scheduled start time.',
    };
  }

  const alreadyEarned = state.transactions.some(
    (tx) =>
      tx.relatedBookingId === booking.id && tx.type === 'session_earned',
  );
  if (alreadyEarned) {
    return {
      ok: false,
      error: 'Earnings have already been credited for this session.',
    };
  }

  const updatedBooking: SessionBooking = {
    ...booking,
    status: 'Completed',
    completedAt: nowIso,
  };

  const transaction: Transaction = {
    id: generateUniqueId('tx'),
    memberId: booking.mentorId,
    type: 'session_earned',
    amount: booking.creditCost,
    description: `Earned: ${offer?.title ?? booking.offerId}`,
    relatedBookingId: booking.id,
    createdAt: nowIso,
  };

  const nextState: PersistedAppData = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b,
    ),
    transactions: [transaction, ...state.transactions],
  };

  return {
    ok: true,
    booking: updatedBooking,
    transaction,
    nextState,
  };
}

/**
 * Submits a 1–5 star review for a Completed booking by its learner.
 */
export function submitSessionReview(
  state: PersistedAppData,
  params: {
    bookingId: string;
    reviewerId: string;
    rating: number;
    comment?: string;
    now?: Date;
  },
): SubmitReviewResult {
  const now = params.now ?? new Date();
  const nowIso = now.toISOString();

  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== params.reviewerId) {
    return {
      ok: false,
      error: 'Only the learner who booked this session can rate it.',
    };
  }

  if (booking.status !== 'Completed') {
    return {
      ok: false,
      error: 'You can only rate a session after it has been completed.',
    };
  }

  if (!Number.isInteger(params.rating) || params.rating < 1 || params.rating > 5) {
    return { ok: false, error: 'Rating must be an integer between 1 and 5.' };
  }

  const alreadyReviewed = state.reviews.some(
    (r) => r.bookingId === booking.id,
  );
  if (alreadyReviewed) {
    return {
      ok: false,
      error: 'A rating has already been submitted for this booking.',
    };
  }

  const review: Review = {
    id: generateUniqueId('rev'),
    bookingId: booking.id,
    offerId: booking.offerId,
    mentorId: booking.mentorId,
    reviewerId: params.reviewerId,
    rating: params.rating,
    comment: params.comment?.trim() ?? '',
    createdAt: nowIso,
  };

  const nextState: PersistedAppData = {
    ...state,
    reviews: [review, ...state.reviews],
  };

  return { ok: true, review, nextState };
}

/**
 * Validates and creates a new SkillOffer along with at least one valid future TimeSlot.
 */
export function createSkillOffer(
  state: PersistedAppData,
  params: {
    mentorId: string;
    title: string;
    description: string;
    category: SkillCategory;
    level: SkillLevel;
    durationMinutes: SessionDuration;
    creditCost: number;
    slotStartTimes: string[];
    now?: Date;
  },
): CreateOfferResult {
  const now = params.now ?? new Date();
  const nowIso = now.toISOString();

  const title = params.title.trim();
  const description = params.description.trim();

  if (!title) {
    return { ok: false, error: 'Skill title is required.' };
  }
  if (!description) {
    return { ok: false, error: 'Description is required.' };
  }
  if (
    !Number.isInteger(params.creditCost) ||
    params.creditCost < 1 ||
    params.creditCost > 5
  ) {
    return {
      ok: false,
      error: 'Credit cost must be a whole number between 1 and 5.',
    };
  }
  if (params.durationMinutes !== 30 && params.durationMinutes !== 60) {
    return { ok: false, error: 'Duration must be 30 or 60 minutes.' };
  }

  const cleanedStarts = params.slotStartTimes
    .map((s) => s.trim())
    .filter(Boolean);

  if (cleanedStarts.length === 0) {
    return {
      ok: false,
      error: 'At least one valid future time slot is required.',
    };
  }

  const offerId = generateUniqueId('off');
  const seenStartMs = new Set<number>();
  const newSlots: TimeSlot[] = [];

  for (const rawStart of cleanedStarts) {
    const startDate = new Date(rawStart);
    const startMs = startDate.getTime();
    if (Number.isNaN(startMs)) {
      return { ok: false, error: `Invalid slot date/time: "${rawStart}".` };
    }
    if (startMs <= now.getTime()) {
      return {
        ok: false,
        error: 'All time slots must be in the future.',
      };
    }
    if (seenStartMs.has(startMs)) {
      return {
        ok: false,
        error: 'Duplicate time slots are not allowed.',
      };
    }

    const endDate = new Date(startMs + params.durationMinutes * 60_000);
    const overlapsNew = newSlots.some((existing) =>
      checkTimeOverlap(
        startDate.toISOString(),
        endDate.toISOString(),
        existing.startTime,
        existing.endTime,
      ),
    );
    if (overlapsNew) {
      return {
        ok: false,
        error: 'Time slots within the same offer cannot overlap.',
      };
    }

    seenStartMs.add(startMs);
    newSlots.push({
      id: generateUniqueId('slot'),
      offerId,
      mentorId: params.mentorId,
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
      isBooked: false,
      createdAt: nowIso,
    });
  }

  const offer: SkillOffer = {
    id: offerId,
    mentorId: params.mentorId,
    title,
    description,
    category: params.category,
    level: params.level,
    durationMinutes: params.durationMinutes,
    creditCost: params.creditCost,
    isActive: true,
    createdAt: nowIso,
  };

  const nextState: PersistedAppData = {
    ...state,
    offers: [offer, ...state.offers],
    slots: [...state.slots, ...newSlots],
  };

  return { ok: true, offer, slots: newSlots, nextState };
}
