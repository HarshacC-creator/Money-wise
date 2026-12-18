import {
  BudgetSettings,
  CurrencyCode,
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  SavingsGoal,
  Transaction,
} from '../types/finance';
import {
  daysAgoISO,
  formatCurrency,
  formatMonthLabel,
  getCurrentMonthKey,
  getMonthKey,
  toISODate,
} from './formatters';

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  'Food and snacks': '#059669',
  Education: '#0F172A',
  Transportation: '#0284C7',
  Shopping: '#D97706',
  Entertainment: '#7C3AED',
  'Personal care': '#0D9488',
  'Other expenses': '#64748B',
};

export interface DashboardMetrics {
  totalIncome: number;
  totalExpenses: number;
  availableBalance: number;
  totalSavings: number;
  totalGoalSaved: number;
  totalGoalTarget: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  monthlySavingsRate: number;
  weeklyExpenses: number;
  previousWeekExpenses: number;
  avgDailyExpenseThisMonth: number;
  highestCategoryThisMonth: { category: string; amount: number } | null;
}

export function computeDashboardMetrics(
  transactions: Transaction[],
  goals: SavingsGoal[]
): DashboardMetrics {
  const currentMonth = getCurrentMonthKey();
  const today = new Date();
  const dayOfMonth = Math.max(1, today.getDate());

  const weekStart = daysAgoISO(6);
  const prevWeekStart = daysAgoISO(13);
  const prevWeekEnd = daysAgoISO(7);

  let totalIncome = 0;
  let totalExpenses = 0;
  let monthlyIncome = 0;
  let monthlyExpenses = 0;
  let weeklyExpenses = 0;
  let previousWeekExpenses = 0;
  const monthCategoryMap: Record<string, number> = {};

  for (const tx of transactions) {
    if (tx.type === 'income') {
      totalIncome += tx.amount;
      if (getMonthKey(tx.date) === currentMonth) {
        monthlyIncome += tx.amount;
      }
    } else {
      totalExpenses += tx.amount;
      if (getMonthKey(tx.date) === currentMonth) {
        monthlyExpenses += tx.amount;
        monthCategoryMap[tx.category] = (monthCategoryMap[tx.category] || 0) + tx.amount;
      }
      if (tx.date >= weekStart) {
        weeklyExpenses += tx.amount;
      } else if (tx.date >= prevWeekStart && tx.date <= prevWeekEnd) {
        previousWeekExpenses += tx.amount;
      }
    }
  }

  let highestCategoryThisMonth: { category: string; amount: number } | null = null;
  for (const [category, amount] of Object.entries(monthCategoryMap)) {
    if (!highestCategoryThisMonth || amount > highestCategoryThisMonth.amount) {
      highestCategoryThisMonth = { category, amount };
    }
  }

  const availableBalance = totalIncome - totalExpenses;
  const totalSavings = Math.max(0, availableBalance);
  const monthlySavings = monthlyIncome - monthlyExpenses;
  const monthlySavingsRate =
    monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 100) : 0;

  const totalGoalSaved = goals.reduce((acc, g) => acc + g.savedAmount, 0);
  const totalGoalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);

  return {
    totalIncome,
    totalExpenses,
    availableBalance,
    totalSavings,
    totalGoalSaved,
    totalGoalTarget,
    monthlyIncome,
    monthlyExpenses,
    monthlySavings,
    monthlySavingsRate,
    weeklyExpenses,
    previousWeekExpenses,
    avgDailyExpenseThisMonth: monthlyExpenses / dayOfMonth,
    highestCategoryThisMonth,
  };
}

export interface MonthlyChartPoint {
  monthKey: string;
  label: string;
  income: number;
  expense: number;
  savings: number;
}

