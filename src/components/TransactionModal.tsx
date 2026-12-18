import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CURRENCIES,
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  Transaction,
  TransactionType,
} from '../types/finance';
import { useFinance } from '../context/FinanceContext';
import { toISODate } from '../utils/formatters';

interface TransactionModalProps {
  open: boolean;
  initialType?: TransactionType;
  lockType?: boolean;
  editingTransaction?: Transaction | null;
  onClose: () => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  open,
  initialType = 'expense',
  lockType = false,
  editingTransaction = null,
  onClose,
}) => {
  const { state, addTransaction, updateTransaction } = useFinance();
  const currencySymbol = CURRENCIES[state.profile.currency]?.symbol || '₹';

  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>(
    initialType === 'income' ? INCOME_SOURCES[0] : EXPENSE_CATEGORIES[0]
  );
  const [date, setDate] = useState(toISODate(new Date()));
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setDescription(editingTransaction.description);
    } else {
      setType(initialType);
      setAmount('');
      setCategory(initialType === 'income' ? INCOME_SOURCES[0] : EXPENSE_CATEGORIES[0]);
      setDate(toISODate(new Date()));
      setDescription('');
    }
    setErrors({});
  }, [open, editingTransaction, initialType]);

  if (!open) return null;

  const options = type === 'income' ? INCOME_SOURCES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (nextType: TransactionType) => {
    if (lockType) return;
    setType(nextType);
    setCategory(nextType === 'income' ? INCOME_SOURCES[0] : EXPENSE_CATEGORIES[0]);
    setErrors({});
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    const num = Number(amount);
    if (!amount.trim() || Number.isNaN(num) || num <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than 0.';
    } else if (num > 10000000) {
      nextErrors.amount = 'Amount cannot exceed 10,000,000.';
    }
    if (!category.trim()) {
      nextErrors.category = 'Please choose a category or source.';
    }
    if (!date) {
      nextErrors.date = 'Select a transaction date.';
    }
    if (!description.trim() || description.trim().length < 2) {
      nextErrors.description = 'Enter a short note (at least 2 characters).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      type,
      amount: Math.round(Number(amount) * 100) / 100,
      category,
      date,
      description: description.trim(),
    };

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, payload);
    } else {
      addTransaction(payload);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="animate-modal w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <h2
            id="tx-modal-title"
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            {editingTransaction
              ? `Edit ${type === 'income' ? 'Income' : 'Expense'}`
              : type === 'income'
                ? 'Record Pocket Money or Income'
                : 'Add Expense'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {!lockType && (
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Transaction Type
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => handleTypeSwitch('expense')}
                  className={`min-h-[38px] rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    type === 'expense'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeSwitch('income')}
                  className={`min-h-[38px] rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    type === 'income'
                      ? 'bg-white text-emerald-700 shadow-xs dark:bg-slate-900 dark:text-emerald-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Income / Pocket Money
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-amount"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Amount ({currencySymbol})
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">
                  {currencySymbol}
                </span>
                <input
                  id="tx-amount"
                  type="number"
                  step="any"
                  min="0"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (errors.amount) setErrors((p) => ({ ...p, amount: '' }));
                  }}
                  placeholder="0.00"
                  className="font-mono-num w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-8 pr-3 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-emerald-500"
                />
              </div>
              {errors.amount && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.amount}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((p) => ({ ...p, date: '' }));
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-emerald-500"
              />
              {errors.date && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.date}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="tx-category"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {type === 'income' ? 'Income Source' : 'Expense Category'}
            </label>
            <select
              id="tx-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category) setErrors((p) => ({ ...p, category: '' }));
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-emerald-500"
            >
              {options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.category}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="tx-description"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Description
            </label>
            <input
              id="tx-description"
              type="text"
              maxLength={120}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((p) => ({ ...p, description: '' }));
              }}
              placeholder={
                type === 'income'
                  ? 'e.g., Monthly allowance from parents'
                  : 'e.g., Campus cafeteria lunch and notebook'
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-emerald-500"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.description}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] whitespace-nowrap rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              {editingTransaction ? 'Save Changes' : type === 'income' ? 'Save Income' : 'Save Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
