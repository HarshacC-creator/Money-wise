import React, { useMemo, useState } from 'react';
import {
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  Transaction,
  TransactionType,
} from '../types/finance';
import {
  exportTransactionsToCSV,
  formatCurrency,
  formatReadableDate,
} from '../utils/formatters';
import { CATEGORY_COLORS } from '../utils/analytics';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TransactionModal } from '../components/TransactionModal';

interface TransactionsViewProps {
  mode: 'all' | 'income' | 'expense';
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({ mode }) => {
  const { state, deleteTransaction, notify } = useFinance();
  const { transactions, profile } = state;
  const currency = profile.currency;

  const [typeTab, setTypeTab] = useState<'all' | TransactionType>(
    mode === 'income' ? 'income' : mode === 'expense' ? 'expense' : 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);

  const effectiveTypeFilter: 'all' | TransactionType =
    mode === 'income' ? 'income' : mode === 'expense' ? 'expense' : typeTab;

  const availableCategories = useMemo(() => {
    if (effectiveTypeFilter === 'income') return [...INCOME_SOURCES];
    if (effectiveTypeFilter === 'expense') return [...EXPENSE_CATEGORIES];
    return [...INCOME_SOURCES, ...EXPENSE_CATEGORIES];
  }, [effectiveTypeFilter]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...transactions]
      .filter((tx) => {
        if (effectiveTypeFilter !== 'all' && tx.type !== effectiveTypeFilter) return false;
        if (selectedCategory !== 'all' && tx.category !== selectedCategory) return false;
        if (dateFrom && tx.date < dateFrom) return false;
        if (dateTo && tx.date > dateTo) return false;
        if (q) {
          const matchDesc = tx.description.toLowerCase().includes(q);
          const matchCat = tx.category.toLowerCase().includes(q);
          if (!matchDesc && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [transactions, effectiveTypeFilter, selectedCategory, dateFrom, dateTo, searchQuery]);

  const summaryStats = useMemo(() => {
    let incomeTotal = 0;
    let expenseTotal = 0;
    const catTotals: Record<string, number> = {};

    for (const tx of filtered) {
      if (tx.type === 'income') incomeTotal += tx.amount;
      else {
        expenseTotal += tx.amount;
        catTotals[tx.category] = (catTotals[tx.category] || 0) + tx.amount;
      }
    }

    const categoryRows = Object.entries(catTotals)
      .map(([category, amount]) => ({
        category,
        amount,
        pct: expenseTotal > 0 ? Math.round((amount / expenseTotal) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    return { incomeTotal, expenseTotal, categoryRows };
  }, [filtered]);

  const hasFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    dateFrom !== '' ||
    dateTo !== '' ||
    (mode === 'all' && typeTab !== 'all');

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setDateFrom('');
    setDateTo('');
    if (mode === 'all') setTypeTab('all');
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      notify({
        type: 'info',
        title: 'Nothing to export',
        description: 'No matching transactions found for your current filters.',
      });
      return;
    }
    exportTransactionsToCSV(filtered, currency);
    notify({
      type: 'success',
      title: 'CSV exported',
      description: `Downloaded ${filtered.length} transaction records.`,
    });
  };

  const pageTitle =
    mode === 'income'
      ? 'Pocket Money & Income'
      : mode === 'expense'
        ? 'Expense Tracker'
        : 'All Transactions';

  const pageSubtitle =
    mode === 'income'
      ? 'Track allowances from parents, gift money, and earnings from small tasks.'
      : mode === 'expense'
        ? 'Categorize daily student expenses, filter history, and inspect category totals.'
        : 'Complete searchable history of every income and expense entry.';

  const addLabel =
    mode === 'income' ? 'Add Income' : mode === 'expense' ? 'Add Expense' : 'Add Transaction';

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {pageTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{pageSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingTx(null);
              setModalOpen(true);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>{addLabel}</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Matching Entries
          </p>
          <p className="font-mono-num mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {filtered.length}
          </p>
        </div>

        {mode !== 'expense' && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Filtered Income
            </p>
            <p className="font-mono-num mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {formatCurrency(summaryStats.incomeTotal, currency)}
            </p>
          </div>
        )}

        {mode !== 'income' && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Filtered Expenses
            </p>
            <p className="font-mono-num mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(summaryStats.expenseTotal, currency)}
            </p>
          </div>
        )}

        {mode !== 'all' && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Average Entry Size
            </p>
            <p className="font-mono-num mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {filtered.length > 0
                ? formatCurrency(
                    (mode === 'income' ? summaryStats.incomeTotal : summaryStats.expenseTotal) /
                      filtered.length,
                    currency
                  )
                : formatCurrency(0, currency)}
            </p>
          </div>
        )}
      </div>

      {/* Category-Wise Spending Breakdown (shown on Expenses view) */}
      {mode === 'expense' && summaryStats.categoryRows.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Category-Wise Spending (Current Filter)
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {summaryStats.categoryRows.map((row) => {
              const barColor =
                CATEGORY_COLORS[row.category as keyof typeof CATEGORY_COLORS] || '#64748B';
              return (
                <div key={row.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                      {row.category}
                    </span>
                    <span className="font-mono-num text-slate-900 dark:text-slate-100">
                      {formatCurrency(row.amount, currency)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${row.pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {mode === 'all' && (
            <div className="md:col-span-3">
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(['all', 'income', 'expense'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setTypeTab(tab);
                      setSelectedCategory('all');
                    }}
                    className={`min-h-[34px] rounded-md px-2 text-xs font-medium capitalize transition-colors ${
                      typeTab === tab
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className={mode === 'all' ? 'md:col-span-3' : 'md:col-span-4'}>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search description or category..."
                aria-label="Search transactions"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className={mode === 'all' ? 'md:col-span-2' : 'md:col-span-3'}>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="all">
                {effectiveTypeFilter === 'income' ? 'All sources' : 'All categories'}
              </option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="Filter from date"
              title="From date"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2 md:col-span-2">
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="Filter to date"
              title="To date"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                title="Clear filters"
                aria-label="Clear filters"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-base font-semibold text-slate-900 dark:text-white">
              {hasFilters ? 'No transactions match your filters' : 'No records yet'}
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
              {hasFilters
                ? 'Try clearing your search term, date range, or category filter.'
                : mode === 'income'
                  ? 'Log pocket money, parent allowances, gifts, or part-time task income to get started.'
                  : 'Log your first expense to monitor where your pocket money goes.'}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Reset Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTx(null);
                    setModalOpen(true);
                  }}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  {addLabel}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Description</th>
                  <th className="px-5 py-3.5">
                    {effectiveTypeFilter === 'income' ? 'Source' : 'Category'}
                  </th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((tx) => (
                  <tr
                    key={tx.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatReadableDate(tx.date)}
                    </td>
                    <td className="max-w-xs truncate px-5 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                      {tx.description}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {tx.category}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs font-medium">
                      <span
                        className={
                          tx.type === 'income'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-600 dark:text-slate-400'
                        }
                      >
                        {tx.type === 'income' ? 'Income' : 'Expense'}
                      </span>
                    </td>
                    <td className="font-mono-num whitespace-nowrap px-5 py-3.5 text-right font-semibold">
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
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTx(tx);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                          aria-label={`Edit ${tx.description}`}
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(tx)}
                          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                          aria-label={`Delete ${tx.description}`}
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TransactionModal
        open={modalOpen}
        initialType={mode === 'income' ? 'income' : 'expense'}
        lockType={mode !== 'all' && !editingTx}
        editingTransaction={editingTx}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this transaction?"
        description={
          deleteTarget
            ? `This will permanently remove "${deleteTarget.description}" (${formatCurrency(
                deleteTarget.amount,
                currency
              )}) and recalculate your dashboard totals.`
            : ''
        }
        onConfirm={() => {
          if (deleteTarget) deleteTransaction(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
