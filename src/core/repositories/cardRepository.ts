import { prisma } from "@/infrastructure/prisma";
import { Card, Deck } from "@prisma/client";
import { NotFoundError } from "@/infrastructure/errors";

export interface CardWithDeck extends Card {
  deck: Deck;
}

export class CardRepository {
  async findById(id: string, userId?: string): Promise<CardWithDeck | null> {
    const card = await prisma.card.findUnique({
      where: { id },
      include: { deck: true },
    });

    if (!card) return null;
    if (userId && card.deck.userId !== userId) return null;

    return card;
  }

  async findByDeckId(deckId: string, userId?: string): Promise<Card[]> {
    const where: { deckId: string; deck?: { userId: string } } = { deckId };
    if (userId) {
      where.deck = { userId };
    }

    return prisma.card.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
  }

  async findDueCards(userId: string, limit = 50): Promise<Card[]> {
    return prisma.card.findMany({
      where: {
        deck: {
          userId,
        },
        nextReview: {
          lte: new Date(),
        },
      },
      include: {
        deck: true,
      },
      orderBy: { nextReview: "asc" },
      take: limit,
    });
  }

  async create(data: {
    deckId: string;
    front: string;
    back: string;
    tags?: string[];
    chunkId?: string;
  }): Promise<Card> {
    return prisma.card.create({
      data: {
        ...data,
        tags: data.tags || [],
      },
    });
  }

  async update(id: string, data: {
    front?: string;
    back?: string;
    tags?: string[];
    difficulty?: number;
    interval?: number;
    repetitions?: number;
    easeFactor?: number;
    lastReviewed?: Date;
    nextReview?: Date;
  }): Promise<Card> {
    return prisma.card.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.card.delete({
      where: { id },
    });
  }

  async updateSRSData(
    id: string,
    srsData: {
      difficulty: number;
      interval: number;
      repetitions: number;
      easeFactor: number;
      lastReviewed: Date;
      nextReview: Date;
    }
  ): Promise<Card> {
    return prisma.card.update({
      where: { id },
      data: srsData,
    });
  }
}

export const cardRepository = new CardRepository();


