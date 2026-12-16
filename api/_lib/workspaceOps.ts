import type {
  Expense,
  FinanceData,
  Habit,
  Playlist,
  Task,
  TaskPriority,
  UserDoc,
} from '../../src/types/index.js';

const DAY_MS = 1000 * 60 * 60 * 24;

export function dateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Add whole months, clamping the day so the 31st lands on the 28th/30th instead of overflowing. */
function addMonths(d: Date, months: number): Date {
  const year = d.getFullYear();
  const month = d.getMonth() + months;
  const day = Math.min(d.getDate(), new Date(year, month + 1, 0).getDate());
  return new Date(year, month, day);
}

export function computeStreak(completedDates: string[], now: Date = new Date()): number {
  const done = new Set(completedDates);
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!done.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (done.has(dateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function computeCycleDetails(startingDate?: string, now: Date = new Date()): {
  remainingDays: number;
  formattedRange: string;
  cycleStartIso: string;
  cycleEndIso: string;
} {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let anchor: Date;
  if (startingDate && /^\d{4}-\d{2}-\d{2}$/.test(startingDate)) {
    const [y, m, d] = startingDate.split('-').map(Number);
    anchor = new Date(y, m - 1, d);
  } else {
    anchor = new Date(today.getFullYear(), today.getMonth(), 1);
  }

  let cycles = (today.getFullYear() - anchor.getFullYear()) * 12 + (today.getMonth() - anchor.getMonth());
  if (addMonths(anchor, cycles) > today) {
    cycles -= 1;
  }

  const cycleStart = addMonths(anchor, cycles);
  const cycleEnd = addMonths(anchor, cycles + 1);
  const diffDays = Math.max(1, Math.ceil((cycleEnd.getTime() - today.getTime()) / DAY_MS));
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return {
    remainingDays: diffDays,
    formattedRange: `${fmt(cycleStart)} - ${fmt(cycleEnd)}`,
    cycleStartIso: dateKey(cycleStart),
    cycleEndIso: dateKey(cycleEnd),
  };
}

export function listTasks(
  userDoc: UserDoc,
  filters?: { status?: 'all' | 'pending' | 'completed'; category?: string; dueDate?: string }
): Task[] {
  const tasks = Array.isArray(userDoc.tasks) ? userDoc.tasks : [];
  const status = filters?.status ?? 'all';
  return tasks.filter((t) => {
    if (status === 'pending' && t.completed) return false;
    if (status === 'completed' && !t.completed) return false;
    if (filters?.category && t.category.toLowerCase() !== filters.category.toLowerCase()) return false;
    if (filters?.dueDate && t.dueDate !== filters.dueDate) return false;
    return true;
  });
}

export function applyAddTask(
  userDoc: UserDoc,
  input: { title: string; category?: string; dueDate?: string; priority?: TaskPriority },
  now: Date = new Date()
): { tasks: Task[]; created: Task } {
  const existing = Array.isArray(userDoc.tasks) ? userDoc.tasks : [];
  const created: Task = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim(),
    category: (input.category || 'General').trim(),
    dueDate: input.dueDate ?? dateKey(now),
    priority: input.priority ?? 'medium',
    completed: false,
    createdAt: now.toISOString(),
  };
  return { tasks: [created, ...existing], created };
}

export function applyUpdateTask(
  userDoc: UserDoc,
  input: { id: string; title?: string; category?: string; dueDate?: string; priority?: TaskPriority }
): { tasks: Task[]; updated: Task | null } {
  const existing = Array.isArray(userDoc.tasks) ? userDoc.tasks : [];
  let updated: Task | null = null;
  const tasks = existing.map((task) => {
    if (task.id !== input.id) return task;
    updated = {
      ...task,
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.category !== undefined ? { category: input.category.trim() } : {}),
      ...(input.dueDate !== undefined ? { dueDate: input.dueDate } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
    };
    return updated;
  });
  return { tasks, updated };
}

export function applyCompleteTask(
  userDoc: UserDoc,
  input: { id: string; completed?: boolean },
  now: Date = new Date()
): { tasks: Task[]; updated: Task | null } {
  const existing = Array.isArray(userDoc.tasks) ? userDoc.tasks : [];
  const nextCompleted = input.completed ?? true;
  let updated: Task | null = null;
  const tasks = existing.map((task) => {
    if (task.id !== input.id) return task;
    const nextTask: Task = {
      ...task,
      completed: nextCompleted,
    };
    if (nextCompleted) {
      nextTask.completedAt = now.toISOString();
    } else {
      delete nextTask.completedAt;
    }
    updated = nextTask;
    return nextTask;
  });
  return { tasks, updated };
}

export function applyDeleteTask(
  userDoc: UserDoc,
  id: string
): { tasks: Task[]; deleted: Task | null } {
  const existing = Array.isArray(userDoc.tasks) ? userDoc.tasks : [];
  const deleted = existing.find((t) => t.id === id) ?? null;
  const tasks = deleted ? existing.filter((t) => t.id !== id) : existing;
  return { tasks, deleted };
}

export function applyAddHabit(
  userDoc: UserDoc,
  input: {
    title: string;
    category?: string;
    targetDays?: number[];
    durationValue?: number;
    durationUnit?: Habit['durationUnit'];
  },
  now: Date = new Date()
): { habits: Habit[]; created: Habit } {
  const existing = Array.isArray(userDoc.habits) ? userDoc.habits : [];
  const created: Habit = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim(),
    category: (input.category || 'General').trim(),
    targetDays:
      Array.isArray(input.targetDays) && input.targetDays.length > 0
        ? input.targetDays
        : [0, 1, 2, 3, 4, 5, 6],
    durationValue: input.durationValue ?? 15,
    durationUnit: input.durationUnit ?? 'mins',
    currentStreak: 0,
    completedDates: [],
    timeSpentToday: 0,
    createdAt: now.toISOString(),
  };
  return { habits: [created, ...existing], created };
}

export function applyFoldHabit(
  userDoc: UserDoc,
  input: { id: string; completed?: boolean; date?: string },
  now: Date = new Date()
): { habits: Habit[]; updated: Habit | null } {
  const existing = Array.isArray(userDoc.habits) ? userDoc.habits : [];
  const targetDate = input.date || dateKey(now);
  const nextCompleted = input.completed ?? true;
  let updated: Habit | null = null;

  const habits = existing.map((habit) => {
    if (habit.id !== input.id) return habit;
    const prevDates = Array.isArray(habit.completedDates) ? habit.completedDates : [];
    const nextDates = nextCompleted
      ? Array.from(new Set([...prevDates, targetDate]))
      : prevDates.filter((d) => d !== targetDate);

    // Agent folds deliberately leave lastRewardedDate and XP untouched.
    updated = {
      ...habit,
      completedDates: nextDates,
      currentStreak: computeStreak(nextDates, now),
      lastCompletedDate: nextCompleted ? targetDate : habit.lastCompletedDate,
    };
    return updated;
  });

  return { habits, updated };
}

export function applyDeleteHabit(
  userDoc: UserDoc,
  id: string
): { habits: Habit[]; deleted: Habit | null } {
  const existing = Array.isArray(userDoc.habits) ? userDoc.habits : [];
  const deleted = existing.find((h) => h.id === id) ?? null;
  const habits = deleted ? existing.filter((h) => h.id !== id) : existing;
  return { habits, deleted };
}

export function buildFinanceSummary(userDoc: UserDoc, now: Date = new Date()) {
  const f = (userDoc.financeData || {}) as Partial<FinanceData>;
  const expenses = Array.isArray(f.expenses) ? f.expenses : [];
  const cycle = computeCycleDetails(f.startingDate, now);
  const totalSpent = expenses
    .filter((e) => e.type !== 'income')
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const monthlyIncome = Number(f.monthlyIncome) || 0;
  const visaBalance = f.visaBalance !== undefined && f.visaBalance !== null ? Number(f.visaBalance) : null;
  const walletBalance = f.walletBalance !== undefined && f.walletBalance !== null ? Number(f.walletBalance) : null;
  const remainingBalance =
    visaBalance !== null || walletBalance !== null
      ? (visaBalance || 0) + (walletBalance || 0)
      : Math.max(0, monthlyIncome - totalSpent);

  return {
    currency: f.currency || 'EGP',
    monthlyIncome,
    dailyBudget: Number(f.dailyBudget) || 0,
    totalSpent,
    remainingBalance,
    visaBalance: visaBalance ?? 0,
    walletBalance: walletBalance ?? 0,
    savingsBalance: Number(f.savingsBalance) || 0,
    activeGoal: f.activeGoal ?? null,
    cycleRange: cycle.formattedRange,
    remainingDaysInCycle: cycle.remainingDays,
    categories: Array.isArray(f.categories) ? f.categories : [],
    expenseCount: expenses.length,
  };
}

export function applyAddExpense(
  userDoc: UserDoc,
  input: {
    name: string;
    amount: number;
    category: string;
    date?: string;
    description?: string;
    type?: 'expense' | 'income';
    paymentMethod?: 'visa' | 'wallet';
    isEssential?: boolean;
  },
  now: Date = new Date()
): { financeData: FinanceData; created: Expense } {
  const prev = (userDoc.financeData || {}) as Partial<FinanceData>;
  const prevExpenses = Array.isArray(prev.expenses) ? prev.expenses : [];
  const entryType = input.type ?? 'expense';
  const method = input.paymentMethod ?? 'wallet';

  const created: Expense = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    amount: Number(input.amount),
    category: input.category.trim(),
    date: input.date || dateKey(now),
    ...(input.description ? { description: input.description.trim() } : {}),
    type: entryType,
    paymentMethod: method,
    ...(input.isEssential !== undefined ? { isEssential: input.isEssential } : {}),
  };

  let visaBalance = Number(prev.visaBalance ?? 0);
  let walletBalance = Number(prev.walletBalance ?? 0);
  const delta = entryType === 'income' ? created.amount : -created.amount;
  if (method === 'visa') {
    visaBalance = Math.max(0, visaBalance + delta);
  } else {
    walletBalance = Math.max(0, walletBalance + delta);
  }

  const cycle = computeCycleDetails(prev.startingDate, now);
  const pool = (prev.visaIncluded !== false ? visaBalance : 0) + walletBalance;
  const nextDailyBudget = cycle.remainingDays > 0 ? Math.max(0, pool / cycle.remainingDays) : 0;

  const financeData: FinanceData = {
    monthYear: prev.monthYear || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
    startingDate: prev.startingDate || dateKey(new Date(now.getFullYear(), now.getMonth(), 1)),
    monthlyIncome: Number(prev.monthlyIncome) || 0,
    dailyBudget: Number.isFinite(nextDailyBudget) ? nextDailyBudget : Number(prev.dailyBudget) || 0,
    expenses: [created, ...prevExpenses],
    xpBonusClaimedDates: prev.xpBonusClaimedDates || {},
    categories: Array.isArray(prev.categories) ? prev.categories : [],
    currency: prev.currency || 'EGP',
    savingsBalance: Number(prev.savingsBalance) || 0,
    savingsGoals: Array.isArray(prev.savingsGoals) ? prev.savingsGoals : [],
    activeGoal: prev.activeGoal ?? null,
    essentialCategories: prev.essentialCategories || {},
    itemPreferences: prev.itemPreferences || {},
    lastClaimedBonusDate: prev.lastClaimedBonusDate || '',
    visaBalance,
    walletBalance,
    visaIncluded: prev.visaIncluded !== undefined ? prev.visaIncluded : true,
    visaAllocation: prev.visaAllocation ?? visaBalance,
    walletAllocation: prev.walletAllocation ?? walletBalance,
  };

  return { financeData, created };
}

