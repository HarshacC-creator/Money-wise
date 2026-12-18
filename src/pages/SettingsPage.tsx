import React, { useState } from 'react';
import { Download, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { CURRENCIES, CurrencyCode } from '../types/finance';
import { exportTransactionsToCSV } from '../utils/formatters';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ResilientImage } from '../components/ResilientImage';

export const SettingsPage: React.FC = () => {
  const { state, updateProfile, resetToDemoData, clearAllData, notify } = useFinance();
  const { profile, transactions } = state;

  const [name, setName] = useState(profile.name);
  const [roleLabel, setRoleLabel] = useState(profile.roleLabel);
  const [currency, setCurrency] = useState<CurrencyCode>(profile.currency);
  const [savingsTargetPct, setSavingsTargetPct] = useState(
    String(profile.monthlySavingsGoalPercent)
  );
  const [errorMsg, setErrorMsg] = useState('');

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const pctNum = Number(savingsTargetPct);
    if (!name.trim() || name.trim().length < 2) {
      setErrorMsg('Please enter your display name (at least 2 characters).');
      return;
    }
    if (Number.isNaN(pctNum) || pctNum < 1 || pctNum > 95) {
      setErrorMsg('Monthly savings goal percentage must be between 1% and 95%.');
      return;
    }
    setErrorMsg('');
    updateProfile({
      name: name.trim(),
      roleLabel: roleLabel.trim() || 'Student',
      currency,
      monthlySavingsGoalPercent: Math.round(pctNum),
    });
  };

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      notify({
        type: 'info',
        title: 'No transactions to export',
        description: 'Add at least one income or expense record first.',
      });
      return;
    }
    exportTransactionsToCSV(transactions, profile.currency);
    notify({
      type: 'success',
      title: 'CSV exported',
      description: `Exported ${transactions.length} records in ${profile.currency}.`,
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Profile &amp; Preferences
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Customize your profile, currency, appearance, and local data exports.
        </p>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
          <ResilientImage
            src={profile.avatarUrl}
            alt={profile.name}
            className="h-14 w-14 shrink-0 rounded-xl object-cover"
          />
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {profile.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{profile.roleLabel}</p>
          </div>
        </div>

        {errorMsg && (
          <p className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:bg-red-950/50 dark:text-red-300">
            {errorMsg}
          </p>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="profile-role"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Grade / Major / Role
            </label>
            <input
              id="profile-role"
              type="text"
              value={roleLabel}
              onChange={(e) => setRoleLabel(e.target.value)}
              placeholder="e.g., Computer Science Student"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="profile-currency"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Display Currency
            </label>
            <select
              id="profile-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="profile-savings-pct"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Monthly Savings Target (%)
            </label>
            <input
              id="profile-savings-pct"
              type="number"
              min="1"
              max="95"
              value={savingsTargetPct}
              onChange={(e) => setSavingsTargetPct(e.target.value)}
              className="font-mono-num w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="submit"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            <Save className="h-4 w-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>

      {/* Appearance */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Appearance Theme
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Choose between crisp light mode and deep navy dark mode.
        </p>

        <div className="mt-4 inline-grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => updateProfile({ theme: 'light' })}
            className={`min-h-[38px] rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              profile.theme === 'light'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Light Mode
          </button>
          <button
            type="button"
            onClick={() => updateProfile({ theme: 'dark' })}
            className={`min-h-[38px] rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              profile.theme === 'dark'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Dark Mode
          </button>
        </div>
      </section>

      {/* Data Export & Reset */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Data Export &amp; Storage
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          All MoneyWise records are saved locally in your browser. Export a CSV spreadsheet anytime
          or restore the demo dataset for testing.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-4 w-4" />
            <span>Export Transactions CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restore Demo Data</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/70"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear All Data</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Restore demo dataset?"
        description="This replaces your current transactions, budgets, and goals with the sample student dataset."
        confirmLabel="Restore Demo Data"
        destructive={false}
        onConfirm={() => {
          resetToDemoData();
          setConfirmResetOpen(false);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear all financial records?"
        description="This will erase all transactions, savings goals, and category limits stored in this browser. This action cannot be undone."
        confirmLabel="Clear Everything"
        destructive={true}
        onConfirm={() => {
          clearAllData();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
