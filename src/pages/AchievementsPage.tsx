import React from 'react';
import { Award, CheckCircle2, Flame, Lock, ShieldCheck, Target, Trophy } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { computeDashboardMetrics, computeGamification } from '../utils/analytics';

export const AchievementsPage: React.FC = () => {
  const { state, claimChallenge } = useFinance();
  const { transactions, goals, budgets, profile, claimedChallengeIds } = state;

  const metrics = computeDashboardMetrics(transactions, goals);
  const { streakDays, points, achievements, challenges } = computeGamification(
    transactions,
    goals,
    budgets,
    profile.currency
  );

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const completedGoalsCount = goals.filter(
    (g) => g.targetAmount > 0 && g.savedAmount >= g.targetAmount
  ).length;

  const motivationalLine =
    metrics.monthlySavingsRate >= 25
      ? 'Strong discipline this month — you are saving above a quarter of your pocket money.'
      : unlockedCount >= 3
        ? 'Your saving habits are compounding steadily. Complete this week’s challenges to boost your score.'
        : 'Every small check-in builds lasting control over your pocket money.';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Achievements &amp; Saving Streaks
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {motivationalLine}
        </p>
      </div>

      {/* Top Habit Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Discipline Streak
            </p>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {streakDays} day{streakDays === 1 ? '' : 's'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Days within daily budget pace
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Badges Unlocked
            </p>
            <Award className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {unlockedCount} / {achievements.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Earned from real milestones
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Goals Completed
            </p>
            <Target className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {completedGoalsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            100% funded personal targets
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              MoneyWise Points
            </p>
            <Trophy className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {points}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Based on streaks &amp; challenges
          </p>
        </div>
      </section>

      {/* Weekly Saving Challenges */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Weekly Saving Challenges
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Evaluated automatically from your current week and month activity
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {challenges.map((ch) => {
            const isClaimed = claimedChallengeIds.includes(ch.id);
            return (
              <div
                key={ch.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {ch.title}
                    </h4>
                    <span className="font-mono-num shrink-0 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      +{ch.rewardPoints} pts
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {ch.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 dark:border-slate-700/70">
                  <span className="font-mono-num text-xs text-slate-600 dark:text-slate-300">
                    {ch.progressText}
                  </span>

                  {ch.completed ? (
                    isClaimed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Reward claimed</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => claimChallenge(ch.id)}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700"
                      >
                        Claim +{ch.rewardPoints} pts
                      </button>
                    )
                  ) : (
                    <span className="text-xs text-slate-400">In progress</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievement Badges */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Savings Milestone Badges
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Unlock badges by building steady pocket money and budgeting habits
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((badge) => (
            <div
              key={badge.id}
              className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                badge.unlocked
                  ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-800/60 dark:bg-emerald-950/20'
                  : 'border-slate-200 bg-white opacity-85 dark:border-slate-800 dark:bg-slate-900/50'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      badge.unlocked
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                    }`}
                  >
                    {badge.unlocked ? (
                      <ShieldCheck className="h-5 w-5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {badge.category}
                  </span>
                </div>

                <h4 className="mt-4 font-display text-sm font-semibold text-slate-900 dark:text-white">
                  {badge.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {badge.description}
                </p>
              </div>

              <div className="mt-4 border-t border-slate-200/70 pt-3 text-xs font-medium dark:border-slate-800">
                <span
                  className={
                    badge.unlocked
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }
                >
                  {badge.progressLabel}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
