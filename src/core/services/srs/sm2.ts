import { SRSData, SRSUpdate, ReviewResult } from "@/core/domain/srs";

/**
 * SM-2 Algorithm (Anki-compatible)
 * Based on SuperMemo 2 algorithm
 */
export class SM2SRS {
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
   * Calculate next review based on SM-2 algorithm
   */
  calculateNextReview(
    current: SRSData,
    quality: number // 0-5 scale
  ): SRSUpdate {
    let { easeFactor, interval, repetitions } = current;
    const now = new Date();

    // Clamp quality to SM-2 0-5 scale while accepting any numeric input
    const q = Math.max(0, Math.min(5, Math.round(quality)));

    if (q < 3) {
      // Failed - restart
      repetitions = 0;
      interval = 1;
    } else {
      // Passed
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions += 1;
    }

    // Update ease factor based on quality
    easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));

    // Reward strong recall slightly to encourage growth over time
    if (q >= 4) {
      easeFactor += 0.05;
    }

    // Ensure ease factor doesn't go below 1.3
    easeFactor = Math.max(1.3, easeFactor);

    // Calculate next review date (in days)
    const nextReview = new Date(now);
    nextReview.setDate(nextReview.getDate() + interval);

    return {
      difficulty: current.difficulty,
      interval,
      repetitions,
      easeFactor,
      lastReviewed: now,
      nextReview,
    };
  }

  /**
   * Get initial SRS data for a new card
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


