import { z } from 'zod';

export const updateStopSchema = z.object({
  body: z.object({
    cityId: z.string().uuid().optional(),
    position: z.number().int().optional(),
    arrivalDate: z.coerce.date().optional(),
    departureDate: z.coerce.date().optional(),
    notes: z.string().optional().nullable(),
  }),
});

export const addItineraryActivitySchema = z.object({
  body: z.object({
    activityId: z.string().uuid(),
    scheduledDate: z.coerce.date().optional().nullable(),
    startTime: z.coerce.date().optional().nullable(),
    endTime: z.coerce.date().optional().nullable(),
    position: z.number().int().optional(),
    estimatedCost: z.number().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});
