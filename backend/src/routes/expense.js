import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { getCallerRole } from '../lib/authUtils.js';

const router = Router();

/**
 * @swagger
 * /expenses/{id}:
 *   put:
 *     summary: Update an expense (OWNER or EDITOR only)
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               itineraryActivityId:
 *                 type: string
 *                 format: uuid
 *               category:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [ESTIMATED, PAID]
 *               title:
 *                 type: string
 *               amount:
 *                 type: number
 *               currency:
 *                 type: string
 *               expenseDate:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Expense updated
 *       400:
 *         description: Invalid fields
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Expense not found
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await prisma.expense.findUnique({ where: { id } });
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const callerRole = await getCallerRole(expense.tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole === 'VIEWER') {
      return res.status(403).json({ error: 'Only owners and editors can edit expenses' });
    }

    const allowed = ['itineraryActivityId', 'category', 'status', 'title', 'amount', 'currency', 'expenseDate', 'notes'];
    const data = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        if (field === 'expenseDate') {
          data[field] = req.body[field] ? new Date(req.body[field]) : null;
        } else {
          data[field] = req.body[field];
        }
      }
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update' });
    }

    const updated = await prisma.expense.update({
      where: { id },
      data,
    });

    return res.json({ expense: updated });
  } catch (err) {
    console.error('Update expense error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /expenses/{id}:
 *   delete:
 *     summary: Delete an expense (OWNER or EDITOR only)
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Expense deleted
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Expense not found
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await prisma.expense.findUnique({ where: { id } });
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const callerRole = await getCallerRole(expense.tripId, req.userId);
    if (!callerRole) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    if (callerRole === 'VIEWER') {
      return res.status(403).json({ error: 'Only owners and editors can delete expenses' });
    }

    await prisma.expense.delete({ where: { id } });

    return res.status(204).send();
  } catch (err) {
    console.error('Delete expense error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
