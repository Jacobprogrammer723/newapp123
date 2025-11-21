import { prisma } from "@/infrastructure/prisma";
import { embeddingService } from "../ai";
import { logger } from "@/infrastructure/logging";

export interface SearchResult {
  cardId: string;
  front: string;
  back: string;
  score: number;
  deckId: string;
  deckTitle: string;
}

export interface SearchOptions {
  deckId?: string;
  userId?: string;
  limit?: number;
}

export class SearchService {
  /**
   * Hybrid search: semantic (pgvector) + lexical (fuzzy)
   */
  async search(
    query: string,
    options: SearchOptions = {}
  ): Promise<SearchResult[]> {
    const limit = options.limit || 10;

    // Generate embedding for query
    const queryEmbedding = await embeddingService.generateEmbedding(query);

    // Build where clause
    const whereClause: Record<string, unknown> = {};
    if (options.deckId) {
      whereClause.deckId = options.deckId;
    }
    if (options.userId) {
      whereClause.deck = { userId: options.userId };
    }

    try {
      // Semantic search using pgvector
      // Note: This requires pgvector extension and proper vector column
      // For now, we'll use a fuzzy search fallback
      const semanticResults = await this.semanticSearch(
        queryEmbedding,
        whereClause,
        limit
      );

      // Lexical search (fuzzy matching)
      const lexicalResults = await this.lexicalSearch(query, whereClause, limit);

      // Combine and rank results
      return this.hybridRanking(semanticResults, lexicalResults, limit);
    } catch (error) {
      logger.error({ error, query }, "Search failed, falling back to lexical");
      // Fallback to lexical only
      return this.lexicalSearch(query, whereClause, limit);
    }
  }

  private async semanticSearch(
    embedding: number[],
    whereClause: Record<string, unknown>,
    limit: number
  ): Promise<SearchResult[]> {
    // TODO: Implement pgvector search once extension is set up
    // For now, return empty array
    // Example SQL:
    // SELECT *, embedding <=> $1::vector AS distance
    // FROM "Card"
    // WHERE ... AND embedding IS NOT NULL
    // ORDER BY distance
    // LIMIT $2

    return [];
  }

  private async lexicalSearch(
    query: string,
    whereClause: Record<string, unknown>,
    limit: number
  ): Promise<SearchResult[]> {
    const searchTerms = query.toLowerCase().split(/\s+/).filter(t => t.length > 2);

    if (searchTerms.length === 0) {
      return [];
    }

    const cards = await prisma.card.findMany({
      where: {
        ...whereClause,
        OR: [
          { front: { contains: query, mode: "insensitive" } },
          { back: { contains: query, mode: "insensitive" } },
          { front: { contains: searchTerms[0], mode: "insensitive" } },
          { back: { contains: searchTerms[0], mode: "insensitive" } },
        ],
      },
      include: {
        deck: true,
      },
      take: limit * 2, // Get more for scoring
    });

    // Score results
    const scored = cards.map(card => {
      const frontLower = card.front.toLowerCase();
      const backLower = card.back.toLowerCase();
      let score = 0;

      // Exact match bonus
      if (frontLower.includes(query.toLowerCase()) || backLower.includes(query.toLowerCase())) {
        score += 10;
      }

      // Term matches
      for (const term of searchTerms) {
        if (frontLower.includes(term)) score += 2;
        if (backLower.includes(term)) score += 1;
      }

      // Position bonus (earlier is better)
      const frontIndex = frontLower.indexOf(query.toLowerCase());
      const backIndex = backLower.indexOf(query.toLowerCase());
      if (frontIndex >= 0) score += 5 / (frontIndex + 1);
      if (backIndex >= 0) score += 2 / (backIndex + 1);

      return {
        cardId: card.id,
        front: card.front,
        back: card.back,
        score,
        deckId: card.deckId,
        deckTitle: card.deck.title,
      };
    });

    return scored.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  private hybridRanking(
    semantic: SearchResult[],
    lexical: SearchResult[],
    limit: number
  ): SearchResult[]> {
    const combined = new Map<string, SearchResult>();

    // Add semantic results with higher weight
    for (const result of semantic) {
      combined.set(result.cardId, {
        ...result,
        score: result.score * 0.7, // Semantic weight
      });
    }

    // Add/merge lexical results
    for (const result of lexical) {
      const existing = combined.get(result.cardId);
      if (existing) {
        existing.score += result.score * 0.3; // Lexical weight
      } else {
        combined.set(result.cardId, {
          ...result,
          score: result.score * 0.3,
        });
      }
    }

    return Array.from(combined.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
}

export const searchService = new SearchService();


