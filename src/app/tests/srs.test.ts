import { describe, it, expect } from "vitest";
import { SM2SRS, AdaptiveSRS } from "@/core/services/srs";
import { SRSData } from "@/core/domain/srs";

describe("SRS Engine", () => {
  describe("SM2SRS", () => {
    it("should initialize with default values", () => {
      const sm2 = new SM2SRS();
      const data = sm2.getInitialData();
      
      expect(data.difficulty).toBe(2.5);
      expect(data.interval).toBe(1);
      expect(data.repetitions).toBe(0);
      expect(data.easeFactor).toBe(2.5);
    });

    it("should calculate next review correctly for passing grade", () => {
      const sm2 = new SM2SRS();
      const current: SRSData = {
        difficulty: 2.5,
        interval: 1,
        repetitions: 0,
        easeFactor: 2.5,
        lastReviewed: null,
        nextReview: new Date(),
      };

      const update = sm2.calculateNextReview(current, 4); // Good recall

      expect(update.repetitions).toBe(1);
      expect(update.interval).toBe(1);
      expect(update.easeFactor).toBeGreaterThan(2.5);
    });

    it("should reset on failing grade", () => {
      const sm2 = new SM2SRS();
      const current: SRSData = {
        difficulty: 2.5,
        interval: 10,
        repetitions: 5,
        easeFactor: 2.8,
        lastReviewed: new Date(),
        nextReview: new Date(),
      };

      const update = sm2.calculateNextReview(current, 2); // Failed

      expect(update.repetitions).toBe(0);
      expect(update.interval).toBe(1);
    });

    it("should be deterministic", () => {
      const sm2 = new SM2SRS();
      const current: SRSData = {
        difficulty: 2.5,
        interval: 5,
        repetitions: 3,
        easeFactor: 2.6,
        lastReviewed: new Date(),
        nextReview: new Date(),
      };

      const update1 = sm2.calculateNextReview(current, 4);
      const update2 = sm2.calculateNextReview(current, 4);

      expect(update1.interval).toBe(update2.interval);
      expect(update1.repetitions).toBe(update2.repetitions);
      expect(update1.easeFactor).toBeCloseTo(update2.easeFactor, 5);
    });
  });

  describe("AdaptiveSRS", () => {
    it("should initialize with default values", () => {
      const adaptive = new AdaptiveSRS();
      const data = adaptive.getInitialData();
      
      expect(data.difficulty).toBe(2.5);
      expect(data.interval).toBe(1);
      expect(data.repetitions).toBe(0);
      expect(data.easeFactor).toBe(2.5);
    });

    it("should adjust difficulty based on performance", () => {
      const adaptive = new AdaptiveSRS();
      const current: SRSData = {
        difficulty: 2.5,
        interval: 5,
        repetitions: 3,
        easeFactor: 2.6,
        lastReviewed: new Date(),
        nextReview: new Date(),
      };

      const update = adaptive.calculateNextReview(current, 2, 3000, 0.5);

      // Difficulty should increase for poor performance
      expect(update.difficulty).toBeGreaterThan(current.difficulty);
    });
  });
});


