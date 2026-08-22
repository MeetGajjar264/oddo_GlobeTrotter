import { z } from 'zod';

export const createTripSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    description: z.string().optional().nullable(),
    coverPhoto: z.string().optional().nullable(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    budget: z.number().optional().nullable(),
    currency: z.string().optional(),
  }),
});

export const updateTripSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    description: z.string().optional().nullable(),
    coverPhoto: z.string().optional().nullable(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    budget: z.number().optional().nullable(),
    currency: z.string().optional(),
    status: z.enum(['DRAFT', 'UPCOMING', 'ONGOING', 'COMPLETED']).optional(),
    visibility: z.enum(['PRIVATE', 'PUBLIC']).optional(),
  }),
});

export const addMemberSchema = z.object({
  body: z.object({
    email: z.string().email(),
    role: z.enum(['EDITOR', 'VIEWER']),
  }),
});

export const updateMemberRoleSchema = z.object({
  body: z.object({
    role: z.enum(['OWNER', 'EDITOR', 'VIEWER']),
  }),
});

export const addStopSchema = z.object({
  body: z.object({
    cityId: z.string().uuid(),
    position: z.number().int(),
    arrivalDate: z.coerce.date(),
    departureDate: z.coerce.date(),
    notes: z.string().optional().nullable(),
  }),
});

export const addSegmentSchema = z.object({
  body: z.object({
    fromStopId: z.string().uuid(),
    toStopId: z.string().uuid(),
    transportType: z.enum(['FLIGHT', 'TRAIN', 'BUS', 'CAR', 'FERRY', 'OTHER']).optional(),
    departureAt: z.coerce.date().optional().nullable(),
    arrivalAt: z.coerce.date().optional().nullable(),
    estimatedCost: z.number().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});

export const addExpenseSchema = z.object({
  body: z.object({
    itineraryActivityId: z.string().uuid().optional().nullable(),
    category: z.string().min(1),
    status: z.enum(['ESTIMATED', 'PAID']).optional(),
    title: z.string().min(1),
    amount: z.number(),
    currency: z.string().optional(),
    expenseDate: z.coerce.date().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});
