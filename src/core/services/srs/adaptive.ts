import { SRSData, SRSUpdate } from "@/core/domain/srs";

interface AdaptiveFactors {
  difficultyWeight: number;
  timeSpentFactor: number;
  historicalPerformance: number;
}

/**
 * Adaptive SRS algorithm that considers:
 * - Historical performance
 * - Time spent on card
 * - Difficulty of the card
 * - User's overall performance patterns
 */
export class AdaptiveSRS {
  private readonly initialEaseFactor: number;
  private readonly initialDifficulty: number;
  private readonly initialInterval: number;

  constructor(
    initialEaseFactor = 2.5,
    initialDifficulty = 2.5,
    initialInterval = 1
  ) {
    this.initialEaseFactor = initialEaseFactor;
    this.initialDifficulty = initialDifficulty;
    this.initialInterval = initialInterval;
  }

  /**
   * Calculate next review with adaptive factors
   */
  calculateNextReview(
    current: SRSData,
    quality: number,
    timeSpent: number,
    historicalPerformance: number = 0.5 // 0-1 scale of user's average performance
  ): SRSUpdate {
    const factors = this.calculateFactors(quality, timeSpent, historicalPerformance, current.difficulty);
    const now = new Date();

    let { easeFactor, interval, repetitions, difficulty } = current;

    // Update difficulty based on quality and factors
    const difficultyDelta = (5 - quality) * 0.1 * factors.difficultyWeight;
    difficulty = Math.max(0, Math.min(5, difficulty + difficultyDelta));

    // Adjust ease factor based on performance
    const easeFactorDelta = (quality - 3) * 0.1 * (1 + factors.historicalPerformance);
    easeFactor = Math.max(1.3, easeFactor + easeFactorDelta);

    // Calculate interval with adaptive adjustments
    if (quality < 3) {
      repetitions = 0;
      interval = 1;
    } else {
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6 * (1 + factors.historicalPerformance * 0.2);
      } else {
        const baseInterval = interval * easeFactor;
        const adaptiveMultiplier = 1 + 
          (factors.timeSpentFactor - 1) * 0.1 +
          (factors.historicalPerformance - 0.5) * 0.2;
        interval = Math.round(baseInterval * adaptiveMultiplier);
      }
      repetitions += 1;
    }

    const nextReview = new Date(now);
    nextReview.setDate(nextReview.getDate() + interval);

    return {
      difficulty,
      interval,
      repetitions,
      easeFactor,
      lastReviewed: now,
      nextReview,
    };
  }

  /**
   * Calculate adaptive factors
   */
  private calculateFactors(
    quality: number,
    timeSpent: number,
    historicalPerformance: number,
    currentDifficulty: number = 2.5
  ): AdaptiveFactors {
    // Time spent factor: faster is better (up to a point)
    // Optimal time is 3-10 seconds
    const optimalTime = 5000; // 5 seconds in milliseconds
    const timeRatio = Math.min(timeSpent / optimalTime, 3);
    const timeSpentFactor = timeRatio > 1 
      ? 1 / timeRatio 
      : 1 + (1 - timeRatio) * 0.2;

    // Difficulty weight: harder cards need more adjustment
    const difficultyWeight = 1 + (currentDifficulty / 5) * 0.3;

    return {
      difficultyWeight,
      timeSpentFactor,
      historicalPerformance,
    };
  }

  /**
   * Get initial SRS data
   */
  getInitialData(): SRSData {
    const now = new Date();
    return {
      difficulty: this.initialDifficulty,
      interval: this.initialInterval,
      repetitions: 0,
      easeFactor: this.initialEaseFactor,
      lastReviewed: null,
      nextReview: now,
    };
  }
}

