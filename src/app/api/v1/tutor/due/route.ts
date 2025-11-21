import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/infrastructure/auth/session";
import { cardService } from "@/core/services";
import { errorHandler } from "@/infrastructure/errors/handler";
import { checkRateLimit } from "@/infrastructure/rate-limit";

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId();
    
    // Rate limiting
    await checkRateLimit(`user:${userId}`, {
      windowMs: 60000,
      maxRequests: 60,
    });

    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    const cards = await cardService.getDueCards(userId, limit);
    
    return NextResponse.json({ cards });
  } catch (error) {
    return errorHandler(error);
  }
}


