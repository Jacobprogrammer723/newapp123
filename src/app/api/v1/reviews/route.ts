import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/infrastructure/auth/session";
import { srsService } from "@/core/services";
import { reviewCardSchema, batchReviewSchema } from "@/core/schemas";
import { errorHandler } from "@/infrastructure/errors/handler";
import { checkRateLimit } from "@/infrastructure/rate-limit";
import { ValidationError } from "@/infrastructure/errors";

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId();
    
    // Rate limiting
    await checkRateLimit(`user:${userId}`, {
      windowMs: 60000,
      maxRequests: 100,
    });

    const body = await request.json();
    
    // Check if batch review
    if (Array.isArray(body.reviews)) {
      const input = batchReviewSchema.parse(body);
      const mode = (body.mode as "sm2" | "adaptive") || "sm2";
      
      const results = await Promise.all(
        input.reviews.map((review) =>
          srsService.reviewCard(
            userId,
            review.cardId,
            review.quality,
            review.timeSpent,
            mode
          )
        )
      );
      
      return NextResponse.json({ results });
    } else {
      const input = reviewCardSchema.parse(body);
      const mode = (body.mode as "sm2" | "adaptive") || "sm2";
      
      const result = await srsService.reviewCard(
        userId,
        input.cardId,
        input.quality,
        input.timeSpent,
        mode
      );
      
      return NextResponse.json({ result });
    }
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return errorHandler(new ValidationError("Invalid input", error));
    }
    return errorHandler(error);
  }
}


