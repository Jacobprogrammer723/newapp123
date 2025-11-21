export type SRSMode = "sm2" | "adaptive";

export interface SRSConfig {
  mode: SRSMode;
  initialDifficulty?: number;
  initialInterval?: number;
  initialEaseFactor?: number;
}

export interface SRSData {
  difficulty: number;
  interval: number;
  repetitions: number;
  easeFactor: number;
  lastReviewed: Date | null;
  nextReview: Date;
}

export interface ReviewResult {
  quality: number; // 0-5
  timeSpent: number; // milliseconds
}

export interface SRSUpdate {
  difficulty: number;
  interval: number;
  repetitions: number;
  easeFactor: number;
  lastReviewed: Date;
  nextReview: Date;
}


