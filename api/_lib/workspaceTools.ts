import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { Firestore } from 'firebase-admin/firestore';
import { z } from 'zod';
import type { UserDoc } from '../../src/types/index.js';
import {
  applyAddExpense,
  applyAddHabit,
  applyAddTask,
  applyCompleteTask,
  applyDeleteExpense,
  applyDeleteHabit,
  applyDeleteTask,
  applyFoldHabit,
  applyTogglePlaylistVideo,
  applyUpdateTask,
  buildBountiesSummary,
  buildFinanceSummary,
  buildTodaySummary,
  listTasks,
} from './workspaceOps.js';

export interface WorkspaceToolContext {
  uid: string;
  allowDelete: boolean;
  db: Firestore;
}

const jsonResult = (data: unknown) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
});

const errorResult = (message: string) => ({
  isError: true,
  content: [{ type: 'text' as const, text: message }],
});

async function readUserDoc(db: Firestore, uid: string): Promise<UserDoc> {
  const snap = await db.collection('users').doc(uid).get();
  if (!snap.exists) {
    throw new Error('User document not found.');
  }
  return snap.data() as UserDoc;
}

export function registerWorkspaceTools(server: McpServer, ctx: WorkspaceToolContext): void {
  const { uid, allowDelete, db } = ctx;
  const userRef = () => db.collection('users').doc(uid);

  // 1. Overview
  server.tool(
    'get_today_summary',
    'Get a full snapshot of the user\'s Mornigami workspace today: habits folded, pending/overdue tasks, finance daily budget, bounties progress, and level/XP/Points.',
    {},
    async () => {
      const userDoc = await readUserDoc(db, uid);
      return jsonResult(buildTodaySummary(userDoc));
    }
  );

  // 2. To-Do Tasks
  server.tool(
    'list_tasks',
    'List To-Do tasks in Mornigami, optionally filtered by status, category, or dueDate (YYYY-MM-DD).',
    {
      status: z.enum(['all', 'pending', 'completed']).optional().default('all'),
      category: z.string().optional(),
      dueDate: z.string().optional(),
    },
    async ({ status, category, dueDate }) => {
      const userDoc = await readUserDoc(db, uid);
      const tasks = listTasks(userDoc, { status, category, dueDate });
      return jsonResult({ count: tasks.length, tasks });
    }
  );

  server.tool(
    'add_task',
    'Create a new To-Do task in Mornigami.',
    {
      title: z.string().min(1).max(200),
      category: z.string().max(60).optional(),
      dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD').optional(),
      priority: z.enum(['low', 'medium', 'high']).optional(),
    },
    async (input) => {
      const created = await db.runTransaction(async (tx) => {
        const snap = await tx.get(userRef());
        const doc = (snap.exists ? snap.data() : {}) as UserDoc;
        const result = applyAddTask(doc, input);
        tx.set(userRef(), { tasks: result.tasks }, { merge: true });
        return result.created;
      });
      return jsonResult({ created });
    }
  );

  server.tool(
    'update_task',
    'Update an existing To-Do task\'s title, category, dueDate (YYYY-MM-DD), or priority.',
    {
      id: z.string().min(1),
      title: z.string().min(1).max(200).optional(),
      category: z.string().max(60).optional(),
      dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD').optional(),
      priority: z.enum(['low', 'medium', 'high']).optional(),
    },
    async (input) => {
      const updated = await db.runTransaction(async (tx) => {
        const snap = await tx.get(userRef());
        const doc = (snap.exists ? snap.data() : {}) as UserDoc;
        const result = applyUpdateTask(doc, input);
        if (!result.updated) return null;
        tx.set(userRef(), { tasks: result.tasks }, { merge: true });
        return result.updated;
      });
      if (!updated) return errorResult(`Task not found: ${input.id}`);
      return jsonResult({ updated });
    }
  );

  server.tool(
    'complete_task',
    'Mark a To-Do task as completed (or reopen it with completed: false). Does not award XP when performed by an agent.',
    {
      id: z.string().min(1),
      completed: z.boolean().optional().default(true),
    },
    async ({ id, completed }) => {
      const updated = await db.runTransaction(async (tx) => {
        const snap = await tx.get(userRef());
        const doc = (snap.exists ? snap.data() : {}) as UserDoc;
        const result = applyCompleteTask(doc, { id, completed });
        if (!result.updated) return null;
        tx.set(userRef(), { tasks: result.tasks }, { merge: true });
        return result.updated;
      });
      if (!updated) return errorResult(`Task not found: ${id}`);
      return jsonResult({ updated, xpAwarded: 0 });
    }
  );

  server.tool(
    'delete_task',
    'Delete a To-Do task by id. Requires an MCP key with delete permissions enabled.',
    {
      id: z.string().min(1),
    },
    async ({ id }) => {
      if (!allowDelete) {
        return errorResult(
          'Delete actions are disabled for this MCP API key. Enable "Allow delete actions" in Mornigami Settings when creating a key.'
        );
      }
      const deleted = await db.runTransaction(async (tx) => {
        const snap = await tx.get(userRef());
        const doc = (snap.exists ? snap.data() : {}) as UserDoc;
        const result = applyDeleteTask(doc, id);
        if (!result.deleted) return null;
        tx.set(userRef(), { tasks: result.tasks }, { merge: true });
        return result.deleted;
      });
      if (!deleted) return errorResult(`Task not found: ${id}`);
      return jsonResult({ deleted });
    }
  );

  // 3. Habits
  server.tool(
    'list_habits',
    'List all habits in Mornigami with their target days, streaks, and completedDates.',
    {},
    async () => {
      const userDoc = await readUserDoc(db, uid);
      const habits = Array.isArray(userDoc.habits) ? userDoc.habits : [];
      return jsonResult({ count: habits.length, habits });
    }
  );

  server.tool(
    'add_habit',
    'Create a new habit in Mornigami.',
    {
      title: z.string().min(1).max(160),
      category: z.string().max(60).optional(),
      targetDays: z.array(z.number().int().min(0).max(6)).optional(),
      durationValue: z.number().positive().optional(),
      durationUnit: z.enum(['mins', 'hours', 'times', 'pages']).optional(),
    },
    async (input) => {
      const created = await db.runTransaction(async (tx) => {
        const snap = await tx.get(userRef());
        const doc = (snap.exists ? snap.data() : {}) as UserDoc;
        const result = applyAddHabit(doc, input);
        tx.set(userRef(), { habits: result.habits }, { merge: true });
        return result.created;
      });
      return jsonResult({ created });
    }
  );

  server.tool(
    'fold_habit',
    'Mark a habit completed (or undone with completed: false) for today or a specified YYYY-MM-DD date. Does not award XP when performed by an agent.',
    {
      id: z.string().min(1),
      completed: z.boolean().optional().default(true),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD').optional(),
    },
    async ({ id, completed, date }) => {
      const updated = await db.runTransaction(async (tx) => {
        const snap = await tx.get(userRef());
        const doc = (snap.exists ? snap.data() : {}) as UserDoc;
        const result = applyFoldHabit(doc, { id, completed, date });
        if (!result.updated) return null;
        tx.set(userRef(), { habits: result.habits }, { merge: true });
        return result.updated;
      });
      if (!updated) return errorResult(`Habit not found: ${id}`);
      return jsonResult({ updated, xpAwarded: 0 });
    }
  );

  server.tool(
    'delete_habit',
    'Delete a habit by id. Requires an MCP key with delete permissions enabled.',
    {
      id: z.string().min(1),
    },
    async ({ id }) => {
      if (!allowDelete) {
        return errorResult(
          'Delete actions are disabled for this MCP API key. Enable "Allow delete actions" in Mornigami Settings when creating a key.'
        );
      }
      const deleted = await db.runTransaction(async (tx) => {
        const snap = await tx.get(userRef());
        const doc = (snap.exists ? snap.data() : {}) as UserDoc;
        const result = applyDeleteHabit(doc, id);
        if (!result.deleted) return null;
        tx.set(userRef(), { habits: result.habits }, { merge: true });
        return result.deleted;
      });
      if (!deleted) return errorResult(`Habit not found: ${id}`);
      return jsonResult({ deleted });
    }
  );

  // 4. Bounties
  server.tool(
    'list_bounties',
    'Read today\'s daily bounty progress counters (habits, tasks, and pomodoro sessions completed today).',
    {},
    async () => {
      const userDoc = await readUserDoc(db, uid);
      return jsonResult(buildBountiesSummary(userDoc));
    }
  );

  // 5. Finance
  server.tool(
    'get_finance_summary',
    'Get current Mornigami finance summary: cycle range, remaining days, monthly income, daily budget, remaining balances, savings, and active goal.',
    {},
    async () => {
      const userDoc = await readUserDoc(db, uid);
      return jsonResult(buildFinanceSummary(userDoc));
    }
  );

  server.tool(
    'list_expenses',
    'List logged expenses/income items in Mornigami, optionally filtered by category and limited.',
    {
      category: z.string().optional(),
      limit: z.number().int().min(1).max(200).optional().default(30),
    },
    async ({ category, limit }) => {
      const userDoc = await readUserDoc(db, uid);
      const raw = Array.isArray(userDoc.financeData?.expenses) ? userDoc.financeData.expenses : [];
      const filtered = category
        ? raw.filter((e) => e.category.toLowerCase() === category.toLowerCase())
        : raw;
      const items = filtered.slice(0, limit);
      return jsonResult({ total: filtered.length, returned: items.length, expenses: items });
    }
  );

  server.tool(
    'add_expense',
    'Log a new expense (or income entry) in Mornigami and update account balance and daily budget.',
    {
      name: z.string().min(1).max(160),
      amount: z.number().positive(),
      category: z.string().min(1).max(80),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD').optional(),
      description: z.string().max(300).optional(),
      type: z.enum(['expense', 'income']).optional().default('expense'),
      paymentMethod: z.enum(['visa', 'wallet']).optional().default('wallet'),
      isEssential: z.boolean().optional(),
    },
    async (input) => {
      const result = await db.runTransaction(async (tx) => {
        const snap = await tx.get(userRef());
        const doc = (snap.exists ? snap.data() : {}) as UserDoc;
        const applied = applyAddExpense(doc, input);
        tx.set(userRef(), { financeData: applied.financeData }, { merge: true });
        return {
          created: applied.created,
          dailyBudget: Math.round(applied.financeData.dailyBudget),
        };
      });
      return jsonResult(result);
    }
  );

  server.tool(
    'delete_expense',
    'Delete a logged expense by id. Requires an MCP key with delete permissions enabled.',
    {
      id: z.string().min(1),
    },
    async ({ id }) => {
      if (!allowDelete) {
        return errorResult(
          'Delete actions are disabled for this MCP API key. Enable "Allow delete actions" in Mornigami Settings when creating a key.'
        );
      }
      const deleted = await db.runTransaction(async (tx) => {
        const snap = await tx.get(userRef());
        const doc = (snap.exists ? snap.data() : {}) as UserDoc;
        const result = applyDeleteExpense(doc, id);
        if (!result.deleted || !result.financeData) return null;
        tx.set(userRef(), { financeData: result.financeData }, { merge: true });
        return result.deleted;
      });
      if (!deleted) return errorResult(`Expense not found: ${id}`);
      return jsonResult({ deleted });
    }
  );

  // 6. Playlists
  server.tool(
    'list_playlists',
    'List course/study playlists and their videos with completion status.',
    {},
    async () => {
      const userDoc = await readUserDoc(db, uid);
      const playlists = (Array.isArray(userDoc.playlists) ? userDoc.playlists : []).map((pl) => {
        const videos = Array.isArray(pl.videos) ? pl.videos : [];
        return {
          id: pl.id,
          title: pl.title,
          channel: pl.channel,
          speed: pl.speed ?? 1,
          completedCount: videos.filter((v) => v.completed).length,
          totalVideos: videos.length,
          videos: videos.map((v) => ({
            id: v.id,
            title: v.title,
            completed: v.completed,
            durationSeconds: v.durationSeconds,
          })),
        };
      });
      return jsonResult({ count: playlists.length, playlists });
    }
  );

  server.tool(
    'toggle_playlist_video',
    'Mark a playlist video as completed (or unwatched). Does not award XP when performed by an agent.',
    {
      playlistId: z.string().min(1),
      videoId: z.string().min(1),
      completed: z.boolean().optional(),
    },
    async ({ playlistId, videoId, completed }) => {
      const updated = await db.runTransaction(async (tx) => {
        const snap = await tx.get(userRef());
        const doc = (snap.exists ? snap.data() : {}) as UserDoc;
        const result = applyTogglePlaylistVideo(doc, { playlistId, videoId, completed });
        if (!result.updatedVideo) return null;
        tx.set(userRef(), { playlists: result.playlists }, { merge: true });
        return result.updatedVideo;
      });
      if (!updated) return errorResult(`Playlist or video not found: ${playlistId}/${videoId}`);
      return jsonResult({ updated, xpAwarded: 0 });
    }
  );
}
