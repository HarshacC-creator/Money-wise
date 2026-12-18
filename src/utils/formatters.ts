import { CURRENCIES, CurrencyCode, Transaction } from '../types/finance';

export function formatCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  const cfg = CURRENCIES[currency] || CURRENCIES.INR;
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.code,
      maximumFractionDigits: currency === 'JPY' ? 0 : 0,
      minimumFractionDigits: 0,
    }).format(Math.round(amount));
  } catch {
    return `${cfg.symbol}${Math.round(amount).toLocaleString()}`;
  }
}

export function formatCurrencyExact(amount: number, currency: CurrencyCode = 'INR'): string {
  const cfg = CURRENCIES[currency] || CURRENCIES.INR;
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.code,
      maximumFractionDigits: currency === 'JPY' ? 0 : hasDecimals ? 2 : 0,
      minimumFractionDigits: hasDecimals && currency !== 'JPY' ? 2 : 0,
    }).format(amount);
  } catch {
    return `${cfg.symbol}${amount.toFixed(hasDecimals ? 2 : 0)}`;
  }
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return toISODate(d);
}

export function daysFromNowISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // YYYY-MM
}

export function getCurrentMonthKey(): string {
  return toISODate(new Date()).slice(0, 7);
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  const dt = new Date(y, m - 1, 1);
  return dt.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

export function exportTransactionsToCSV(transactions: Transaction[], currency: CurrencyCode): void {
  const headers = ['Date', 'Type', 'Category / Source', 'Description', `Amount (${currency})`];
  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));
  const escapeCSV = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = sorted.map((t) => [
    escapeCSV(t.date),
    escapeCSV(t.type === 'income' ? 'Income' : 'Expense'),
    escapeCSV(t.category),
    escapeCSV(t.description),
    escapeCSV(t.amount),
  ]);
  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `moneywise-transactions-${toISODate(new Date())}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
