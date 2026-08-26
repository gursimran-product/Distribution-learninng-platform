import { z } from 'zod';

/**
 * Content-file schemas. The seed script parses every file in
 * content/courses/ against these before writing anything to Postgres.
 * See ARCHITECTURE.md §6.1–6.2.
 */

const resourceBase = z.object({
  title: z.string().min(1),
  topics: z.array(z.string().min(1)).min(1),
  priority: z.enum(['core', 'supporting']),
});

export const videoResourceSchema = resourceBase.extend({
  kind: z.literal('video'),
  youtubeId: z.string().min(1),
});

export const searchResourceSchema = resourceBase.extend({
  kind: z.literal('search'),
  searchQuery: z.string().min(1),
});

export const resourceSchema = z.discriminatedUnion('kind', [
  videoResourceSchema,
  searchResourceSchema,
]);

export type Resource = z.infer<typeof resourceSchema>;

export const moduleSchema = z.object({
  seq: z.string().regex(/^\d{2}$/),
  sortOrder: z.number().int().positive(),
  name: z.string().min(1),
  summary: z.string().optional(),
  isFree: z.boolean(),
  resources: z.array(resourceSchema).min(1),
});

export type Module = z.infer<typeof moduleSchema>;

export const courseSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  status: z.enum(['live', 'coming_soon']),
  sortOrder: z.number().int().positive(),
  modules: z.array(moduleSchema),
});

export type Course = z.infer<typeof courseSchema>;
