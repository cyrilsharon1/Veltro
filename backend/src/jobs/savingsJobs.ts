import mongoose from 'mongoose';
import { SavingsGoal } from '../models/SavingsGoal';
import { execute } from '../services/transactionService';
import { postEntries } from '../services/ledgerService';
import { notify } from '../services/notificationService';
import { ApiError } from '../utils/ApiError';

const MINUTE = 60 * 1000;
const inFlight = new Set<string>();

function nextDue(anchor: Date, frequency: 'daily' | 'weekly' | 'monthly') {
  const due = new Date(anchor);
  if (frequency === 'daily') due.setUTCDate(due.getUTCDate() + 1);
  else if (frequency === 'weekly') due.setUTCDate(due.getUTCDate() + 7);
  else {
    const day = due.getUTCDate();
    due.setUTCDate(1);
    due.setUTCMonth(due.getUTCMonth() + 1);
    const lastDay = new Date(Date.UTC(due.getUTCFullYear(), due.getUTCMonth() + 1, 0)).getUTCDate();
    due.setUTCDate(Math.min(day, lastDay));
  }
  return due;
}

function isExpectedRetry(error: unknown) {
  return error instanceof ApiError && ['INSUFFICIENT_BALANCE', 'WALLET_FROZEN', 'SAVINGS_RULE_CHANGED'].includes(error.code);
}

async function runGoal(goalId: string) {
  if (inFlight.has(goalId)) return;
  inFlight.add(goalId);
  try {
    const goal = await SavingsGoal.findById(goalId);
    const rule = goal?.automaticRule;
    if (!goal || goal.status !== 'active' || !rule?.enabled || rule.amount <= 0) return;

    const anchor = rule.lastRunAt ?? goal.createdAt;
    if (!anchor || nextDue(anchor, rule.frequency).getTime() > Date.now()) return;
    const scheduledAt = nextDue(anchor, rule.frequency);
    const userId = String(goal.user);
    const idempotencyKey = `auto-savings:${goal.id}:${scheduledAt.toISOString()}`;

    await execute({
      userId,
      key: idempotencyKey,
      prefix: 'ASV',
      type: 'savings_goal_contribution',
      category: 'savings',
      direction: 'out',
      amount: Math.min(rule.amount, Math.max(0, goal.targetAmount - goal.savedAmount)),
      description: `Automatic contribution to ${goal.name}`,
    }, async (session, reference) => {
      const current = await SavingsGoal.findById(goalId).session(session);
      const currentRule = current?.automaticRule;
      if (!current || current.status !== 'active' || !currentRule?.enabled || currentRule.amount <= 0) {
        throw new ApiError(409, 'SAVINGS_RULE_CHANGED', 'Savings rule is no longer active');
      }
      const currentAnchor = currentRule.lastRunAt ?? current.createdAt;
      if (!currentAnchor || currentAnchor.getTime() !== anchor.getTime() || nextDue(currentAnchor, currentRule.frequency).getTime() > Date.now()) {
        throw new ApiError(409, 'SAVINGS_RULE_CHANGED', 'Savings schedule changed while processing');
      }
      const remaining = Math.max(0, current.targetAmount - current.savedAmount);
      const amount = Math.min(currentRule.amount, remaining);
      if (amount <= 0) {
        current.status = 'completed';
        currentRule.enabled = false;
        await current.save({ session });
        throw new ApiError(409, 'SAVINGS_RULE_CHANGED', 'Savings goal is already complete');
      }

      const moved = await postEntries({ user: userId }, { system: 'FEES' }, amount, reference, session);
      current.savedAmount += amount;
      currentRule.lastRunAt = new Date();
      if (current.savedAmount >= current.targetAmount) {
        current.savedAmount = current.targetAmount;
        current.status = 'completed';
        currentRule.enabled = false;
      }
      await current.save({ session });
      await notify(userId, 'Savings goal updated', `An automatic contribution was added to ${current.name}.`, session);
      return { before: moved.fromBalance + amount, after: moved.fromBalance };
    });
  } catch (error) {
    if (!isExpectedRetry(error)) console.error(`Automatic savings contribution failed for goal ${goalId}:`, error);
  } finally {
    inFlight.delete(goalId);
  }
}

async function processDueSavings() {
  const goals = await SavingsGoal.find({
    status: 'active',
    'automaticRule.enabled': true,
    'automaticRule.amount': { $gt: 0 },
    $expr: { $lt: ['$savedAmount', '$targetAmount'] },
  })
    .select('_id');
  await Promise.all(goals.map((goal) => runGoal(String(goal._id))));
}

export const startSavingsJobs = () => {
  let running = false;
  const poll = () => {
    if (running) return;
    running = true;
    void processDueSavings().catch((error) => console.error('Automatic savings scheduler failed:', error)).finally(() => {
      running = false;
    });
  };
  poll();
  return setInterval(poll, MINUTE);
};
