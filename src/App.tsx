import React, { useState } from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { AppRoute, TransactionType } from './types/finance';
import { SidebarLayout } from './components/SidebarLayout';
import { ToastContainer } from './components/ToastContainer';
import { TransactionModal } from './components/TransactionModal';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsView } from './pages/TransactionsView';
import { SavingsGoalsPage } from './pages/SavingsGoalsPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { SettingsPage } from './pages/SettingsPage';

const MoneyWiseShell: React.FC = () => {
  const { state, setHasSeenLanding } = useFinance();
  const [showLanding, setShowLanding] = useState(!state.hasSeenLanding);
  const [activeRoute, setActiveRoute] = useState<AppRoute>('dashboard');

  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [quickModalType, setQuickModalType] = useState<TransactionType>('expense');

  const handleEnterApp = (route: AppRoute = 'dashboard') => {
    setHasSeenLanding(true);
    setActiveRoute(route);
    setShowLanding(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToLanding = () => {
    setShowLanding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openQuickAdd = (type: TransactionType = 'expense') => {
    setQuickModalType(type);
    setQuickModalOpen(true);
  };

  const renderPage = () => {
    switch (activeRoute) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigate={setActiveRoute}
            onAddTransaction={(t) => openQuickAdd(t)}
          />
        );
      case 'transactions':
        return <TransactionsView mode="all" />;
      case 'income':
        return <TransactionsView mode="income" />;
      case 'expenses':
        return <TransactionsView mode="expense" />;
      case 'goals':
        return <SavingsGoalsPage />;
      case 'budgets':
        return <BudgetsPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'achievements':
        return <AchievementsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return (
          <DashboardPage
            onNavigate={setActiveRoute}
            onAddTransaction={(t) => openQuickAdd(t)}
          />
        );
    }
  };

  return (
    <>
      {showLanding ? (
        <LandingPage onGetStarted={handleEnterApp} />
      ) : (
        <SidebarLayout
          activeRoute={activeRoute}
          onNavigate={(route) => {
            setActiveRoute(route);
            window.scrollTo({ top: 0 });
          }}
          onOpenQuickAdd={() => openQuickAdd('expense')}
          onBackToLanding={handleBackToLanding}
        >
          {renderPage()}
        </SidebarLayout>
      )}

      <TransactionModal
        open={quickModalOpen}
        initialType={quickModalType}
        lockType={false}
        onClose={() => setQuickModalOpen(false)}
      />

      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <FinanceProvider>
      <MoneyWiseShell />
    </FinanceProvider>
  );
}
