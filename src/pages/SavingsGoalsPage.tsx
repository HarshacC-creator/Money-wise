import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Award,
  Pencil,
  Plus,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { CURRENCIES, SavingsGoal } from '../types/finance';
import { daysFromNowISO, formatCurrency, formatReadableDate } from '../utils/formatters';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ResilientImage } from '../components/ResilientImage';

const GOAL_IMAGE_PRESETS = [
  { label: 'No photo (clean card)', url: '' },
  {
    label: 'Wireless Headphones',
    url: '/src/assets/images/goal_headphones_1797602515035.jpg',
  },
  {
    label: 'Commuter Bicycle',
    url: '/src/assets/images/goal_bicycle_1797602512171.jpg',
  },
];

export const SavingsGoalsPage: React.FC = () => {
  const { state, addGoal, updateGoal, deleteGoal, contributeToGoal } = useFinance();
  const { goals, profile } = state;
  const currency = profile.currency;
  const currencySymbol = CURRENCIES[currency]?.symbol || '₹';

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [initialSaved, setInitialSaved] = useState('0');
  const [targetDate, setTargetDate] = useState(daysFromNowISO(45));
  const [imageUrl, setImageUrl] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [contributeTarget, setContributeTarget] = useState<SavingsGoal | null>(null);
  const [contribAmount, setContribAmount] = useState('');
  const [contribNote, setContribNote] = useState('');
  const [contribError, setContribError] = useState('');

  const [celebrationMsg, setCelebrationMsg] = useState<{
    title: string;
    detail: string;
  } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<SavingsGoal | null>(null);

  const totalSaved = goals.reduce((sum, g) => sum + g.savedAmount, 0);
  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const completedCount = goals.filter(
    (g) => g.targetAmount > 0 && g.savedAmount >= g.targetAmount
  ).length;

  const openCreateModal = (preset?: { name: string; target: number; image?: string }) => {
    setEditingGoal(null);
    setGoalName(preset?.name || '');
    setTargetAmount(preset ? String(preset.target) : '');
    setInitialSaved('0');
    setTargetDate(daysFromNowISO(45));
    setImageUrl(preset?.image || '');
    setFormErrors({});
    setGoalModalOpen(true);
  };

  const openEditModal = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setGoalName(goal.name);
    setTargetAmount(String(goal.targetAmount));
    setInitialSaved(String(goal.savedAmount));
    setTargetDate(goal.targetDate);
    setImageUrl(goal.imageUrl || '');
    setFormErrors({});
    setGoalModalOpen(true);
  };

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const targetNum = Number(targetAmount);
    const savedNum = Number(initialSaved || 0);

    if (!goalName.trim() || goalName.trim().length < 2) {
      errs.name = 'Enter a goal name (at least 2 characters).';
    }
    if (!targetAmount.trim() || Number.isNaN(targetNum) || targetNum <= 0) {
      errs.targetAmount = 'Enter a target amount greater than 0.';
    }
    if (!editingGoal && (Number.isNaN(savedNum) || savedNum < 0)) {
      errs.initialSaved = 'Initial savings cannot be negative.';
    }
    if (!targetDate) {
      errs.targetDate = 'Choose a target completion date.';
    }

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (editingGoal) {
      updateGoal(editingGoal.id, {
        name: goalName.trim(),
        targetAmount: Math.round(targetNum),
        targetDate,
        imageUrl: imageUrl || undefined,
      });
    } else {
      addGoal({
        name: goalName.trim(),
        targetAmount: Math.round(targetNum),
        savedAmount: Math.round(savedNum),
        targetDate,
        imageUrl: imageUrl || undefined,
      });
    }
    setGoalModalOpen(false);
  };

  const handleContributeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contributeTarget) return;
    const amt = Number(contribAmount);
    if (!contribAmount.trim() || Number.isNaN(amt) || amt <= 0) {
      setContribError('Enter a contribution amount greater than 0.');
      return;
    }

    const res = contributeToGoal(contributeTarget.id, Math.round(amt), contribNote);
    if (res.completedNow) {
      setCelebrationMsg({
        title: `Goal Completed: ${contributeTarget.name}`,
        detail: `You hit 100% of your ${formatCurrency(
          contributeTarget.targetAmount,
          currency
        )} target. Every small deposit added up.`,
      });
    } else if (res.reachedMilestone) {
      setCelebrationMsg({
        title: `${res.reachedMilestone} Milestone Unlocked`,
        detail: `Great consistency on "${contributeTarget.name}". Keep building your savings momentum.`,
      });
    }
    setContributeTarget(null);
    setContribAmount('');
    setContribNote('');
    setContribError('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Personal Savings Goals
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Save purposefully for electronics, books, transit gear, or special occasions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal()}
          className="inline-flex min-h-[40px] items-center gap-1.5 self-start whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>New Savings Goal</span>
        </button>
      </div>

      {/* Milestone Celebration Banner */}
      {celebrationMsg && (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/40">
          <div className="flex items-start gap-3">
            <Award className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                {celebrationMsg.title}
              </p>
              <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">
                {celebrationMsg.detail}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCelebrationMsg(null)}
            className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
            aria-label="Dismiss celebration banner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Overview Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Saved Across Goals
          </p>
          <p className="font-mono-num mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalSaved, currency)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Combined Goal Targets
          </p>
          <p className="font-mono-num mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(totalTarget, currency)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Goals Completed
          </p>
          <p className="font-mono-num mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {completedCount} of {goals.length}
          </p>
        </div>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
          <Target className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-400" />
          <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            Create your first personal savings goal
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Start with a clear target—like new headphones, a bicycle, or a book bundle—and track
            every deposit toward it.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                openCreateModal({
                  name: 'Buy New Headphones',
                  target: 5000,
                  image: '/src/assets/images/goal_headphones_1797602515035.jpg',
                })
              }
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              + New Headphones
            </button>
            <button
              type="button"
              onClick={() =>
                openCreateModal({
                  name: 'Save for a Bicycle',
                  target: 12000,
                  image: '/src/assets/images/goal_bicycle_1797602512171.jpg',
                })
              }
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              + Save for a Bicycle
            </button>
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700"
            >
              Create Custom Goal
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {goals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
                : 0;
            const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
            const isComplete = goal.targetAmount > 0 && goal.savedAmount >= goal.targetAmount;

            return (
              <div
                key={goal.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                {goal.imageUrl && (
                  <div className="h-44 w-full overflow-hidden border-b border-slate-100 dark:border-slate-800">
                    <ResilientImage
                      src={goal.imageUrl}
                      alt={goal.name}
                      className="h-full w-full object-cover"
                      fallbackLabel={goal.name}
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-base font-semibold text-slate-900 dark:text-white">
                          {goal.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>Target {formatReadableDate(goal.targetDate)}</span>
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(goal)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white"
                          aria-label={`Edit ${goal.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(goal)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                          aria-label={`Delete ${goal.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-5">
                      <div className="flex items-baseline justify-between text-sm">
                        <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                          {formatCurrency(goal.savedAmount, currency)}
                          <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">
                            saved of {formatCurrency(goal.targetAmount, currency)}
                          </span>
                        </span>
                        <span className="font-mono-num font-semibold text-emerald-600 dark:text-emerald-400">
                          {pct}%
                        </span>
                      </div>

                      <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isComplete ? 'bg-emerald-500' : 'bg-emerald-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs">
                        {isComplete ? (
                          <span className="flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Target reached</span>
                          </span>
                        ) : (
                          <span className="font-mono-num text-slate-500 dark:text-slate-400">
                            {formatCurrency(remaining, currency)} remaining
                          </span>
                        )}
                        <span className="text-slate-400">
                          {goal.contributions.length} deposit
                          {goal.contributions.length === 1 ? '' : 's'}
                        </span>
                      </div>
                    </div>

                    {goal.contributions.length > 0 && (
                      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Recent Deposits
                        </p>
                        <div className="mt-2 space-y-1.5">
                          {goal.contributions.slice(0, 2).map((c) => (
                            <div
                              key={c.id}
                              className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300"
                            >
                              <span className="truncate pr-3">{c.note}</span>
                              <span className="font-mono-num shrink-0 font-medium text-emerald-600 dark:text-emerald-400">
                                +{formatCurrency(c.amount, currency)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setContributeTarget(goal);
                        setContribAmount('');
                        setContribNote('');
                        setContribError('');
                      }}
                      className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 transition-colors hover:bg-emerald-600 hover:border-emerald-600 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-emerald-600 dark:hover:border-emerald-600"
                    >
                      {isComplete ? '+ Add Extra Savings' : '+ Add Contribution'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Goal Modal */}
      {goalModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-modal w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {editingGoal ? 'Edit Savings Goal' : 'Create Savings Goal'}
              </h3>
              <button
                type="button"
                onClick={() => setGoalModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleGoalSubmit} noValidate className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Goal Name
                </label>
                <input
                  type="text"
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  placeholder="e.g., Buy new headphones"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                {formErrors.name && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{formErrors.name}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Target Amount ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="5000"
                    className="font-mono-num w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                  {formErrors.targetAmount && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {formErrors.targetAmount}
                    </p>
                  )}
                </div>

                {!editingGoal && (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Already Saved ({currencySymbol})
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={initialSaved}
                      onChange={(e) => setInitialSaved(e.target.value)}
                      className="font-mono-num w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    {formErrors.initialSaved && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {formErrors.initialSaved}
                      </p>
                    )}
                  </div>
                )}

                <div className={editingGoal ? '' : 'sm:col-span-2'}>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Target Date
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                  {formErrors.targetDate && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {formErrors.targetDate}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Visual Cover (Optional)
                </label>
                <select
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {GOAL_IMAGE_PRESETS.map((p) => (
                    <option key={p.label} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setGoalModalOpen(false)}
                  className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  {editingGoal ? 'Save Changes' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contribution Modal */}
      {contributeTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-modal w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                Add Savings Contribution
              </h3>
              <button
                type="button"
                onClick={() => setContributeTarget(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleContributeSubmit} noValidate className="mt-4 space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Contributing toward{' '}
                <span className="font-semibold text-slate-900 dark:text-white">
                  {contributeTarget.name}
                </span>
              </p>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Amount ({currencySymbol})
                </label>
                <input
                  type="number"
                  min="1"
                  value={contribAmount}
                  onChange={(e) => {
                    setContribAmount(e.target.value);
                    setContribError('');
                  }}
                  placeholder="500"
                  className="font-mono-num w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                {contribError && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{contribError}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={contribNote}
                  onChange={(e) => setContribNote(e.target.value)}
                  placeholder="e.g., Saved from weekly pocket money"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setContributeTarget(null)}
                  className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  Add Deposit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this savings goal?"
        description={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.name}" and its deposit history?`
            : ''
        }
        onConfirm={() => {
          if (deleteTarget) deleteGoal(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
