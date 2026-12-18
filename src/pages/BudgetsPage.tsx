import React, { useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Save } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import {
  CURRENCIES,
  EXPENSE_CATEGORIES,
  ExpenseCategory,
} from '../types/finance';
import { formatCurrency, getCurrentMonthKey, getMonthKey } from '../utils/formatters';

export const BudgetsPage: React.FC = () => {
  const { state, updateBudgets } = useFinance();
  const { budgets, transactions, profile } = state;
  const currency = profile.currency;
  const currencySymbol = CURRENCIES[currency]?.symbol || '₹';

  const [overallInput, setOverallInput] = useState(String(budgets.monthlyOverallLimit));
  const [categoryInputs, setCategoryInputs] = useState<Record<ExpenseCategory, string>>(() => {
    const init = {} as Record<ExpenseCategory, string>;
    for (const cat of EXPENSE_CATEGORIES) {
      init[cat] = String(budgets.categoryLimits[cat] || 0);
    }
    return init;
  });
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setOverallInput(String(budgets.monthlyOverallLimit));
    const next = {} as Record<ExpenseCategory, string>;
    for (const cat of EXPENSE_CATEGORIES) {
      next[cat] = String(budgets.categoryLimits[cat] || 0);
    }
    setCategoryInputs(next);
  }, [budgets]);

  const currentMonth = getCurrentMonthKey();
  const monthlySpendByCategory: Record<ExpenseCategory, number> = {
    'Food and snacks': 0,
    Education: 0,
    Transportation: 0,
    Shopping: 0,
    Entertainment: 0,
    'Personal care': 0,
    'Other expenses': 0,
  };
  let monthlyTotalSpent = 0;

  for (const tx of transactions) {
    if (tx.type === 'expense' && getMonthKey(tx.date) === currentMonth) {
      monthlyTotalSpent += tx.amount;
      if (EXPENSE_CATEGORIES.includes(tx.category as ExpenseCategory)) {
        monthlySpendByCategory[tx.category as ExpenseCategory] += tx.amount;
      }
    }
  }

  const parsedOverall = Math.max(0, Number(overallInput) || 0);
  const overallPct =
    parsedOverall > 0 ? Math.round((monthlyTotalSpent / parsedOverall) * 100) : 0;
  const overallRemaining = parsedOverall - monthlyTotalSpent;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const overallVal = Number(overallInput);
    if (Number.isNaN(overallVal) || overallVal < 0) {
      setErrorMsg('Monthly overall budget must be 0 or a positive number.');
      return;
    }

    const nextCats = {} as Record<ExpenseCategory, number>;
    for (const cat of EXPENSE_CATEGORIES) {
      const val = Number(categoryInputs[cat] || 0);
      if (Number.isNaN(val) || val < 0) {
        setErrorMsg(`Budget for "${cat}" cannot be negative.`);
        return;
      }
      nextCats[cat] = Math.round(val);
    }

    setErrorMsg('');
    updateBudgets({
      monthlyOverallLimit: Math.round(overallVal),
      categoryLimits: nextCats,
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Monthly &amp; Category Budgets
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Configure spending caps and catch overspending before the month ends.
          </p>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[40px] items-center gap-1.5 self-start whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 sm:self-auto"
        >
          <Save className="h-4 w-4" />
          <span>Save Budget Limits</span>
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Overall Monthly Budget Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Overall Monthly Spending Cap
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Combined limit across all seven expense categories for the current calendar month.
            </p>

            <div className="mt-4">
              <label
                htmlFor="overall-budget-input"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Monthly Limit ({currencySymbol})
              </label>
              <input
                id="overall-budget-input"
                type="number"
                min="0"
                value={overallInput}
                onChange={(e) => setOverallInput(e.target.value)}
                className="font-mono-num w-full max-w-xs rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(monthlyTotalSpent, currency)}
                </span>
                <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                  spent of{' '}
                  {parsedOverall > 0 ? formatCurrency(parsedOverall, currency) : 'no limit set'}
                </span>
              </div>
              {parsedOverall > 0 && (
                <span className="font-mono-num text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {overallPct}% used
                </span>
              )}
            </div>

            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  overallPct >= 100
                    ? 'bg-red-600'
                    : overallPct >= 80
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                }`}
                style={{ width: `${Math.min(100, overallPct)}%` }}
              />
            </div>

            {parsedOverall > 0 && (
              <div className="mt-3 flex items-center gap-2 text-xs font-medium">
                {overallPct >= 100 ? (
                  <>
                    <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    <span className="text-red-600 dark:text-red-400">
                      Budget exceeded by {formatCurrency(Math.abs(overallRemaining), currency)}
                    </span>
                  </>
                ) : overallPct >= 80 ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <span className="text-amber-600 dark:text-amber-400">
                      Warning: Approaching monthly cap ({formatCurrency(overallRemaining, currency)}{' '}
                      left)
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-400">
                      On track — {formatCurrency(overallRemaining, currency)} remaining this month
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Category-Wise Budgets */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Category-Wise Spending Limits
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Set 0 to leave a category unmonitored. Warnings trigger at 80% usage.
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {EXPENSE_CATEGORIES.map((category) => {
            const spent = monthlySpendByCategory[category];
            const limit = Math.max(0, Number(categoryInputs[category]) || 0);
            const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
            const remaining = limit - spent;

            return (
              <div
                key={category}
                className="grid grid-cols-1 gap-4 px-6 py-5 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-3">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {category}
                  </p>
                  <p className="font-mono-num mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Spent this month: {formatCurrency(spent, currency)}
                  </p>
                </div>

                <div className="lg:col-span-3">
                  <label className="sr-only" htmlFor={`cat-limit-${category}`}>
                    {category} limit
                  </label>
                  <div className="relative max-w-[180px]">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
                      {currencySymbol}
                    </span>
                    <input
                      id={`cat-limit-${category}`}
                      type="number"
                      min="0"
                      value={categoryInputs[category]}
                      onChange={(e) =>
                        setCategoryInputs((prev) => ({ ...prev, [category]: e.target.value }))
                      }
                      className="font-mono-num w-full rounded-lg border border-slate-200 bg-white py-2 pl-7 pr-3 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6">
                  {limit === 0 ? (
                    <p className="text-xs text-slate-400">No spending cap configured</p>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-medium">
                          {pct >= 100 ? (
                            <>
                              <AlertCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                              <span className="text-red-600 dark:text-red-400">
                                Exceeded by {formatCurrency(Math.abs(remaining), currency)}
                              </span>
                            </>
                          ) : pct >= 80 ? (
                            <>
                              <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                              <span className="text-amber-600 dark:text-amber-400">
                                Approaching limit ({formatCurrency(remaining, currency)} left)
                              </span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-slate-600 dark:text-slate-300">
                                {formatCurrency(remaining, currency)} remaining
                              </span>
                            </>
                          )}
                        </span>
                        <span className="font-mono-num font-semibold text-slate-700 dark:text-slate-200">
                          {pct}%
                        </span>
                      </div>

                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            pct >= 100
                              ? 'bg-red-600'
                              : pct >= 80
                                ? 'bg-amber-500'
                                : 'bg-emerald-600'
                          }`}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </form>
  );
};
