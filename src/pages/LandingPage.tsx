import React from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ShieldCheck,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import {
  computeCategoryBreakdown,
  computeDashboardMetrics,
  computeMonthlySeries,
} from '../utils/analytics';
import { formatCurrency } from '../utils/formatters';
import { ResilientImage } from '../components/ResilientImage';
import { AppRoute } from '../types/finance';

interface LandingPageProps {
  onGetStarted: (route?: AppRoute) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const { state } = useFinance();
  const { transactions, goals, profile } = state;
  const currency = profile.currency;

  const metrics = computeDashboardMetrics(transactions, goals);
  const monthlySeries = computeMonthlySeries(transactions, 6);
  const topCategories = computeCategoryBreakdown(transactions, 'month').slice(0, 4);

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-[#090E1A] dark:text-slate-100">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm dark:border-slate-800/80 dark:bg-[#090E1A]/95">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
          >
            Money<span className="text-emerald-600 dark:text-emerald-400">Wise</span>
          </a>

          <nav
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex dark:text-slate-300"
            aria-label="Landing Navigation"
          >
            <a
              href="#preview"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-white"
            >
              Preview
            </a>
            <a
              href="#features"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-white"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-white"
            >
              How It Works
            </a>
            <a
              href="#benefits"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-white"
            >
              Benefits
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onGetStarted('dashboard')}
              className="min-h-[40px] whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="mx-auto max-w-[1280px] px-4 pb-12 pt-10 sm:px-6 lg:px-8 lg:pb-16 lg:pt-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-emerald-700 dark:text-emerald-400">
              Pocket money &amp; savings studio for students
            </p>
            <h1
              className="mt-3 font-display font-bold tracking-tight text-slate-900 dark:text-white"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.65rem)',
                lineHeight: 1.08,
                textWrap: 'balance',
              }}
            >
              Your Money. Your Goals. Your Future.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              MoneyWise turns monthly allowances, part-time earnings, and everyday campus
              expenses into clear financial habits. Track every rupee or dollar, protect your
              monthly budget, and fund personal goals without sharing bank logins.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onGetStarted('dashboard')}
                className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#preview"
                className="inline-flex min-h-[46px] items-center whitespace-nowrap rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Explore Live Dashboard
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span>No bank credentials required</span>
              <span aria-hidden="true">·</span>
              <span>Multi-currency (INR ₹ default)</span>
              <span aria-hidden="true">·</span>
              <span>Instant CSV export</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              <ResilientImage
                src="/src/assets/images/hero_student_finance_1797602514924.jpg"
                alt="Student organizing study notes and personal budget at a sunlit desk"
                className="h-full w-full object-cover"
                fallbackLabel="MoneyWise Student Workspace"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Summary Strip Below Hero Split */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-slate-200 pt-8 md:grid-cols-4 md:gap-8 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Live Demo Balance
            </p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
              {formatCurrency(metrics.availableBalance, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Monthly Savings Rate
            </p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-emerald-600 dark:text-emerald-400">
              {metrics.monthlySavingsRate}%
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active Savings Goals
            </p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
              {goals.length} goals
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Expense Categories
            </p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
              7 tracked
            </p>
          </div>
        </div>
      </section>

      {/* Modern Interactive Dashboard Preview */}
      <section
        id="preview"
        className="border-y border-slate-200 bg-slate-50/70 py-16 dark:border-slate-800 dark:bg-[#0D1424]"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Interactive product preview
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Clarity across every allowance, coffee, and goal
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onGetStarted('dashboard')}
              className="inline-flex min-h-[40px] items-center gap-1.5 self-start whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-100 sm:self-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <span>Open Live Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Preview Frame */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#090E1A]">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div className="flex items-center gap-3 text-sm">
                <span className="font-display font-semibold text-slate-900 dark:text-white">
                  {profile.name}&rsquo;s Ledger
                </span>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Real-time workspace snapshot
                </span>
              </div>
              <button
                type="button"
                onClick={() => onGetStarted('transactions')}
                className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
              >
                Inspect {transactions.length} transactions
              </button>
            </div>

            <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
              {/* Chart Column */}
              <div className="p-6 lg:col-span-7">
                <div className="flex items-baseline justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      6-Month Pocket Money vs. Expenses
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Live figures computed from your active ledger
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
                      Income
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-slate-900 dark:bg-slate-400" />
                      Expenses
                    </span>
                  </div>
                </div>

                <div className="mt-5 h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlySeries} barGap={4}>
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 12, fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                        width={52}
                      />
                      <Tooltip
                        formatter={(val) =>
                          formatCurrency(Number(val ?? 0), currency)
                        }
                        contentStyle={{
                          borderRadius: '10px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="income" name="Income" fill="#059669" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="expense" name="Expenses" fill="#0F172A" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Goals & Top Categories Column */}
              <div className="flex flex-col justify-between p-6 lg:col-span-5">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Active Savings Goals
                  </h3>
                  <div className="mt-4 space-y-4">
                    {goals.slice(0, 3).map((g) => {
                      const pct = Math.min(100, Math.round((g.savedAmount / g.targetAmount) * 100));
                      return (
                        <div key={g.id}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                              {g.name}
                            </span>
                            <span className="font-mono-num text-slate-500 dark:text-slate-400">
                              {pct}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
                  <h4 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Top Categories This Month
                  </h4>
                  <div className="mt-3 space-y-2">
                    {topCategories.map((cat) => (
                      <div key={cat.category} className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 dark:text-slate-300">{cat.category}</span>
                        <span className="font-mono-num font-medium text-slate-900 dark:text-slate-100">
                          {formatCurrency(cat.amount, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Bento Grid: Key Feature Highlights */}
      <section id="features" className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Built for student cashflow
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Every tool you need to master pocket money
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 md:col-span-2 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center justify-between">
              <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <button
                type="button"
                onClick={() => onGetStarted('income')}
                className="text-xs font-medium text-slate-600 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400"
              >
                Open Income Tracker →
              </button>
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
              Complete Pocket Money &amp; Expense Ledger
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Separate monthly allowances, gift money, and freelance task earnings from daily
              expenses across seven clear student categories. Filter by date, search notes
              instantly, and export clean CSV statements anytime.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
            <Target className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
              Milestone Savings Goals
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Save toward headphones, textbooks, or a commuter bike with animated progress bars,
              deposit history, and milestone celebrations.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
            <Wallet className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
              Early Budget Warnings
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Set an overall monthly cap plus per-category limits. Get clear warnings at 80% usage
              and immediate alerts before overspending snowballs.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 md:col-span-2 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center justify-between">
              <BarChart3 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <button
                type="button"
                onClick={() => onGetStarted('analytics')}
                className="text-xs font-medium text-slate-600 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400"
              >
                Explore Smart Insights →
              </button>
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
              Plain-English Spending Insights &amp; Habit Streaks
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              MoneyWise turns real transactions into actionable observations—highlighting weekly
              spikes, average daily spend, and savings streaks—alongside non-punitive challenges
              that reward consistency.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-slate-200 bg-slate-50/70 py-16 dark:border-slate-800 dark:bg-[#0D1424]"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Simple four-step habit loop
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              How MoneyWise works day to day
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: '01.',
                title: 'Log pocket money',
                desc: 'Record monthly allowances, family gifts, or small task earnings in seconds.',
              },
              {
                num: '02.',
                title: 'Track daily expenses',
                desc: 'Tag snacks, transit, books, and outings to see where your cash actually flows.',
              },
              {
                num: '03.',
                title: 'Protect your limits',
                desc: 'Configure monthly and category budgets with clear 80% caution thresholds.',
              },
              {
                num: '04.',
                title: 'Fund personal goals',
                desc: 'Move unspent surplus into dedicated goals and celebrate reaching 100%.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="border-t border-slate-200 pt-5 dark:border-slate-700"
              >
                <span className="font-mono-num text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  {step.num}
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits of Saving Money */}
      <section id="benefits" className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Why saving early matters
            </p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Small weekly discipline builds real financial independence
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Learning to manage ₹4,000 or $100 today prepares you for managing salaries, rent, and
              investments tomorrow. Skipping two impulse purchases a week funds a semester book
              bundle or study gear without asking for extra allowance.
            </p>

            <ul className="mt-6 space-y-3.5 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Eliminate end-of-month allowance shortages with daily spend visibility.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Build an emergency student buffer before unexpected expenses arrive.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Experience guilt-free purchases by saving ahead for items you truly value.</span>
              </li>
            </ul>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => onGetStarted('dashboard')}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
              >
                <span>Start Tracking Now</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="aspect-[4/3] overflow-hidden">
                <ResilientImage
                  src="/src/assets/images/goal_headphones_1797602515035.jpg"
                  alt="Wireless study headphones savings goal"
                  className="h-full w-full object-cover"
                  fallbackLabel="Study Headphones Goal"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Wireless Study Headphones
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  80% funded in demo ledger
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="aspect-[4/3] overflow-hidden">
                <ResilientImage
                  src="/src/assets/images/goal_bicycle_1797602512171.jpg"
                  alt="Campus commuter bicycle savings goal"
                  className="h-full w-full object-cover"
                  fallbackLabel="Commuter Bicycle Goal"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Campus Commuter Bicycle
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  60% funded in demo ledger
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-10 dark:border-slate-800 dark:bg-[#0D1424]">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Money<span className="text-emerald-600 dark:text-emerald-400">Wise</span>
            </span>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Private local storage — no bank credentials or external tracking.</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
            <a href="#preview" className="hover:text-slate-900 dark:hover:text-white">
              Preview
            </a>
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 dark:hover:text-white">
              How It Works
            </a>
            <button
              type="button"
              onClick={() => onGetStarted('dashboard')}
              className="text-emerald-700 hover:underline dark:text-emerald-400"
            >
              Launch App
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
