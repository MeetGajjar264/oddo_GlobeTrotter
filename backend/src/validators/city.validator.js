import { z } from 'zod';

export const listCitiesSchema = z.object({
  query: z.object({
    search: z.string().optional(),
    country: z.string().optional(),
    region: z.string().optional(),
  }),
});

export const createCitySchema = z.object({
  body: z.object({
    name: z.string().min(1),
    country: z.string().min(1),
    countryCode: z.string().optional().nullable(),
    region: z.string().optional().nullable(),
    latitude: z.number().optional().nullable(),
    longitude: z.number().optional().nullable(),
    timezone: z.string().optional().nullable(),
    description: z.string().optional().nullable(),
    imageUrl: z.string().url().optional().nullable(),
    costIndex: z.number().optional().nullable(),
  }),
});
