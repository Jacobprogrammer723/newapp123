import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/infrastructure/auth/session";
import { deckService } from "@/core/services";
import { createDeckSchema } from "@/core/schemas";
import { errorHandler } from "@/infrastructure/errors/handler";
import { checkRateLimit } from "@/infrastructure/rate-limit";
import { ValidationError } from "@/infrastructure/errors";

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId();
    
    // Rate limiting
    await checkRateLimit(`user:${userId}`, {
      windowMs: 60000, // 1 minute
      maxRequests: 60,
    });

    const decks = await deckService.getUserDecks(userId);
    return NextResponse.json({ decks });
  } catch (error) {
    return errorHandler(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId();
    
    // Rate limiting
    await checkRateLimit(`user:${userId}`, {
      windowMs: 60000,
      maxRequests: 20,
    });

    const body = await request.json();
    const input = createDeckSchema.parse(body);

    const deck = await deckService.createDeck(userId, input);
    return NextResponse.json({ deck }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return errorHandler(new ValidationError("Invalid input", error));
    }
    return errorHandler(error);
  }
}


