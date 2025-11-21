import { deckRepository, cardRepository } from "@/core/repositories";
import { CreateDeckInput, UpdateDeckInput } from "@/core/schemas";
import { NotFoundError, ForbiddenError } from "@/infrastructure/errors";
import { cacheService } from "../cache";

export class DeckService {
  async createDeck(userId: string, input: CreateDeckInput) {
    const deck = await deckRepository.create({
      userId,
      ...input,
    });

    // Invalidate cache
    await cacheService.delete(`decks:user:${userId}`);
    
    return deck;
  }

  async getDeck(id: string, userId?: string) {
    // Check cache
    const cacheKey = `deck:${id}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    const deck = await deckRepository.findById(id, userId);
    if (!deck) {
      throw new NotFoundError("Deck not found");
    }

    // Cache for 5 minutes
    await cacheService.set(cacheKey, deck, 300);

    return deck;
  }

  async getUserDecks(userId: string) {
    // Check cache
    const cacheKey = `decks:user:${userId}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    const decks = await deckRepository.findByUserId(userId);

    // Cache for 1 minute
    await cacheService.set(cacheKey, decks, 60);

    return decks;
  }

  async updateDeck(id: string, userId: string, input: UpdateDeckInput) {
    const deck = await deckRepository.findById(id, userId);
    if (!deck) {
      throw new NotFoundError("Deck not found");
    }

    const updated = await deckRepository.update(id, userId, input);

    // Invalidate cache
    await cacheService.delete(`deck:${id}`);
    await cacheService.delete(`decks:user:${userId}`);

    return updated;
  }

  async deleteDeck(id: string, userId: string) {
    const deck = await deckRepository.findById(id, userId);
    if (!deck) {
      throw new NotFoundError("Deck not found");
    }

    await deckRepository.delete(id, userId);

    // Invalidate cache
    await cacheService.delete(`deck:${id}`);
    await cacheService.delete(`decks:user:${userId}`);
  }

  async getPublicDecks(limit = 20, offset = 0) {
    const cacheKey = `decks:public:${limit}:${offset}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    const decks = await deckRepository.findPublicDecks(limit, offset);

    // Cache for 2 minutes
    await cacheService.set(cacheKey, decks, 120);

    return decks;
  }
}

export const deckService = new DeckService();


