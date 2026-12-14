export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SkillCategory =
  | 'Engineering'
  | 'Design'
  | 'Data & AI'
  | 'Product'
  | 'Communication'
  | 'Languages';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type TransactionType =
  | 'initial_grant'
  | 'booking_debit'
  | 'session_earned'
  | 'cancellation_refund';

export type NavView =
  | 'overview'
  | 'marketplace'
  | 'my-sessions'
  | 'mentor-desk'
  | 'wallet';

export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  bio: string;
  avatarColor: string;
  joinedAt: string; // ISO 8601
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: number; // 1 to 5
  isActive: boolean;
  createdAt: string; // ISO 8601
}

export interface TimeSlot {
  id: string;
  offerId: string;
  mentorId: string;
  startTime: string; // ISO 8601
  endTime: string; // ISO 8601
  isBooked: boolean;
  createdAt: string; // ISO 8601
}

export interface SessionBooking {
  id: string;
  offerId: string;
  slotId: string;
  mentorId: string;
  learnerId: string;
  status: BookingStatus;
  creditCost: number;
  notes?: string;
  bookedAt: string; // ISO 8601
  completedAt?: string; // ISO 8601
  cancelledAt?: string; // ISO 8601
}

export interface Transaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number; // Positive for credit, negative for debit
  description: string;
  relatedBookingId?: string;
  createdAt: string; // ISO 8601
}

export interface Review {
  id: string;
  bookingId: string;
  offerId: string;
  mentorId: string;
  reviewerId: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string; // ISO 8601
}

export interface PersistedAppData {
  version: number;
  currentMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  slots: TimeSlot[];
  bookings: SessionBooking[];
  transactions: Transaction[];
  reviews: Review[];
}
