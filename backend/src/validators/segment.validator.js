import { z } from 'zod';

export const updateSegmentSchema = z.object({
  body: z.object({
    fromStopId: z.string().uuid().optional(),
    toStopId: z.string().uuid().optional(),
    transportType: z.enum(['FLIGHT', 'TRAIN', 'BUS', 'CAR', 'FERRY', 'OTHER']).optional(),
    departureAt: z.coerce.date().optional().nullable(),
    arrivalAt: z.coerce.date().optional().nullable(),
    estimatedCost: z.number().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});