export function applyDeleteExpense(
  userDoc: UserDoc,
  id: string,
  now: Date = new Date()
): { financeData: FinanceData | null; deleted: Expense | null } {
  const prev = userDoc.financeData;
  if (!prev || !Array.isArray(prev.expenses)) {
    return { financeData: null, deleted: null };
  }
  const deleted = prev.expenses.find((e) => e.id === id) ?? null;
  if (!deleted) return { financeData: null, deleted: null };

  const expenses = prev.expenses.filter((e) => e.id !== id);
  let visaBalance = Number(prev.visaBalance ?? 0);
  let walletBalance = Number(prev.walletBalance ?? 0);
  const reverseDelta = deleted.type === 'income' ? -deleted.amount : deleted.amount;
  if (deleted.paymentMethod === 'visa') {
    visaBalance = Math.max(0, visaBalance + reverseDelta);
  } else {
    walletBalance = Math.max(0, walletBalance + reverseDelta);
  }

  const cycle = computeCycleDetails(prev.startingDate, now);
  const pool = (prev.visaIncluded !== false ? visaBalance : 0) + walletBalance;
  const dailyBudget = cycle.remainingDays > 0 ? Math.max(0, pool / cycle.remainingDays) : 0;

  return {
    financeData: {
      ...prev,
      expenses,
      visaBalance,
      walletBalance,
      dailyBudget,
    },
    deleted,
  };
}

