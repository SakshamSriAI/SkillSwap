import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ChevronDown,
  Coins,
  Compass,
  GraduationCap,
  Menu,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useState } from 'react';

interface LandingPageProps {
  onEnterApp: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();

const NAV_LINKS = [
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#explore-skills', label: 'Explore Skills' },
  { href: '#why-skillswap', label: 'Why SkillSwap' },
  { href: '#faq', label: 'FAQ' },
];

const PROBLEMS = [
  {
    number: '01',
    title: 'Untapped student expertise',
    description:
      'Students have practical skills in coding, design, writing, and analysis, yet few structured ways to share them with peers.',
  },
  {
    number: '02',
    title: 'High cost of learning',
    description:
      'Quality mentorship and one-on-one tutoring often come with steep fees that price out students on tight budgets.',
  },
  {
    number: '03',
    title: 'Hard to coordinate exchanges',
    description:
      'Finding peers willing to trade knowledge fairly—and keeping track of sessions and reciprocity—rarely works in ad-hoc group chats.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Share What You Know',
    description:
      'Offer a skill you can teach and publish your available 30- or 60-minute sessions on the Mentor Desk.',
    icon: GraduationCap,
  },
  {
    step: '02',
    title: 'Earn Time Credits',
    description:
      'When a peer books and completes a session with you, you earn 1 to 5 time credits directly in your wallet ledger.',
    icon: Coins,
  },
  {
    step: '03',
    title: 'Learn Something New',
    description:
      'Spend your earned credits in the Marketplace to book one-on-one sessions with other students.',
    icon: BookOpen,
  },
];

const SKILL_CATEGORIES = [
  {
    name: 'Engineering',
    examples: 'Web Development, TypeScript, React, REST APIs, Docker',
    costRange: '2–4 cr',
  },
  {
    name: 'Design',
    examples: 'UI/UX Design, Figma Auto-Layout, Design Systems, Accessibility',
    costRange: '2–3 cr',
  },
  {
    name: 'Data & AI',
    examples: 'Python, Pandas, SQL Optimization, Prompt Evaluations',
    costRange: '2–5 cr',
  },
  {
    name: 'Product',
    examples: 'Product Specs (PRDs), Prioritization Frameworks',
    costRange: '1–5 cr',
  },
  {
    name: 'Communication',
    examples: 'Public Speaking, Demo Coaching, Technical Writing',
    costRange: '2–4 cr',
  },
  {
    name: 'Languages',
    examples: 'Conversational Spanish, Everyday Speaking Practice',
    costRange: '1 cr',
  },
];

const BENEFITS = [
  {
    title: 'Learn Without Money',
    description:
      'Exchange time instead of paying for every learning session. Every member starts with 10 time credits.',
    icon: Coins,
  },
  {
    title: 'Teach and Grow',
    description:
      'Strengthen your own understanding by mentoring peers through real concepts and hands-on walkthroughs.',
    icon: Sparkles,
  },
  {
    title: 'Student Community',
    description:
      'Learn directly from fellow students who recently mastered the exact tools and workflows you want to learn.',
    icon: Users,
  },
  {
    title: 'Mutual Growth',
    description:
      'Everyone has something valuable to share—whether it is TypeScript, Figma, Python, or public speaking.',
    icon: ShieldCheck,
  },
];

const FAQS = [
  {
    question: 'What is SkillSwap?',
    answer:
      'SkillSwap is a peer skill exchange and time-credit platform where students teach what they know, earn time credits, and spend those credits to book one-on-one learning sessions with other members.',
  },
  {
    question: 'How do time credits work?',
    answer:
      'Every member starts with 10 time credits. Skill offers are priced between 1 and 5 credits depending on session duration (30 or 60 minutes) and topic depth. When you book a session, credits are deducted immediately; if you cancel at least 2 hours before start time, you receive a 100% refund (50% rounded down if under 2 hours).',
  },
  {
    question: 'Do I need money to learn?',
    answer:
      'No. SkillSwap uses time credits tracked in a transparent transaction ledger instead of money or paid subscriptions.',
  },
  {
    question: 'Can I both teach and learn?',
    answer:
      'Yes. Every member can browse and book offers in the Marketplace while also publishing their own skill offers and available time slots from the Mentor Desk.',
  },
  {
    question: 'How do I book a session?',
    answer:
      'Open the platform, browse or filter offers in the Marketplace, choose an available time slot over the next 7 days, and click Book Session. The booking engine validates your credit balance, prevents overlapping sessions, and limits active learner bookings to 3 at a time.',
  },
  {
    question: 'What happens when a session is completed?',
    answer:
      'Once the scheduled start time arrives, the mentor marks the session as Completed in the Mentor Desk. The mentor receives the session credits in their Wallet ledger, and the learner can submit a 1-to-5 star rating.',
  },
];

export function LandingPage({ onEnterApp }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[#171717] text-[#F5F5F4]">
      {/* Section A — Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#333333] bg-[#171717]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#F5F5F4]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#333333] bg-[#222222]">
              <ArrowLeftRight className="h-4 w-4 text-[#EA580C]" />
            </span>
            <span>SkillSwap</span>
          </a>

          <nav
            className="hidden items-center gap-6 md:flex"
            aria-label="Landing Navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-medium text-[#A3A3A3] transition-colors hover:text-[#F5F5F4]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              onClick={onEnterApp}
              className="rounded-md bg-[#EA580C] px-3.5 py-2 text-xs font-medium text-[#F5F5F4] transition-colors hover:bg-[#F97316]"
            >
              Explore Platform
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center rounded-md border border-[#333333] bg-[#222222] p-2 text-[#F5F5F4] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#333333] bg-[#1C1C1C] px-4 py-3 md:hidden">
            <nav className="flex flex-col space-y-2" aria-label="Mobile Navigation">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-2 py-1.5 text-sm text-[#A3A3A3] hover:bg-[#222222] hover:text-[#F5F5F4]"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onEnterApp();
                }}
                className="mt-2 w-full rounded-md bg-[#EA580C] px-3.5 py-2 text-center text-xs font-medium text-[#F5F5F4] hover:bg-[#F97316]"
              >
                Explore Platform
              </button>
            </nav>
          </div>
        )}
      </header>

      <main id="top">
        {/* Section B — Hero */}
        <section className="border-b border-[#333333] px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="rounded border border-[#333333] bg-[#222222] px-2.5 py-1 text-[11px] font-medium text-[#A3A3A3]">
                  Peer Skill Exchange &amp; Time-Credit Platform
                </span>
                <span className="rounded border border-[#333333] bg-[#1C1C1C] px-2.5 py-1 text-[11px] font-medium text-[#F5F5F4]">
                  College Roll Number: 2601070029
                </span>
              </div>

              <h1 className="text-3xl font-semibold tracking-tight text-[#F5F5F4] sm:text-4xl lg:text-[44px] lg:leading-[1.15]">
                Your Skills Have Value.
                <br />
                Exchange Them.
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#A3A3A3]">
                Learn something new without spending money. Teach what you know,
                earn time credits, and use them to learn from other students.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onEnterApp}
                  className="inline-flex items-center gap-2 rounded-md bg-[#EA580C] px-4 py-2.5 text-sm font-medium text-[#F5F5F4] transition-colors hover:bg-[#F97316]"
                >
                  <span>Explore SkillSwap</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center rounded-md border border-[#333333] bg-[#222222] px-4 py-2.5 text-sm font-medium text-[#F5F5F4] transition-colors hover:bg-[#292929]"
                >
                  See How It Works
                </a>
              </div>
            </div>

            {/* Realistic Product Preview */}
            <div className="lg:col-span-5">
              <div className="space-y-3 rounded-lg border border-[#333333] bg-[#1C1C1C] p-4">
                <div className="flex items-center justify-between border-b border-[#333333] pb-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#A3A3A3]">
                    <Wallet className="h-3.5 w-3.5 text-[#EA580C]" />
                    <span>Time-Credit Balance</span>
                  </div>
                  <span className="rounded border border-[#EA580C]/40 bg-[#292929] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#F5F5F4]">
                    10 cr
                  </span>
                </div>

                {/* Marketplace Offer Preview Card */}
                <div className="rounded-md border border-[#333333] bg-[#222222] p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#F5F5F4]">
                      TypeScript Generics &amp; Type Narrowing
                    </p>
                    <span className="shrink-0 rounded border border-[#333333] bg-[#292929] px-2 py-0.5 font-mono text-[11px] text-[#F5F5F4]">
                      3 cr
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#A3A3A3]">
                    Saksham Srivastava • Engineering • Intermediate • 60 min
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-[#333333] pt-2.5 text-[11px]">
                    <span className="text-[#A3A3A3]">2 open slots</span>
                    <span className="rounded bg-[#EA580C] px-2.5 py-1 font-medium text-[#F5F5F4]">
                      Book Session
                    </span>
                  </div>
                </div>

                {/* Upcoming Session Preview Card */}
                <div className="rounded-md border border-[#333333] bg-[#222222] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#A3A3A3]">
                      Upcoming Session
                    </span>
                    <span className="rounded border border-[#22A06B]/40 bg-[#22A06B]/15 px-2 py-0.5 text-[11px] font-medium text-[#22A06B]">
                      Booked
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[#F5F5F4]">
                    Figma Auto-Layout &amp; Component Variants
                  </p>
                  <p className="mt-0.5 text-xs text-[#A3A3A3]">
                    Mentor: Maya Lin • 30 min • 2 cr
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section C — The Problem */}
        <section className="border-b border-[#333333] px-4 py-14 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-wider text-[#EA580C]">
                The Problem
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F5F5F4]">
                Learning shouldn&apos;t always come with a price tag.
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {PROBLEMS.map((problem) => (
                <div
                  key={problem.number}
                  className="rounded-lg border border-[#333333] bg-[#222222] p-5"
                >
                  <span className="font-mono text-xs font-medium text-[#A3A3A3]">
                    {problem.number}
                  </span>
                  <h3 className="mt-2 text-sm font-semibold text-[#F5F5F4]">
                    {problem.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A3A3A3]">
                    {problem.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section D — The Solution */}
        <section className="border-b border-[#333333] bg-[#1C1C1C] px-4 py-14 sm:px-6 sm:py-16">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium uppercase tracking-wider text-[#EA580C]">
                The Solution
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F5F5F4]">
                Introducing a different way to learn.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A3A3A3]">
                SkillSwap replaces tuition fees with a fair time-credit ledger.
                Members teach focused 30- or 60-minute sessions, earn credits
                priced by depth and duration, and spend them to learn from
                peers across campus.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-6">
              <div className="rounded-lg border border-[#333333] bg-[#222222] p-4">
                <p className="text-xs font-medium text-[#A3A3A3]">01. Teach</p>
                <p className="mt-1.5 text-sm font-semibold text-[#F5F5F4]">
                  Host a session
                </p>
                <p className="mt-1 text-xs text-[#A3A3A3]">
                  Share 30 or 60 min of practical guidance.
                </p>
              </div>
              <div className="rounded-lg border border-[#333333] bg-[#222222] p-4">
                <p className="text-xs font-medium text-[#A3A3A3]">02. Earn</p>
                <p className="mt-1.5 text-sm font-semibold text-[#22A06B]">
                  +1 to +5 credits
                </p>
                <p className="mt-1 text-xs text-[#A3A3A3]">
                  Credited upon verified session completion.
                </p>
              </div>
              <div className="rounded-lg border border-[#333333] bg-[#222222] p-4">
                <p className="text-xs font-medium text-[#A3A3A3]">03. Learn</p>
                <p className="mt-1.5 text-sm font-semibold text-[#F5F5F4]">
                  Book another skill
                </p>
                <p className="mt-1 text-xs text-[#A3A3A3]">
                  Spend credits with any peer mentor.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section E — How It Works */}
        <section
          id="how-it-works"
          className="border-b border-[#333333] px-4 py-14 sm:px-6 sm:py-16"
        >
          <div className="mx-auto max-w-6xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[#EA580C]">
              How It Works
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F5F5F4]">
              Three steps from teaching to learning.
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {HOW_IT_WORKS_STEPS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="relative rounded-lg border border-[#333333] bg-[#222222] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#333333] bg-[#292929]">
                        <Icon className="h-4 w-4 text-[#EA580C]" />
                      </span>
                      <span className="font-mono text-xs text-[#A3A3A3]">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-[#F5F5F4]">
                      {item.step} — {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A3A3A3]">
                      {item.description}
                    </p>
                    {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="mt-4 hidden h-px w-full bg-[#333333] md:block"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section F — Explore Skills */}
        <section
          id="explore-skills"
          className="border-b border-[#333333] bg-[#1C1C1C] px-4 py-14 sm:px-6 sm:py-16"
        >
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#EA580C]">
                  Explore Skills
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F5F5F4]">
                  Skill categories across the community.
                </h2>
              </div>
              <button
                type="button"
                onClick={onEnterApp}
                className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[#EA580C] px-4 py-2 text-xs font-medium text-[#F5F5F4] transition-colors hover:bg-[#F97316]"
              >
                <span>Explore Marketplace</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SKILL_CATEGORIES.map((category) => (
                <div
                  key={category.name}
                  className="rounded-lg border border-[#333333] bg-[#222222] p-4 transition-colors hover:border-[#444444]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#F5F5F4]">
                      {category.name}
                    </h3>
                    <span className="rounded border border-[#333333] bg-[#292929] px-2 py-0.5 font-mono text-[11px] text-[#A3A3A3]">
                      {category.costRange}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#A3A3A3]">
                    {category.examples}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section G — Why SkillSwap? */}
        <section
          id="why-skillswap"
          className="border-b border-[#333333] px-4 py-14 sm:px-6 sm:py-16"
        >
          <div className="mx-auto max-w-6xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[#EA580C]">
              Why SkillSwap?
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F5F5F4]">
              Built for reciprocal student learning.
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="rounded-lg border border-[#333333] bg-[#222222] p-5"
                  >
                    <Icon className="h-4 w-4 text-[#EA580C]" />
                    <h3 className="mt-3 text-sm font-semibold text-[#F5F5F4]">
                      {benefit.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A3A3A3]">
                      {benefit.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section H — Product Preview */}
        <section className="border-b border-[#333333] bg-[#1C1C1C] px-4 py-14 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[#EA580C]">
              Product Showcase
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F5F5F4]">
              Everything needed to teach, book, and track credits.
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-[#333333] bg-[#222222] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F4]">
                  <Compass className="h-4 w-4 text-[#EA580C]" />
                  <span>Skill Marketplace</span>
                </div>
                <p className="mt-1.5 text-xs text-[#A3A3A3]">
                  Search by skill or mentor, filter by category and level, sort
                  by cost or rating, and book future 7-day time slots.
                </p>
              </div>

              <div className="rounded-lg border border-[#333333] bg-[#222222] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F4]">
                  <Wallet className="h-4 w-4 text-[#EA580C]" />
                  <span>Credit Wallet</span>
                </div>
                <p className="mt-1.5 text-xs text-[#A3A3A3]">
                  Ledger-derived balance showing initial grants, session
                  bookings, cancellation refunds, and mentor earnings.
                </p>
              </div>

              <div className="rounded-lg border border-[#333333] bg-[#222222] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F4]">
                  <CalendarCheck className="h-4 w-4 text-[#EA580C]" />
                  <span>My Sessions</span>
                </div>
                <p className="mt-1.5 text-xs text-[#A3A3A3]">
                  Filter Upcoming, Completed, and Cancelled bookings, cancel
                  sessions with automatic refund rules, and rate mentors.
                </p>
              </div>

              <div className="rounded-lg border border-[#333333] bg-[#222222] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F4]">
                  <GraduationCap className="h-4 w-4 text-[#EA580C]" />
                  <span>Mentor Desk</span>
                </div>
                <p className="mt-1.5 text-xs text-[#A3A3A3]">
                  Publish validated skill offers with future slots, review
                  incoming learner bookings, and mark sessions completed.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section I — FAQ */}
        <section
          id="faq"
          className="border-b border-[#333333] px-4 py-14 sm:px-6 sm:py-16"
        >
          <div className="mx-auto max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[#EA580C]">
              FAQ
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F5F5F4]">
              Frequently asked questions
            </h2>

            <div className="mt-8 divide-y divide-[#333333] rounded-lg border border-[#333333] bg-[#222222]">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-[#F5F5F4] transition-colors hover:bg-[#292929]/60"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#A3A3A3] transition-transform ${
                          isOpen ? 'rotate-180 text-[#EA580C]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#333333] px-5 py-3.5 text-xs leading-relaxed text-[#A3A3A3]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section J — Final CTA */}
        <section className="border-b border-[#333333] bg-[#1C1C1C] px-4 py-14 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-[#F5F5F4] sm:text-3xl">
              Your next skill could be one exchange away.
            </h2>
            <p className="mt-3 text-sm text-[#A3A3A3]">
              Start sharing what you know. Discover what others can teach you.
            </p>
            <button
              type="button"
              onClick={onEnterApp}
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#EA580C] px-5 py-2.5 text-sm font-medium text-[#F5F5F4] transition-colors hover:bg-[#F97316]"
            >
              <span>Explore SkillSwap</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>

      {/* Section K — Footer */}
      <footer className="px-4 py-10 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F4]">
              <ArrowLeftRight className="h-4 w-4 text-[#EA580C]" />
              <span>SkillSwap</span>
            </div>
            <p className="mt-1 text-xs text-[#A3A3A3]">
              Peer skill exchange and time-credit platform for students.
            </p>
            <p className="mt-2 text-xs font-medium text-[#F5F5F4]">
              College Roll Number: 2601070029
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#A3A3A3]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-[#F5F5F4]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onEnterApp}
              className="font-medium text-[#EA580C] transition-colors hover:text-[#F97316]"
            >
              Explore Platform
            </button>
          </div>
        </div>

        <div className="mx-auto mt-6 max-w-6xl border-t border-[#333333] pt-5 text-xs text-[#A3A3A3]">
          &copy; {CURRENT_YEAR} SkillSwap. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
