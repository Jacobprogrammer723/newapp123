import { z } from "zod";

export const searchSchema = z.object({
  query: z.string().min(1).max(500),
  deckId: z.string().cuid().optional(),
  limit: z.number().int().min(1).max(100).default(10),
});

export const batchReviewSchema = z.object({
  reviews: z.array(z.object({
    cardId: z.string().cuid(),
    quality: z.number().int().min(0).max(5),
    timeSpent: z.number().int().min(0),
  })).min(1).max(100),
});

export type SearchInput = z.infer<typeof searchSchema>;
export type BatchReviewInput = z.infer<typeof batchReviewSchema>;