export function applyTogglePlaylistVideo(
  userDoc: UserDoc,
  input: { playlistId: string; videoId: string; completed?: boolean }
): { playlists: Playlist[]; updatedVideo: { playlistId: string; videoId: string; title: string; completed: boolean } | null } {
  const existing = Array.isArray(userDoc.playlists) ? userDoc.playlists : [];
  let updatedVideo: { playlistId: string; videoId: string; title: string; completed: boolean } | null = null;

  const playlists = existing.map((pl) => {
    if (pl.id !== input.playlistId) return pl;
    const videos = (Array.isArray(pl.videos) ? pl.videos : []).map((video) => {
      if (video.id !== input.videoId) return video;
      const nextCompleted = input.completed ?? !video.completed;
      updatedVideo = {
        playlistId: pl.id,
        videoId: video.id,
        title: video.title,
        completed: nextCompleted,
      };
      return { ...video, completed: nextCompleted };
    });
    return { ...pl, videos };
  });

  return { playlists, updatedVideo };
}

export function buildBountiesSummary(userDoc: UserDoc, now: Date = new Date()) {
  const today = dateKey(now);
  const habits = Array.isArray(userDoc.habits) ? userDoc.habits : [];
  const tasks = Array.isArray(userDoc.tasks) ? userDoc.tasks : [];
  const habitsCompletedToday = habits.filter(
    (h) => Array.isArray(h.completedDates) && h.completedDates.includes(today)
  ).length;
  const tasksCompletedToday = tasks.filter(
    (t) => t.completed && typeof t.completedAt === 'string' && t.completedAt.startsWith(today)
  ).length;
  const pomodorosCompletedToday =
    userDoc.pomodoroStats?.lastSessionDate === today ? userDoc.pomodoroStats.sessionsToday || 0 : 0;

  return {
    date: today,
    progressToday: {
      habitsCompletedToday,
      tasksCompletedToday,
      pomodorosCompletedToday,
    },
    note: 'Claiming bounties awards XP and must be done directly by the user in the Mornigami UI.',
  };
}

