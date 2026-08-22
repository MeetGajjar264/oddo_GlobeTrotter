import { Router } from 'express';
import validate from '../middleware/validate.js';
import { updateExpense, deleteExpense } from '../controllers/expenseController.js';
import { updateExpenseSchema } from '../validators/expense.validator.js';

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
router.put('/:id', validate(updateExpenseSchema), updateExpense);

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
router.delete('/:id', deleteExpense);

export default router;