export function computeMonthlySeries(
  transactions: Transaction[],
  monthsCount = 6
): MonthlyChartPoint[] {
  const now = new Date();
  const keys: string[] = [];
  for (let i = monthsCount - 1; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    keys.push(key);
  }

  const buckets: Record<string, { income: number; expense: number }> = {};
  for (const k of keys) {
    buckets[k] = { income: 0, expense: 0 };
  }

  for (const tx of transactions) {
    const k = getMonthKey(tx.date);
    if (buckets[k]) {
      if (tx.type === 'income') buckets[k].income += tx.amount;
      else buckets[k].expense += tx.amount;
    }
  }

  return keys.map((k) => ({
    monthKey: k,
    label: formatMonthLabel(k),
    income: buckets[k].income,
    expense: buckets[k].expense,
    savings: Math.max(0, buckets[k].income - buckets[k].expense),
  }));
}

export interface WeeklyDayPoint {
  date: string;
  dayLabel: string;
  expense: number;
  income: number;
}

export function computeWeeklySeries(transactions: Transaction[]): WeeklyDayPoint[] {
  const days: WeeklyDayPoint[] = [];
  const map: Record<string, WeeklyDayPoint> = {};

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = toISODate(d);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const pt = { date: iso, dayLabel: label, expense: 0, income: 0 };
    days.push(pt);
    map[iso] = pt;
  }

  for (const tx of transactions) {
    if (map[tx.date]) {
      if (tx.type === 'expense') map[tx.date].expense += tx.amount;
      else map[tx.date].income += tx.amount;
    }
  }

  return days;
}

export interface CategoryBreakdownItem {
  category: ExpenseCategory;
  amount: number;
  percentage: number;
  color: string;
}

