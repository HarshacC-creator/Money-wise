import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
  computeWeeklySeries,
  generateSmartInsights,
} from '../utils/analytics';
import { formatCurrency } from '../utils/formatters';

export const AnalyticsPage: React.FC = () => {
  const { state } = useFinance();
  const { transactions, goals, budgets, profile } = state;
  const currency = profile.currency;

  const [categoryScope, setCategoryScope] = useState<'month' | 'all'>('month');

  const metrics = computeDashboardMetrics(transactions, goals);
  const weeklySeries = computeWeeklySeries(transactions);
  const monthlySeries = computeMonthlySeries(transactions, 6);
  const categoryBreakdown = computeCategoryBreakdown(transactions, categoryScope);
  const insights = generateSmartInsights(transactions, goals, budgets, currency);

  const weeklyDelta =
    metrics.previousWeekExpenses > 0
      ? Math.round(
          ((metrics.weeklyExpenses - metrics.previousWeekExpenses) /
            metrics.previousWeekExpenses) *
            100
        )
      : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Smart Insights &amp; Analytics
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Every chart and observation below is calculated live from your recorded transactions.
        </p>
      </div>

      {/* Key Analytical KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Last 7 Days Spending
          </p>
          <p className="font-mono-num mt-1.5 text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(metrics.weeklyExpenses, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {weeklyDelta === null
              ? 'No prior week baseline yet'
              : weeklyDelta > 0
                ? `+${weeklyDelta}% vs. prior 7 days`
                : `${weeklyDelta}% vs. prior 7 days`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Average Daily Expense
          </p>
          <p className="font-mono-num mt-1.5 text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(metrics.avgDailyExpenseThisMonth, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Current month daily pace
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Highest Spending Category
          </p>
          <p className="mt-1.5 truncate font-display text-lg font-bold text-slate-900 dark:text-white">
            {metrics.highestCategoryThisMonth
              ? metrics.highestCategoryThisMonth.category
              : 'No expenses'}
          </p>
          <p className="font-mono-num mt-1 text-xs text-slate-500 dark:text-slate-400">
            {metrics.highestCategoryThisMonth
              ? `${formatCurrency(metrics.highestCategoryThisMonth.amount, currency)} this month`
              : 'Add expenses to calculate'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Monthly Net Savings
          </p>
          <p
            className={`font-mono-num mt-1.5 text-2xl font-bold ${
              metrics.monthlySavings >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatCurrency(metrics.monthlySavings, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {metrics.monthlySavingsRate}% of monthly income retained
          </p>
        </div>
      </section>

      {/* Plain-English Smart Insights */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Spending Habit Summary
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {insights.map((ins) => {
            const Icon =
              ins.tone === 'positive'
                ? CheckCircle2
                : ins.tone === 'warning'
                  ? AlertTriangle
                  : Info;
            const iconColor =
              ins.tone === 'positive'
                ? 'text-emerald-600 dark:text-emerald-400'
                : ins.tone === 'warning'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-sky-600 dark:text-sky-400';

            return (
              <div
                key={ins.id}
                className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {ins.headline}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {ins.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Spending & Savings Trends */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Weekly Spending Analysis
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Daily expenses over the past 7 days
          </p>

          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklySeries}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.45} />
                <XAxis
                  dataKey="dayLabel"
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
                  formatter={(val) => formatCurrency(Number(val ?? 0), currency)}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="expense" name="Spent" fill="#0F172A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            6-Month Savings Trend
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Net pocket money retained each month
          </p>

          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.45} />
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
                  formatter={(val) => formatCurrency(Number(val ?? 0), currency)}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="savings"
                  name="Net Saved"
                  stroke="#059669"
                  fill="#059669"
                  fillOpacity={0.14}
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Monthly Income vs Expense & Category Breakdown */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Monthly Income vs. Expense Comparison
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            6-month cashflow breakdown
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.45} />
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
                  formatter={(val) => formatCurrency(Number(val ?? 0), currency)}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="income" name="Income" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expenses" fill="#0F172A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Category Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Share of total spending</p>
            </div>
            <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setCategoryScope('month')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  categoryScope === 'month'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                This Month
              </button>
              <button
                type="button"
                onClick={() => setCategoryScope('all')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  categoryScope === 'all'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                All Time
              </button>
            </div>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              No expense records in this period.
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={70}
                      paddingAngle={2}
                    >
                      {categoryBreakdown.map((entry) => (
                        <Cell key={entry.category} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => formatCurrency(Number(val ?? 0), currency)}
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2">
                {categoryBreakdown.map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <span
                        className="h-2.5 w-2.5 rounded-xs"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.category}
                    </span>
                    <span className="font-mono-num font-medium text-slate-900 dark:text-slate-100">
                      {formatCurrency(item.amount, currency)} ({item.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