export function buildTodaySummary(userDoc: UserDoc, now: Date = new Date()) {
  const today = dateKey(now);
  const weekday = now.getDay();
  const habits = Array.isArray(userDoc.habits) ? userDoc.habits : [];
  const scheduledHabits = habits.filter(
    (h) => Array.isArray(h.targetDays) && h.targetDays.includes(weekday)
  );
  const foldedToday = scheduledHabits.filter(
    (h) => Array.isArray(h.completedDates) && h.completedDates.includes(today)
  ).length;

  const tasks = Array.isArray(userDoc.tasks) ? userDoc.tasks : [];
  const pendingTasks = tasks.filter((t) => !t.completed);
  const dueToday = pendingTasks.filter((t) => t.dueDate === today).length;
  const overdue = pendingTasks.filter((t) => t.dueDate && t.dueDate < today).length;

  const finance = buildFinanceSummary(userDoc, now);
  const bounties = buildBountiesSummary(userDoc, now);

  return {
    date: today,
    displayName: userDoc.displayName || '',
    gamification: {
      level: userDoc.userLevel ?? 1,
      xp: userDoc.userXP ?? 0,
      points: userDoc.points ?? 0,
    },
    habits: {
      foldedToday,
      scheduledToday: scheduledHabits.length,
      totalHabits: habits.length,
    },
    tasks: {
      pendingCount: pendingTasks.length,
      dueTodayCount: dueToday,
      overdueCount: overdue,
      nextUp: pendingTasks.slice(0, 5).map((t) => ({
        id: t.id,
        title: t.title,
        dueDate: t.dueDate,
        priority: t.priority || 'medium',
        category: t.category,
      })),
    },
    finance: {
      currency: finance.currency,
      dailyBudget: Math.round(finance.dailyBudget),
      remainingDaysInCycle: finance.remainingDaysInCycle,
      cycleRange: finance.cycleRange,
    },
    bounties: bounties.progressToday,
  };
}
