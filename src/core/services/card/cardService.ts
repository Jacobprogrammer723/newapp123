import { cardRepository, deckRepository } from "@/core/repositories";
import { CreateCardInput, UpdateCardInput } from "@/core/schemas";
import { NotFoundError } from "@/infrastructure/errors";
import { srsService } from "../srs";

export class CardService {
  async createCard(userId: string, input: CreateCardInput) {
    // Verify deck belongs to user
    const deck = await deckRepository.findById(input.deckId, userId);
    if (!deck) {
      throw new NotFoundError("Deck not found");
    }

    // Get initial SRS data
    const srsData = srsService.getInitialData("sm2");

    const card = await cardRepository.create({
      ...input,
      difficulty: srsData.difficulty,
      interval: srsData.interval,
      repetitions: srsData.repetitions,
      easeFactor: srsData.easeFactor,
      nextReview: srsData.nextReview,
    });

    return card;
  }

  async getCard(id: string, userId: string) {
    const card = await cardRepository.findById(id, userId);
    if (!card) {
      throw new NotFoundError("Card not found");
    }

    return card;
  }

  async getDeckCards(deckId: string, userId: string) {
    // Verify deck belongs to user
    const deck = await deckRepository.findById(deckId, userId);
    if (!deck) {
      throw new NotFoundError("Deck not found");
    }

    return cardRepository.findByDeckId(deckId, userId);
  }

  async updateCard(id: string, userId: string, input: UpdateCardInput) {
    const card = await cardRepository.findById(id, userId);
    if (!card) {
      throw new NotFoundError("Card not found");
    }

    return cardRepository.update(id, input);
  }

  async deleteCard(id: string, userId: string) {
    const card = await cardRepository.findById(id, userId);
    if (!card) {
      throw new NotFoundError("Card not found");
    }

    await cardRepository.delete(id);
  }

  async getDueCards(userId: string, limit = 50) {
    return cardRepository.findDueCards(userId, limit);
  }
}

export const cardService = new CardService();


