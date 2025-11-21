import { SRSMode, SRSData, SRSUpdate } from "@/core/domain/srs";
import { SM2SRS } from "./sm2";
import { AdaptiveSRS } from "./adaptive";
import { cardRepository } from "@/core/repositories";
import { reviewRepository } from "@/core/repositories";
import { NotFoundError } from "@/infrastructure/errors";

export class SRSService {
  private sm2: SM2SRS;
  private adaptive: AdaptiveSRS;

  constructor() {
    this.sm2 = new SM2SRS();
    this.adaptive = new AdaptiveSRS();
  }

  async reviewCard(
    userId: string,
    cardId: string,
    quality: number,
    timeSpent: number,
    mode: SRSMode = "sm2"
  ): Promise<SRSUpdate> {
    const card = await cardRepository.findById(cardId, userId);
    if (!card) {
      throw new NotFoundError("Card not found");
    }

    // Get historical performance for adaptive mode
    let historicalPerformance = 0.5;
    if (mode === "adaptive") {
      const stats = await reviewRepository.getStatistics(userId, 30);
      historicalPerformance = stats.averageQuality / 5;
    }

    // Calculate new SRS data
    const currentData: SRSData = {
      difficulty: card.difficulty,
      interval: card.interval,
      repetitions: card.repetitions,
      easeFactor: card.easeFactor,
      lastReviewed: card.lastReviewed,
      nextReview: card.nextReview,
    };

    const update =
      mode === "adaptive"
        ? this.adaptive.calculateNextReview(
            currentData,
            quality,
            timeSpent,
            historicalPerformance
          )
        : this.sm2.calculateNextReview(currentData, quality);

    // Update card in database
    await cardRepository.updateSRSData(cardId, update);

    // Log review
    await reviewRepository.create({
      userId,
      cardId,
      quality,
      timeSpent,
    });

    return update;
  }

  getInitialData(mode: SRSMode = "sm2"): SRSData {
    return mode === "adaptive"
      ? this.adaptive.getInitialData()
      : this.sm2.getInitialData();
  }
}

export const srsService = new SRSService();