export function computeCategoryBreakdown(
  transactions: Transaction[],
  scope: 'month' | 'all' = 'month'
): CategoryBreakdownItem[] {
  const currentMonth = getCurrentMonthKey();
  const totals: Record<ExpenseCategory, number> = {
    'Food and snacks': 0,
    Education: 0,
    Transportation: 0,
    Shopping: 0,
    Entertainment: 0,
    'Personal care': 0,
    'Other expenses': 0,
  };

  let grandTotal = 0;
  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    if (scope === 'month' && getMonthKey(tx.date) !== currentMonth) continue;
    const cat = EXPENSE_CATEGORIES.includes(tx.category as ExpenseCategory)
      ? (tx.category as ExpenseCategory)
      : 'Other expenses';
    totals[cat] += tx.amount;
    grandTotal += tx.amount;
  }

  return EXPENSE_CATEGORIES.map((category) => ({
    category,
    amount: totals[category],
    percentage: grandTotal > 0 ? Math.round((totals[category] / grandTotal) * 100) : 0,
    color: CATEGORY_COLORS[category],
  }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

export interface SmartInsight {
  id: string;
  tone: 'positive' | 'warning' | 'neutral';
  headline: string;
  detail: string;
}

export function generateSmartInsights(
  transactions: Transaction[],
  goals: SavingsGoal[],
  budgets: BudgetSettings,
  currency: CurrencyCode
): SmartInsight[] {
  const insights: SmartInsight[] = [];
  const metrics = computeDashboardMetrics(transactions, goals);
  const currentMonth = getCurrentMonthKey();
  const weekStart = daysAgoISO(6);
  const prevWeekStart = daysAgoISO(13);
  const prevWeekEnd = daysAgoISO(7);

  if (transactions.length === 0) {
    return [
      {
        id: 'empty-start',
        tone: 'neutral',
        headline: 'Add your first pocket money or expense entry',
        detail:
          'Once you record transactions, MoneyWise analyzes your weekly habits, savings rate, and goal pace automatically.',
      },
    ];
  }

  // 1. Savings rate insight
  if (metrics.monthlyIncome > 0) {
    if (metrics.monthlySavingsRate >= 20) {
      insights.push({
        id: 'savings-rate-good',
        tone: 'positive',
        headline: `You saved ${metrics.monthlySavingsRate}% of your pocket money this month.`,
        detail: `You kept ${formatCurrency(metrics.monthlySavings, currency)} unspent out of ${formatCurrency(metrics.monthlyIncome, currency)} received.`,
      });
    } else if (metrics.monthlySavingsRate > 0) {
      insights.push({
        id: 'savings-rate-mid',
        tone: 'neutral',
        headline: `Your monthly savings rate is ${metrics.monthlySavingsRate}%.`,
        detail: `Trimming ${formatCurrency(Math.max(100, Math.round(metrics.monthlyIncome * 0.2 - metrics.monthlySavings)), currency)} in discretionary spending would reach the 20% benchmark.`,
      });
    } else {
      insights.push({
        id: 'savings-rate-neg',
        tone: 'warning',
        headline: 'Your expenses exceeded your income this month.',
        detail: `Monthly spending is ${formatCurrency(Math.abs(metrics.monthlySavings), currency)} above this month's pocket money.`,
      });
    }
  }

  // 2. Weekly top category comparison
  const thisWeekCats: Record<string, number> = {};
  const prevWeekCats: Record<string, number> = {};
  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    if (tx.date >= weekStart) {
      thisWeekCats[tx.category] = (thisWeekCats[tx.category] || 0) + tx.amount;
    } else if (tx.date >= prevWeekStart && tx.date <= prevWeekEnd) {
      prevWeekCats[tx.category] = (prevWeekCats[tx.category] || 0) + tx.amount;
    }
  }

  const topWeekEntry = Object.entries(thisWeekCats).sort((a, b) => b[1] - a[1])[0];
  if (topWeekEntry) {
    const [cat, amt] = topWeekEntry;
    const prevAmt = prevWeekCats[cat] || 0;
    const lowerCat = cat.toLowerCase();
    if (prevAmt > 0 && amt > prevAmt) {
      const pctIncrease = Math.round(((amt - prevAmt) / prevAmt) * 100);
      insights.push({
        id: 'week-cat-up',
        tone: 'warning',
        headline: `You spent ${pctIncrease}% more on ${lowerCat} this week.`,
        detail: `${formatCurrency(amt, currency)} spent in the last 7 days compared to ${formatCurrency(prevAmt, currency)} the week prior.`,
      });
    } else {
      insights.push({
        id: 'week-cat-top',
        tone: 'neutral',
        headline: `${cat} is your highest expense this week at ${formatCurrency(amt, currency)}.`,
        detail: `It represents ${metrics.weeklyExpenses > 0 ? Math.round((amt / metrics.weeklyExpenses) * 100) : 0}% of your 7-day spending.`,
      });
    }
  }

  // 3. Closest goal progress
  const activeGoals = goals
    .filter((g) => g.savedAmount < g.targetAmount && g.targetAmount > 0)
    .map((g) => ({
      goal: g,
      pct: Math.round((g.savedAmount / g.targetAmount) * 100),
      remaining: g.targetAmount - g.savedAmount,
    }))
    .sort((a, b) => b.pct - a.pct);

  if (activeGoals.length > 0 && activeGoals[0].pct >= 50) {
    const top = activeGoals[0];
    insights.push({
      id: 'goal-close',
      tone: 'positive',
      headline: `You are close to reaching "${top.goal.name}" (${top.pct}%).`,
      detail: `Only ${formatCurrency(top.remaining, currency)} left to reach your ${formatCurrency(top.goal.targetAmount, currency)} target.`,
    });
  }

  // 4. Budget status check
  if (budgets.monthlyOverallLimit > 0) {
    const usedPct = Math.round((metrics.monthlyExpenses / budgets.monthlyOverallLimit) * 100);
    if (usedPct >= 100) {
      insights.push({
        id: 'budget-over',
        tone: 'warning',
        headline: `Monthly overall budget exceeded (${usedPct}% used).`,
        detail: `You have spent ${formatCurrency(metrics.monthlyExpenses, currency)} against a ${formatCurrency(budgets.monthlyOverallLimit, currency)} limit.`,
      });
    } else if (usedPct >= 80) {
      insights.push({
        id: 'budget-near',
        tone: 'warning',
        headline: `Approaching your monthly budget limit (${usedPct}% used).`,
        detail: `${formatCurrency(budgets.monthlyOverallLimit - metrics.monthlyExpenses, currency)} remains for the rest of ${formatMonthLabel(currentMonth)}.`,
      });
    } else {
      insights.push({
        id: 'budget-healthy',
        tone: 'positive',
        headline: `Monthly spending is well within budget (${usedPct}% used).`,
        detail: `You still have ${formatCurrency(budgets.monthlyOverallLimit - metrics.monthlyExpenses, currency)} of headroom this month.`,
      });
    }
  }

  return insights;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressLabel: string;
  category: 'Milestone' | 'Habit' | 'Budget';
}

export interface WeeklyChallenge {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  progressText: string;
  rewardPoints: number;
}

export function computeGamification(
  transactions: Transaction[],
  goals: SavingsGoal[],
  budgets: BudgetSettings,
  currency: CurrencyCode
): {
  streakDays: number;
  points: number;
  achievements: AchievementItem[];
  challenges: WeeklyChallenge[];
} {
  const metrics = computeDashboardMetrics(transactions, goals);
  const currentMonth = getCurrentMonthKey();
  const weekStart = daysAgoISO(6);

  // Streak: consecutive days up to today where net cumulative balance stayed positive and user didn't overspend daily average * 2, or active tracking days
  const expenseByDay: Record<string, number> = {};
  for (const tx of transactions) {
    if (tx.type === 'expense') {
      expenseByDay[tx.date] = (expenseByDay[tx.date] || 0) + tx.amount;
    }
  }

  const dailyBudgetCap =
    budgets.monthlyOverallLimit > 0 ? budgets.monthlyOverallLimit / 30 : 300;
  let streakDays = 0;
  if (transactions.length > 0) {
    for (let i = 0; i < 30; i++) {
      const iso = daysAgoISO(i);
      const daySpend = expenseByDay[iso] || 0;
      if (daySpend <= dailyBudgetCap * 1.5 && metrics.availableBalance >= 0) {
        streakDays++;
      } else {
        break;
      }
    }
  }

  const totalContributions = goals.reduce((acc, g) => acc + g.contributions.length, 0);
  const completedGoals = goals.filter((g) => g.savedAmount >= g.targetAmount && g.targetAmount > 0);

  // Check category budget compliance
  const monthCatSpend: Record<string, number> = {};
  for (const tx of transactions) {
    if (tx.type === 'expense' && getMonthKey(tx.date) === currentMonth) {
      monthCatSpend[tx.category] = (monthCatSpend[tx.category] || 0) + tx.amount;
    }
  }
  const activeCatBudgets = EXPENSE_CATEGORIES.filter((c) => (budgets.categoryLimits[c] || 0) > 0);
  const allCatWithinBudget =
    activeCatBudgets.length > 0 &&
    activeCatBudgets.every((c) => (monthCatSpend[c] || 0) <= budgets.categoryLimits[c]);

  const underOverallBudget =
    budgets.monthlyOverallLimit > 0 &&
    metrics.monthlyExpenses <= budgets.monthlyOverallLimit &&
    transactions.some((t) => t.type === 'expense');

  const achievements: AchievementItem[] = [
    {
      id: 'first-savings',
      title: 'First Savings',
      description: 'Record your first pocket money income or add a contribution to a savings goal.',
      unlocked: metrics.totalSavings > 0 || totalContributions > 0,
      progressLabel:
        metrics.totalSavings > 0 || totalContributions > 0 ? 'Unlocked' : '0 / 1 entry',
      category: 'Milestone',
    },
    {
      id: 'smart-spender',
      title: 'Smart Spender',
      description: 'Keep current month expenses under your overall monthly budget limit.',
      unlocked: underOverallBudget,
      progressLabel: underOverallBudget
        ? 'Within limit'
        : `${formatCurrency(metrics.monthlyExpenses, currency)} spent`,
      category: 'Budget',
    },
    {
      id: 'consistent-saver',
      title: 'Consistent Saver',
      description: 'Make at least 5 contributions across your personal savings goals.',
      unlocked: totalContributions >= 5,
      progressLabel: `${Math.min(5, totalContributions)} / 5 deposits`,
      category: 'Habit',
    },
    {
      id: 'budget-master',
      title: 'Budget Master',
      description: 'Stay below every category-wise spending cap you configured this month.',
      unlocked: allCatWithinBudget,
      progressLabel: allCatWithinBudget
        ? `${activeCatBudgets.length} / ${activeCatBudgets.length} on track`
        : 'Adjust spending or limits',
      category: 'Budget',
    },
    {
      id: 'savings-champion',
      title: 'Savings Champion',
      description: 'Complete a full savings goal or save at least 25% of monthly pocket money.',
      unlocked: completedGoals.length >= 1 || metrics.monthlySavingsRate >= 25,
      progressLabel:
        completedGoals.length >= 1
          ? `${completedGoals.length} goal completed`
          : `${Math.max(0, metrics.monthlySavingsRate)}% / 25% rate`,
      category: 'Milestone',
    },
    {
      id: 'goal-architect',
      title: 'Goal Architect',
      description: 'Maintain at least 3 active or completed savings goals with clear target dates.',
      unlocked: goals.length >= 3,
      progressLabel: `${Math.min(3, goals.length)} / 3 goals`,
      category: 'Habit',
    },
  ];

  // Weekly challenges
  const weekShopping = transactions
    .filter((t) => t.type === 'expense' && t.category === 'Shopping' && t.date >= weekStart)
    .reduce((sum, t) => sum + t.amount, 0);

  const weekGoalDeposits = goals.reduce(
    (sum, g) => sum + g.contributions.filter((c) => c.date >= weekStart).length,
    0
  );

  const weekTrackedDays = new Set(
    transactions.filter((t) => t.date >= weekStart).map((t) => t.date)
  ).size;

  const challenges: WeeklyChallenge[] = [
    {
      id: 'wk-20-rule',
      title: '20% Pocket Money Saver',
      description: 'Keep at least 20% of your monthly income unspent as savings.',
      completed: metrics.monthlyIncome > 0 && metrics.monthlySavingsRate >= 20,
      progressText: `${Math.max(0, metrics.monthlySavingsRate)}% / 20% saved`,
      rewardPoints: 150,
    },
    {
      id: 'wk-goal-boost',
      title: 'Weekly Goal Deposit',
      description: 'Add at least 1 savings contribution to any personal goal this week.',
      completed: weekGoalDeposits >= 1,
      progressText: `${Math.min(1, weekGoalDeposits)} / 1 contribution this week`,
      rewardPoints: 100,
    },
    {
      id: 'wk-mindful-shopping',
      title: 'Mindful Shopping Cap',
      description: `Keep weekly shopping expenses below ${formatCurrency(1000, currency)}.`,
      completed: transactions.length > 0 && weekShopping <= 1000,
      progressText: `${formatCurrency(weekShopping, currency)} / ${formatCurrency(1000, currency)}`,
      rewardPoints: 120,
    },
    {
      id: 'wk-active-ledger',
      title: '4-Day Expense Check-In',
      description: 'Log transactions across at least 4 different days in the last 7 days.',
      completed: weekTrackedDays >= 4,
      progressText: `${Math.min(4, weekTrackedDays)} / 4 days logged`,
      rewardPoints: 80,
    },
  ];

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const completedChallengePts = challenges
    .filter((c) => c.completed)
    .reduce((acc, c) => acc + c.rewardPoints, 0);
  const points = unlockedCount * 200 + completedChallengePts + streakDays * 10;

  return {
    streakDays,
    points,
    achievements,
    challenges,
  };
}
