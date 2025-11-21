import { z } from "zod";

export const createDeckSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  icon: z.string().max(50).optional(),
  isPublic: z.boolean().default(false),
});

export const updateDeckSchema = createDeckSchema.partial();

export const deckIdSchema = z.object({
  id: z.string().cuid(),
});

export type CreateDeckInput = z.infer<typeof createDeckSchema>;
export type UpdateDeckInput = z.infer<typeof updateDeckSchema>;
export type DeckIdInput = z.infer<typeof deckIdSchema>;


