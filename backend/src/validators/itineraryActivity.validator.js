import { z } from 'zod';

export const updateItineraryActivitySchema = z.object({
  body: z.object({
    scheduledDate: z.coerce.date().optional().nullable(),
    startTime: z.coerce.date().optional().nullable(),
    endTime: z.coerce.date().optional().nullable(),
    position: z.number().int().optional(),
    estimatedCost: z.number().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});
