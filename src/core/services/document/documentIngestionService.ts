import { documentRepository, cardRepository, deckRepository } from "@/core/repositories";
import { documentParserService, documentChunkerService } from "../document";
import { aiParserService } from "../ai";
import { embeddingService } from "../ai";
import { cardService } from "../card";
import { logger } from "@/infrastructure/logging";
import { NotFoundError } from "@/infrastructure/errors";

export interface IngestionProgress {
  documentId: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress?: number;
  error?: string;
}

export class DocumentIngestionService {
  async ingestDocument(
    documentId: string,
    buffer: Buffer,
    mimeType: string,
    userId: string,
    deckId?: string
  ): Promise<IngestionProgress> {
    try {
      // Update status to processing
      await documentRepository.update(documentId, { status: "processing" });

      // Parse document
      const parsed = await documentParserService.parse(buffer, mimeType);
      const normalized = documentParserService.normalizeText(parsed.text);

      if (!normalized || normalized.length < 100) {
        throw new Error("Document contains too little text content");
      }

      // Verify deck if provided
      if (deckId) {
        const deck = await deckRepository.findById(deckId, userId);
        if (!deck) {
          throw new NotFoundError("Deck not found");
        }
      }

      // Chunk document
      const deck = deckId ? await deckRepository.findById(deckId, userId) : null;
      const chunks = documentChunkerService.chunkText(normalized, deck?.title);

      // Process chunks and generate cards
      let cardsCreated = 0;
      const batchSize = 5;

      for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);

        // Parse chunks into cards
        for (const chunk of batch) {
          try {
            const parseResult = await aiParserService.parseDocument(chunk.content, {
              deckContext: deck?.title,
              maxCards: 10,
            });

            // Create cards
            for (const cardData of parseResult.cards) {
              if (deckId) {
                await cardService.createCard(userId, {
                  deckId,
                  front: cardData.front,
                  back: cardData.back,
                  tags: cardData.tags || [],
                });
                cardsCreated++;
              }
            }

            // Generate embedding for chunk (optional, for semantic search)
            if (chunk.content.length > 50) {
              try {
                const embedding = await embeddingService.generateEmbedding(chunk.content);
                // Note: Store embedding in chunk once pgvector is set up
                // await documentRepository.updateChunkEmbedding(chunkId, embedding);
              } catch (error) {
                logger.warn({ error, chunkId: chunk.metadata.order }, "Failed to generate embedding");
              }
            }
          } catch (error) {
            logger.error({ error, chunkIndex: i }, "Failed to parse chunk");
          }
        }

        // Update progress
        const progress = Math.min(100, Math.round(((i + batch.length) / chunks.length) * 100));
        await documentRepository.update(documentId, {
          metadata: {
            progress,
            chunksProcessed: i + batch.length,
            totalChunks: chunks.length,
            cardsCreated,
          },
        });
      }

      // Mark as completed
      await documentRepository.update(documentId, {
        status: "completed",
        metadata: {
          cardsCreated,
          chunksProcessed: chunks.length,
        },
      });

      return {
        documentId,
        status: "completed",
        progress: 100,
      };
    } catch (error) {
      logger.error({ error, documentId }, "Document ingestion failed");

      await documentRepository.update(documentId, {
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown error",
      });

      return {
        documentId,
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}

export const documentIngestionService = new DocumentIngestionService();


