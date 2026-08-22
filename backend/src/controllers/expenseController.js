import prisma from '../lib/prisma.js';
import { getCallerRole } from '../lib/authUtils.js';

export const updateExpense = async (req, res) => {
  const { id } = req.params;
  const expense = await prisma.expense.findUnique({ where: { id } });
  if (!expense) return res.status(404).json({ error: 'Expense not found' });
  const callerRole = await getCallerRole(expense.tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole === 'VIEWER') return res.status(403).json({ error: 'Only owners and editors can edit expenses' });

  const allowed = ['itineraryActivityId', 'category', 'status', 'title', 'amount', 'currency', 'expenseDate', 'notes'];
  const data = {};
  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      if (field === 'expenseDate') data[field] = req.body[field] ? new Date(req.body[field]) : null;
      else data[field] = req.body[field];
    }
  }
  if (Object.keys(data).length === 0) return res.status(400).json({ error: 'No valid fields provided to update' });

  const updated = await prisma.expense.update({ where: { id }, data });
  return res.json({ expense: updated });
};

export const deleteExpense = async (req, res) => {
  const { id } = req.params;
  const expense = await prisma.expense.findUnique({ where: { id } });
  if (!expense) return res.status(404).json({ error: 'Expense not found' });
  const callerRole = await getCallerRole(expense.tripId, req.userId);
  if (!callerRole) return res.status(404).json({ error: 'Trip not found' });
  if (callerRole === 'VIEWER') return res.status(403).json({ error: 'Only owners and editors can delete expenses' });

  await prisma.expense.delete({ where: { id } });
  return res.status(204).send();
};
