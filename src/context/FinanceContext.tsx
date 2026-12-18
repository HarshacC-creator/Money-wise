import React, { createContext, useContext, useEffect, useState } from 'react';
import { createDemoState } from '../data/demoData';
import {
  BudgetSettings,
  MoneyWiseState,
  SavingsGoal,
  ToastMessage,
  Transaction,
  UserProfile,
} from '../types/finance';
import { toISODate } from '../utils/formatters';

const STORAGE_KEY = 'moneywise_app_state_v1';

interface FinanceContextValue {
  state: MoneyWiseState;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (toast: Omit<ToastMessage, 'id'>) => void;
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (id: string, updates: Omit<Transaction, 'id' | 'createdAt'>) => void;
  deleteTransaction: (id: string) => void;
  addGoal: (goal: Omit<SavingsGoal, 'id' | 'createdAt' | 'contributions'>) => void;
  updateGoal: (
    id: string,
    updates: Partial<Pick<SavingsGoal, 'name' | 'targetAmount' | 'targetDate' | 'imageUrl'>>
  ) => void;
  deleteGoal: (id: string) => void;
  contributeToGoal: (
    id: string,
    amount: number,
    note: string
  ) => { reachedMilestone: string | null; completedNow: boolean };
  updateBudgets: (budgets: BudgetSettings) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  claimChallenge: (challengeId: string) => void;
  setHasSeenLanding: (seen: boolean) => void;
  resetToDemoData: () => void;
  clearAllData: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function loadInitialState(): MoneyWiseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MoneyWiseState;
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.goals)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to demo state if localStorage is unavailable or malformed
  }
  return createDemoState();
}

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<MoneyWiseState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.profile.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.profile.theme]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const notify = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      dismissToast(id);
    }, 3800);
  };

  const addTransaction = (tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTx: Transaction = {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));
    notify({
      type: 'success',
      title: tx.type === 'income' ? 'Income recorded' : 'Expense added',
      description: `${tx.category} — ${tx.description}`,
    });
  };

  const updateTransaction = (id: string, updates: Omit<Transaction, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
    notify({
      type: 'success',
      title: 'Transaction updated',
      description: updates.description,
    });
  };

  const deleteTransaction = (id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
    notify({
      type: 'info',
      title: 'Transaction deleted',
    });
  };

  const addGoal = (goal: Omit<SavingsGoal, 'id' | 'createdAt' | 'contributions'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      contributions:
        goal.savedAmount > 0
          ? [
              {
                id: `c-${Date.now()}`,
                amount: goal.savedAmount,
                date: toISODate(new Date()),
                note: 'Initial goal deposit',
              },
            ]
          : [],
    };
    setState((prev) => ({
      ...prev,
      goals: [newGoal, ...prev.goals],
    }));
    notify({
      type: 'success',
      title: 'Savings goal created',
      description: newGoal.name,
    });
  };

  const updateGoal = (
    id: string,
    updates: Partial<Pick<SavingsGoal, 'name' | 'targetAmount' | 'targetDate' | 'imageUrl'>>
  ) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }));
    notify({
      type: 'success',
      title: 'Savings goal updated',
    });
  };

  const deleteGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
    }));
    notify({
      type: 'info',
      title: 'Savings goal removed',
    });
  };

  const contributeToGoal = (
    id: string,
    amount: number,
    note: string
  ): { reachedMilestone: string | null; completedNow: boolean } => {
    const target = state.goals.find((g) => g.id === id);
    if (!target) return { reachedMilestone: null, completedNow: false };

    const prevPct = target.targetAmount > 0 ? (target.savedAmount / target.targetAmount) * 100 : 0;
    const nextSaved = target.savedAmount + amount;
    const nextPct = target.targetAmount > 0 ? (nextSaved / target.targetAmount) * 100 : 0;

    let reachedMilestone: string | null = null;
    if (prevPct < 100 && nextPct >= 100) reachedMilestone = '100%';
    else if (prevPct < 75 && nextPct >= 75) reachedMilestone = '75%';
    else if (prevPct < 50 && nextPct >= 50) reachedMilestone = '50%';
    else if (prevPct < 25 && nextPct >= 25) reachedMilestone = '25%';

    const completedNow = prevPct < 100 && nextPct >= 100;

    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === id
          ? {
              ...g,
              savedAmount: nextSaved,
              contributions: [
                {
                  id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                  amount,
                  date: toISODate(new Date()),
                  note: note.trim() || 'Savings contribution',
                },
                ...g.contributions,
              ],
            }
          : g
      ),
    }));

    if (completedNow) {
      notify({
        type: 'success',
        title: `Goal achieved: ${target.name}`,
        description: 'Congratulations! You reached 100% of your target.',
      });
    } else if (reachedMilestone) {
      notify({
        type: 'success',
        title: `${reachedMilestone} milestone reached!`,
        description: `Great momentum on "${target.name}".`,
      });
    } else {
      notify({
        type: 'success',
        title: 'Contribution added',
        description: `Added toward "${target.name}".`,
      });
    }

    return { reachedMilestone, completedNow };
  };

  const updateBudgets = (budgets: BudgetSettings) => {
    setState((prev) => ({ ...prev, budgets }));
    notify({
      type: 'success',
      title: 'Budgets saved',
      description: 'Monthly limits updated across categories.',
    });
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
    if (!('theme' in updates) || Object.keys(updates).length > 1) {
      notify({
        type: 'success',
        title: 'Settings updated',
      });
    }
  };

  const claimChallenge = (challengeId: string) => {
    setState((prev) => {
      if (prev.claimedChallengeIds.includes(challengeId)) return prev;
      return {
        ...prev,
        claimedChallengeIds: [...prev.claimedChallengeIds, challengeId],
      };
    });
    notify({
      type: 'success',
      title: 'Challenge reward claimed',
      description: 'Points added to your MoneyWise savings score.',
    });
  };

  const setHasSeenLanding = (seen: boolean) => {
    setState((prev) => ({ ...prev, hasSeenLanding: seen }));
  };

  const resetToDemoData = () => {
    const fresh = createDemoState();
    fresh.hasSeenLanding = true;
    fresh.profile.theme = state.profile.theme;
    setState(fresh);
    notify({
      type: 'info',
      title: 'Demo data restored',
      description: 'Sample transactions, budgets, and savings goals are loaded.',
    });
  };

  const clearAllData = () => {
    setState((prev) => ({
      ...prev,
      transactions: [],
      goals: [],
      claimedChallengeIds: [],
      budgets: {
        monthlyOverallLimit: 5000,
        categoryLimits: {
          'Food and snacks': 0,
          Education: 0,
          Transportation: 0,
          Shopping: 0,
          Entertainment: 0,
          'Personal care': 0,
          'Other expenses': 0,
        },
      },
    }));
    notify({
      type: 'info',
      title: 'All records cleared',
      description: 'Your ledger is empty and ready for fresh entries.',
    });
  };

  return (
    <FinanceContext.Provider
      value={{
        state,
        toasts,
        dismissToast,
        notify,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addGoal,
        updateGoal,
        deleteGoal,
        contributeToGoal,
        updateBudgets,
        updateProfile,
        claimChallenge,
        setHasSeenLanding,
        resetToDemoData,
        clearAllData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider');
  return ctx;
}
