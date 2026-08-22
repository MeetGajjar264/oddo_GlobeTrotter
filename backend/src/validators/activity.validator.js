import { z } from 'zod';

export const listActivitiesSchema = z.object({
  query: z.object({
    cityId: z.string().uuid().optional(),
    category: z.string().optional(),
  }),
});

export const createActivitySchema = z.object({
  body: z.object({
    cityId: z.string().uuid(),
    name: z.string().min(1),
    description: z.string().optional().nullable(),
    category: z.string().min(1),
    durationMin: z.number().int().optional().nullable(),
    estimatedCost: z.number().optional().nullable(),
    currency: z.string().optional().nullable(),
    imageUrl: z.string().url().optional().nullable(),
  }),
});
