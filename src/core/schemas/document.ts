import { z } from "zod";

export const uploadDocumentSchema = z.object({
  deckId: z.string().cuid().optional(),
  filename: z.string().min(1).max(255),
  mimeType: z.enum(["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/markdown", "text/plain"]),
  size: z.number().int().min(1).max(50 * 1024 * 1024), // 50MB max
});

export const documentIdSchema = z.object({
  id: z.string().cuid(),
});

export type UploadDocumentInput = z.infer<typeof uploadDocumentSchema>;
export type DocumentIdInput = z.infer<typeof documentIdSchema>;


