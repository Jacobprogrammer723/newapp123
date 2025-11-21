import { z } from "zod";

export const createCardSchema = z.object({
  deckId: z.string().cuid(),
  front: z.string().min(1).max(10000),
  back: z.string().min(1).max(10000),
  tags: z.array(z.string().max(50)).default([]),
});

export const updateCardSchema = z.object({
  front: z.string().min(1).max(10000).optional(),
  back: z.string().min(1).max(10000).optional(),
  tags: z.array(z.string().max(50)).optional(),
  difficulty: z.number().min(0).max(5).optional(),
});

export const cardIdSchema = z.object({
  id: z.string().cuid(),
});

export const reviewCardSchema = z.object({
  cardId: z.string().cuid(),
  quality: z.number().int().min(0).max(5),
  timeSpent: z.number().int().min(0).default(0),
});

export type CreateCardInput = z.infer<typeof createCardSchema>;
export type UpdateCardInput = z.infer<typeof updateCardSchema>;
export type CardIdInput = z.infer<typeof cardIdSchema>;
export type ReviewCardInput = z.infer<typeof reviewCardSchema>;


