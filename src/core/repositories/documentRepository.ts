import { prisma } from "@/infrastructure/prisma";
import { Document, Chunk } from "@prisma/client";
import { NotFoundError } from "@/infrastructure/errors";

export interface DocumentWithChunks extends Document {
  chunks: Chunk[];
}

export class DocumentRepository {
  async findById(id: string, userId?: string): Promise<DocumentWithChunks | null> {
    return prisma.document.findFirst({
      where: {
        id,
        ...(userId ? { userId } : {}),
      },
      include: {
        chunks: {
          orderBy: { order: "asc" },
        },
      },
    });
  }

  async findByUserId(userId: string): Promise<Document[]> {
    return prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(data: {
    userId: string;
    deckId?: string;
    filename: string;
    mimeType: string;
    size: number;
    metadata?: Record<string, unknown>;
  }): Promise<Document> {
    return prisma.document.create({ data });
  }

  async update(id: string, data: {
    status?: string;
    error?: string;
    metadata?: Record<string, unknown>;
  }): Promise<Document> {
    return prisma.document.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.document.delete({
      where: { id },
    });
  }

  async createChunk(data: {
    documentId: string;
    content: string;
    order: number;
    topics?: string[];
    metadata?: Record<string, unknown>;
  }): Promise<Chunk> {
    return prisma.chunk.create({
      data: {
        ...data,
        topics: data.topics || [],
      },
    });
  }

  async updateChunkEmbedding(id: string, embedding: number[]): Promise<Chunk> {
    // Note: This requires pgvector extension and proper handling
    // For now, we'll store as JSON and convert when needed
    return prisma.chunk.update({
      where: { id },
      data: {
        embedding: embedding as unknown as never, // Type workaround for vector type
      },
    });
  }

  async findChunksByDocumentId(documentId: string): Promise<Chunk[]> {
    return prisma.chunk.findMany({
      where: { documentId },
      orderBy: { order: "asc" },
    });
  }
}

export const documentRepository = new DocumentRepository();


