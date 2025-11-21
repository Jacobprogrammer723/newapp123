import OpenAI from "openai";
import { logger } from "@/infrastructure/logging";

export class EmbeddingService {
  private client: OpenAI;
  private readonly model = "text-embedding-3-small";
  private readonly dimension = 1536;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY environment variable is required");
    }
    this.client = new OpenAI({ apiKey });
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await this.client.embeddings.create({
        model: this.model,
        input: text.slice(0, 8000), // Limit text length
      });

      return response.data[0].embedding;
    } catch (error) {
      logger.error({ error, text: text.slice(0, 100) }, "Failed to generate embedding");
      throw error;
    }
  }

  async generateBatchEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      // OpenAI supports up to 2048 inputs per batch
      const batchSize = 100;
      const batches: string[][] = [];
      
      for (let i = 0; i < texts.length; i += batchSize) {
        batches.push(texts.slice(i, i + batchSize));
      }

      const allEmbeddings: number[][] = [];

      for (const batch of batches) {
        const response = await this.client.embeddings.create({
          model: this.model,
          input: batch.map(text => text.slice(0, 8000)),
        });

        allEmbeddings.push(...response.data.map(item => item.embedding));
      }

      return allEmbeddings;
    } catch (error) {
      logger.error({ error, count: texts.length }, "Failed to generate batch embeddings");
      throw error;
    }
  }

  getDimension(): number {
    return this.dimension;
  }
}

export const embeddingService = new EmbeddingService();


