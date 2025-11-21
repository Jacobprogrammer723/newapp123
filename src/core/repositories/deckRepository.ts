import { prisma } from "@/infrastructure/prisma";
import { Deck, Card } from "@prisma/client";
import { NotFoundError } from "@/infrastructure/errors";

export interface DeckWithCards extends Deck {
  cards: Card[];
  _count: {
    cards: number;
  };
}

export class DeckRepository {
  async findById(id: string, userId?: string): Promise<DeckWithCards | null> {
    return prisma.deck.findFirst({
      where: {
        id,
        ...(userId ? { userId } : {}),
      },
      include: {
        cards: true,
        _count: {
          select: {
            cards: true,
          },
        },
      },
    });
  }

  async findByUserId(userId: string): Promise<Deck[]> {
    return prisma.deck.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      include: {
        _count: {
          select: {
            cards: true,
          },
        },
      },
    });
  }

  async findPublicDecks(limit = 20, offset = 0): Promise<Deck[]> {
    return prisma.deck.findMany({
      where: { isPublic: true },
      orderBy: { updatedAt: "desc" },
      take: limit,
      skip: offset,
      include: {
        _count: {
          select: {
            cards: true,
          },
        },
      },
    });
  }

  async create(data: {
    userId: string;
    title: string;
    description?: string;
    color?: string;
    icon?: string;
    isPublic?: boolean;
  }): Promise<Deck> {
    return prisma.deck.create({ data });
  }

  async update(id: string, userId: string, data: {
    title?: string;
    description?: string;
    color?: string;
    icon?: string;
    isPublic?: boolean;
  }): Promise<Deck> {
    const deck = await this.findById(id, userId);
    if (!deck) {
      throw new NotFoundError("Deck not found");
    }

    return prisma.deck.update({
      where: { id },
      data,
    });
  }

  async delete(id: string, userId: string): Promise<void> {
    const deck = await this.findById(id, userId);
    if (!deck) {
      throw new NotFoundError("Deck not found");
    }

    await prisma.deck.delete({
      where: { id },
    });
  }
}

export const deckRepository = new DeckRepository();


