import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/infrastructure/auth/session";
import { searchService } from "@/core/services";
import { searchSchema } from "@/core/schemas";
import { errorHandler } from "@/infrastructure/errors/handler";
import { checkRateLimit } from "@/infrastructure/rate-limit";
import { ValidationError } from "@/infrastructure/errors";

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId();
    
    // Rate limiting
    await checkRateLimit(`user:${userId}`, {
      windowMs: 60000,
      maxRequests: 60,
    });

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q") || "";
    const deckId = searchParams.get("deckId") || undefined;
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    const input = searchSchema.parse({ query, deckId, limit });
    const results = await searchService.search(input.query, {
      deckId: input.deckId,
      userId,
      limit: input.limit,
    });
    
    return NextResponse.json({ results });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return errorHandler(new ValidationError("Invalid input", error));
    }
    return errorHandler(error);
  }
}


