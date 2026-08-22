import { z } from 'zod';

export const createPostSchema = z.object({
  body: z.object({
    tripId: z.string().uuid().optional().nullable(),
    type: z.enum(['TRIP_SHARE', 'QUESTION', 'TIP']),
    title: z.string().optional().nullable(),
    content: z.string().optional().nullable(),
    imageUrl: z.string().url().optional().nullable(),
    isPublic: z.boolean().optional(),
  }),
});

export const addReactionSchema = z.object({
  body: z.object({
    type: z.enum(['LIKE', 'SAVE']),
  }),
});

export const deleteReactionSchema = z.object({
  query: z.object({
    type: z.enum(['LIKE', 'SAVE']),
  }),
});
