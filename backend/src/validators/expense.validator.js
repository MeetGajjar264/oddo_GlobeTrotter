import { z } from 'zod';

export const updateExpenseSchema = z.object({
  body: z.object({
    itineraryActivityId: z.string().uuid().optional().nullable(),
    category: z.string().optional(),
    status: z.enum(['ESTIMATED', 'PAID']).optional(),
    title: z.string().optional(),
    amount: z.number().optional(),
    currency: z.string().optional(),
    expenseDate: z.coerce.date().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});
