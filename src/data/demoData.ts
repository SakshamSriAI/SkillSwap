import type {
  Member,
  PersistedAppData,
  SkillOffer,
  TimeSlot,
  Transaction,
} from '../types';

export const STORAGE_VERSION = 1;
export const INITIAL_MEMBER_CREDITS = 10;

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

function futureSlotDate(baseDate: Date, daysAhead: number, hour: number, minute = 0): Date {
  const date = new Date(baseDate);
  date.setDate(date.getDate() + daysAhead);
  date.setHours(hour, minute, 0, 0);
  return date;
}

export function createDemoData(now: Date = new Date()): PersistedAppData {
  const joinedTimestamp = new Date(now.getTime() - 14 * 24 * 60 * 60_000).toISOString();
  const createdTimestamp = new Date(now.getTime() - 7 * 24 * 60 * 60_000).toISOString();

  const members: Member[] = [
    {
      id: 'mem-1',
      name: 'Saksham Srivastava',
      email: 'aarav.mehta@skillswap.dev',
      role: 'Senior Frontend Engineer',
      bio: 'Specializes in React, TypeScript architecture, and web performance.',
      avatarColor: '#2563eb',
      joinedAt: joinedTimestamp,
    },
    {
      id: 'mem-2',
      name: 'Maya Lin',
      email: 'maya.lin@skillswap.dev',
      role: 'Staff Product Designer',
      bio: 'Focuses on design systems, accessibility, and rapid prototyping in Figma.',
      avatarColor: '#7c3aed',
      joinedAt: joinedTimestamp,
    },
    {
      id: 'mem-3',
      name: 'Lucas Silva',
      email: 'lucas.silva@skillswap.dev',
      role: 'ML & Data Engineer',
      bio: 'Builds data pipelines, SQL optimization workflows, and LLM evaluations.',
      avatarColor: '#059669',
      joinedAt: joinedTimestamp,
    },
    {
      id: 'mem-4',
      name: 'Priya Nair',
      email: 'priya.nair@skillswap.dev',
      role: 'Product Manager',
      bio: 'Helps engineers and designers sharpen product strategy and stakeholder storytelling.',
      avatarColor: '#d97706',
      joinedAt: joinedTimestamp,
    },
    {
      id: 'mem-5',
      name: 'Elena Rostova',
      email: 'elena.rostova@skillswap.dev',
      role: 'Technical Communicator & Polyglot',
      bio: 'Coaches technical writing, public speaking, and conversational Spanish.',
      avatarColor: '#dc2626',
      joinedAt: joinedTimestamp,
    },
    {
      id: 'mem-6',
      name: 'Devon Brooks',
      email: 'devon.brooks@skillswap.dev',
      role: 'Backend & DevOps Engineer',
      bio: 'Teaches Node.js APIs, Docker fundamentals, and CI/CD reliability.',
      avatarColor: '#0891b2',
      joinedAt: joinedTimestamp,
    },
  ];

  const offers: SkillOffer[] = [
    {
      id: 'off-1',
      mentorId: 'mem-1',
      title: 'TypeScript Generics & Type Narrowing',
      description: 'Practical patterns for writing type-safe React hooks and utility functions.',
      category: 'Engineering',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-2',
      mentorId: 'mem-1',
      title: 'React State & Rendering Performance',
      description: 'Identify unnecessary re-renders and structure state cleanly.',
      category: 'Engineering',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 4,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-3',
      mentorId: 'mem-2',
      title: 'Figma Auto-Layout & Component Variants',
      description: 'Build responsive UI components and reusable design tokens from scratch.',
      category: 'Design',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-4',
      mentorId: 'mem-2',
      title: 'Design System Audit & Accessibility',
      description: 'Review contrast, keyboard navigation, and component API ergonomics.',
      category: 'Design',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-5',
      mentorId: 'mem-3',
      title: 'SQL Query Optimization & Indexing',
      description: 'Read EXPLAIN plans and speed up slow relational queries.',
      category: 'Data & AI',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 4,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-6',
      mentorId: 'mem-3',
      title: 'Intro to Prompt Evals & Structured Outputs',
      description: 'Design deterministic evaluation harnesses for LLM-backed features.',
      category: 'Data & AI',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-7',
      mentorId: 'mem-4',
      title: 'Writing Crisp Product Specs (PRDs)',
      description: 'Turn ambiguous ideas into scoped, testable engineering milestones.',
      category: 'Product',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-8',
      mentorId: 'mem-4',
      title: 'Prioritization Frameworks for Small Teams',
      description: 'Balance tech debt, user requests, and roadmap bets without thrash.',
      category: 'Product',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-9',
      mentorId: 'mem-5',
      title: 'Technical Presentation & Demo Coaching',
      description: 'Structure a 5-minute engineering demo that lands clearly with any audience.',
      category: 'Communication',
      level: 'Intermediate',
      durationMinutes: 30,
      creditCost: 2,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-10',
      mentorId: 'mem-5',
      title: 'Conversational Spanish for Beginners',
      description: 'Practice everyday greetings, travel phrases, and listening confidence.',
      category: 'Languages',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-11',
      mentorId: 'mem-5',
      title: 'Async Technical Writing Workshop',
      description: 'Write RFCs, design docs, and status updates that get read and acted on.',
      category: 'Communication',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 4,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-12',
      mentorId: 'mem-6',
      title: 'Dockerizing Node & Vite Apps',
      description: 'Multi-stage Dockerfiles, environment config, and local container debugging.',
      category: 'Engineering',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-13',
      mentorId: 'mem-6',
      title: 'REST API Error Handling & Validation',
      description: 'Consistent status codes, schema validation, and idempotent endpoints.',
      category: 'Engineering',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      isActive: true,
      createdAt: createdTimestamp,
    },
    {
      id: 'off-14',
      mentorId: 'mem-3',
      title: 'Python Pandas Data Cleaning Sprint',
      description: 'Handle missing values, joins, and messy CSV pipelines cleanly.',
      category: 'Data & AI',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      isActive: true,
      createdAt: createdTimestamp,
    },
  ];

  // Create multiple future slots across the next 7 days (days 1..7)
  const slotSchedule: Array<{ offerId: string; dayOffset: number; hour: number; minute?: number }> = [
    { offerId: 'off-1', dayOffset: 1, hour: 10 },
    { offerId: 'off-1', dayOffset: 3, hour: 15 },
    { offerId: 'off-2', dayOffset: 2, hour: 11 },
    { offerId: 'off-2', dayOffset: 5, hour: 16 },
    { offerId: 'off-3', dayOffset: 1, hour: 14 },
    { offerId: 'off-3', dayOffset: 4, hour: 10, minute: 30 },
    { offerId: 'off-4', dayOffset: 2, hour: 15 },
    { offerId: 'off-4', dayOffset: 6, hour: 11 },
    { offerId: 'off-5', dayOffset: 1, hour: 16 },
    { offerId: 'off-5', dayOffset: 4, hour: 14 },
    { offerId: 'off-6', dayOffset: 2, hour: 9, minute: 30 },
    { offerId: 'off-6', dayOffset: 5, hour: 13 },
    { offerId: 'off-7', dayOffset: 1, hour: 11, minute: 30 },
    { offerId: 'off-7', dayOffset: 3, hour: 17 },
    { offerId: 'off-8', dayOffset: 4, hour: 16 },
    { offerId: 'off-8', dayOffset: 7, hour: 10 },
    { offerId: 'off-9', dayOffset: 2, hour: 13 },
    { offerId: 'off-9', dayOffset: 6, hour: 15, minute: 30 },
    { offerId: 'off-10', dayOffset: 1, hour: 18 },
    { offerId: 'off-10', dayOffset: 5, hour: 18 },
    { offerId: 'off-11', dayOffset: 3, hour: 11 },
    { offerId: 'off-11', dayOffset: 7, hour: 14 },
    { offerId: 'off-12', dayOffset: 2, hour: 17 },
    { offerId: 'off-12', dayOffset: 5, hour: 10 },
    { offerId: 'off-13', dayOffset: 3, hour: 13 },
    { offerId: 'off-13', dayOffset: 6, hour: 16 },
    { offerId: 'off-14', dayOffset: 4, hour: 11 },
    { offerId: 'off-14', dayOffset: 7, hour: 16 },
  ];

  const offerById = new Map(offers.map((offer) => [offer.id, offer]));

  const slots: TimeSlot[] = slotSchedule.map((entry, idx) => {
    const offer = offerById.get(entry.offerId)!;
    const start = futureSlotDate(now, entry.dayOffset, entry.hour, entry.minute ?? 0);
    const end = addMinutes(start, offer.durationMinutes);
    return {
      id: `slot-${idx + 1}`,
      offerId: offer.id,
      mentorId: offer.mentorId,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      isBooked: false,
      createdAt: createdTimestamp,
    };
  });

  const transactions: Transaction[] = members.map((member, idx) => ({
    id: `tx-init-${idx + 1}`,
    memberId: member.id,
    type: 'initial_grant',
    amount: INITIAL_MEMBER_CREDITS,
    description: 'Welcome time-credit grant',
    createdAt: joinedTimestamp,
  }));

  return {
    version: STORAGE_VERSION,
    currentMemberId: members[0].id,
    members,
    offers,
    slots,
    bookings: [],
    transactions,
    reviews: [],
  };
}
