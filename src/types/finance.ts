export type AppRoute =
  | 'dashboard'
  | 'transactions'
  | 'income'
  | 'expenses'
  | 'goals'
  | 'budgets'
  | 'analytics'
  | 'achievements'
  | 'settings';

export type TransactionType = 'income' | 'expense';

export const EXPENSE_CATEGORIES = [
  'Food and snacks',
  'Education',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Personal care',
  'Other expenses',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const INCOME_SOURCES = [
  'Pocket money',
  'Parent allowance',
  'Gift money',
  'Small tasks & freelance',
  'Scholarship & rewards',
  'Other income',
] as const;

export type IncomeSource = (typeof INCOME_SOURCES)[number];

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'JPY';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹)', locale: 'en-IN' },
  USD: { code: 'USD', symbol: '$', label: 'US Dollar ($)', locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro (€)', locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound (£)', locale: 'en-GB' },
  JPY: { code: 'JPY', symbol: '¥', label: 'Japanese Yen (¥)', locale: 'ja-JP' },
};

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD
  category: string; // ExpenseCategory or IncomeSource
  description: string;
  createdAt: string;
}

export interface GoalContribution {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string; // YYYY-MM-DD
  imageUrl?: string;
  contributions: GoalContribution[];
  createdAt: string;
}

export interface BudgetSettings {
  monthlyOverallLimit: number;
  categoryLimits: Record<ExpenseCategory, number>;
}

export interface UserProfile {
  name: string;
  roleLabel: string;
  avatarUrl: string;
  currency: CurrencyCode;
  theme: 'light' | 'dark';
  monthlySavingsGoalPercent: number;
}

export interface MoneyWiseState {
  transactions: Transaction[];
  goals: SavingsGoal[];
  budgets: BudgetSettings;
  profile: UserProfile;
  claimedChallengeIds: string[];
  hasSeenLanding: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
