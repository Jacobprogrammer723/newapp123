import { prisma } from "@/infrastructure/prisma";
import { ReviewLog } from "@prisma/client";

export class ReviewRepository {
  async create(data: {
    userId: string;
    cardId: string;
    quality: number;
    timeSpent: number;
  }): Promise<ReviewLog> {
    return prisma.reviewLog.create({ data });
  }

  async findByUserId(userId: string, limit = 100): Promise<ReviewLog[]> {
    return prisma.reviewLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        card: {
          include: {
            deck: true,
          },
        },
      },
    });
  }

  async findByCardId(cardId: string): Promise<ReviewLog[]> {
    return prisma.reviewLog.findMany({
      where: { cardId },
      orderBy: { createdAt: "desc" },
    });
  }

  async getStatistics(userId: string, days = 30): Promise<{
    totalReviews: number;
    averageQuality: number;
    cardsReviewed: number;
  }> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const reviews = await prisma.reviewLog.findMany({
      where: {
        userId,
        createdAt: {
          gte: since,
        },
      },
    });

    const totalReviews = reviews.length;
    const averageQuality =
      totalReviews > 0
        ? reviews.reduce((sum, r) => sum + r.quality, 0) / totalReviews
        : 0;
    const cardsReviewed = new Set(reviews.map((r) => r.cardId)).size;

    return {
      totalReviews,
      averageQuality,
      cardsReviewed,
    };
  }
}

export const reviewRepository = new ReviewRepository();


