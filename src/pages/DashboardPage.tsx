import React from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Plus,
  Target,
  Wallet,
} from 'lucide-react';
import {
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
import { AppRoute, TransactionType } from '../types/finance';
import {
  computeCategoryBreakdown,
  computeDashboardMetrics,
  computeMonthlySeries,
} from '../utils/analytics';
import { formatCurrency, formatShortDate } from '../utils/formatters';

interface DashboardPageProps {
  onNavigate: (route: AppRoute) => void;
  onAddTransaction: (type: TransactionType) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onAddTransaction,
}) => {
  const { state } = useFinance();
  const { transactions, goals, budgets, profile } = state;
  const currency = profile.currency;

  const metrics = computeDashboardMetrics(transactions, goals);
  const monthlySeries = computeMonthlySeries(transactions, 6);
  const categoryBreakdown = computeCategoryBreakdown(transactions, 'month');
  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  const budgetLimit = budgets.monthlyOverallLimit;
  const budgetUsedPct =
    budgetLimit > 0 ? Math.round((metrics.monthlyExpenses / budgetLimit) * 100) : 0;
  const budgetRemaining = budgetLimit - metrics.monthlyExpenses;

  const firstName = profile.name.trim().split(' ')[0] || 'there';

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Overview */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            {getGreeting()}, {firstName}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {transactions.length > 0 ? (
              <>
                This month you received{' '}
                <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                  {formatCurrency(metrics.monthlyIncome, currency)}
                </span>{' '}
                and spent{' '}
                <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                  {formatCurrency(metrics.monthlyExpenses, currency)}
                </span>
                {metrics.monthlyIncome > 0 && (
                  <>
                    {' '}
                    — saving{' '}
                    <span className="font-mono-num font-semibold text-emerald-600 dark:text-emerald-400">
                      {metrics.monthlySavingsRate}%
                    </span>{' '}
                    against your {profile.monthlySavingsGoalPercent}% target.
                  </>
                )}
              </>
            ) : (
              'Welcome to MoneyWise. Record your first pocket money entry or expense to activate live insights.'
            )}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onAddTransaction('income')}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Plus className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>Add Income</span>
          </button>
          <button
            type="button"
            onClick={() => onAddTransaction('expense')}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add Expense</span>
          </button>
        </div>
      </section>

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Available Balance
          </p>
          <p
            className={`font-mono-num mt-2 text-2xl font-bold tracking-tight ${
              metrics.availableBalance >= 0
                ? 'text-slate-900 dark:text-white'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatCurrency(metrics.availableBalance, currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Income minus total spending
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Pocket Money Received
            </p>
            <ArrowUpRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formatCurrency(metrics.totalIncome, currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono-num font-medium text-emerald-600 dark:text-emerald-400">
              {formatCurrency(metrics.monthlyIncome, currency)}
            </span>{' '}
            this month
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Money Spent
            </p>
            <ArrowDownRight className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formatCurrency(metrics.totalExpenses, currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono-num font-medium text-slate-700 dark:text-slate-300">
              {formatCurrency(metrics.monthlyExpenses, currency)}
            </span>{' '}
            this month
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Savings
          </p>
          <p className="font-mono-num mt-2 text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {formatCurrency(metrics.totalSavings, currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono-num">{formatCurrency(metrics.totalGoalSaved, currency)}</span>{' '}
            allocated in goals
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Monthly Savings Rate
          </p>
          <p
            className={`font-mono-num mt-2 text-2xl font-bold tracking-tight ${
              metrics.monthlySavingsRate >= profile.monthlySavingsGoalPercent
                ? 'text-emerald-600 dark:text-emerald-400'
                : metrics.monthlySavingsRate >= 0
                  ? 'text-slate-900 dark:text-white'
                  : 'text-red-600 dark:text-red-400'
            }`}
          >
            {metrics.monthlySavingsRate}%
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Target: {profile.monthlySavingsGoalPercent}% of monthly income
          </p>
        </div>
      </section>

      {/* Main Charts Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Income vs Expense Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Monthly Income vs. Expenses
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Last 6 months cashflow comparison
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

          {transactions.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No monthly data yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Add pocket money or an expense to populate this chart.
              </p>
            </div>
          ) : (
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
                    width={56}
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
          )}
        </div>

        {/* Spending Category Breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Spending Category Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current month expense distribution
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('expenses')}
              className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              Details
            </button>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No expenses recorded this month
              </p>
              <button
                type="button"
                onClick={() => onAddTransaction('expense')}
                className="mt-3 text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
              >
                + Record an expense
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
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

              <div className="space-y-2.5">
                {categoryBreakdown.map((item) => (
                  <div key={item.category} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-xs"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate text-slate-700 dark:text-slate-300">
                        {item.category}
                      </span>
                    </div>
                    <div className="font-mono-num shrink-0 text-right">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {formatCurrency(item.amount, currency)}
                      </span>
                      <span className="ml-1.5 text-slate-400">{item.percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Grid: Savings Goals, Monthly Spending Summary, Recent Transactions */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Savings Goal Progress */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Savings Goal Progress
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Track milestones toward your personal targets
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              <span>Manage</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {goals.length === 0 ? (
            <div className="py-10 text-center">
              <Target className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                No savings goals yet
              </p>
              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="mt-2 text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
              >
                Create your first goal
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {goals.slice(0, 4).map((goal) => {
                const pct =
                  goal.targetAmount > 0
                    ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
                    : 0;
                const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
                return (
                  <div key={goal.id}>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                        {goal.name}
                      </span>
                      <span className="font-mono-num shrink-0 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono-num">
                        {formatCurrency(goal.savedAmount, currency)} of{' '}
                        {formatCurrency(goal.targetAmount, currency)}
                      </span>
                      <span className="font-mono-num">
                        {remaining === 0
                          ? 'Completed'
                          : `${formatCurrency(remaining, currency)} left`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Monthly Spending Summary Block */}
          <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                <Wallet className="h-4 w-4 text-slate-500" />
                <span>Monthly Spending Summary</span>
              </h4>
              <button
                type="button"
                onClick={() => onNavigate('budgets')}
                className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
              >
                Budgets
              </button>
            </div>

            <div className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Monthly budget cap</span>
                <span className="font-mono-num font-medium text-slate-900 dark:text-slate-100">
                  {budgetLimit > 0 ? formatCurrency(budgetLimit, currency) : 'Not set'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Average daily expense</span>
                <span className="font-mono-num font-medium text-slate-900 dark:text-slate-100">
                  {formatCurrency(metrics.avgDailyExpenseThisMonth, currency)} / day
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Highest category</span>
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  {metrics.highestCategoryThisMonth
                    ? `${metrics.highestCategoryThisMonth.category} (${formatCurrency(
                        metrics.highestCategoryThisMonth.amount,
                        currency
                      )})`
                    : '—'}
                </span>
              </div>

              {budgetLimit > 0 && (
                <div className="pt-1">
                  <div className="flex items-center justify-between font-medium">
                    <span className="flex items-center gap-1.5">
                      {budgetUsedPct >= 100 ? (
                        <>
                          <AlertTriangle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                          <span className="text-red-600 dark:text-red-400">
                            Budget exceeded by {formatCurrency(Math.abs(budgetRemaining), currency)}
                          </span>
                        </>
                      ) : budgetUsedPct >= 80 ? (
                        <>
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                          <span className="text-amber-600 dark:text-amber-400">
                            Approaching limit ({budgetUsedPct}% used)
                          </span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-700 dark:text-emerald-400">
                            {formatCurrency(budgetRemaining, currency)} remaining ({budgetUsedPct}%
                            used)
                          </span>
                        </>
                      )}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Recent Transactions
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest pocket money inflows and daily expenses
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Your transaction feed is empty
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Click &ldquo;Add Income&rdquo; or &ldquo;Add Expense&rdquo; above to log your first
                record.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {tx.description}
                    </p>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{tx.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(tx.date)}</span>
                    </p>
                  </div>
                  <div className="font-mono-num shrink-0 text-right text-sm font-semibold">
                    <span
                      className={
                        tx.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount, currency)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
