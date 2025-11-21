import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/infrastructure/auth/session";
import { cardService } from "@/core/services";
import { createCardSchema } from "@/core/schemas";
import { errorHandler } from "@/infrastructure/errors/handler";
import { checkRateLimit } from "@/infrastructure/rate-limit";
import { ValidationError } from "@/infrastructure/errors";

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId();
    
    // Rate limiting
    await checkRateLimit(`user:${userId}`, {
      windowMs: 60000,
      maxRequests: 50,
    });

    const body = await request.json();
    const input = createCardSchema.parse(body);

    const card = await cardService.createCard(userId, input);
    return NextResponse.json({ card }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return errorHandler(new ValidationError("Invalid input", error));
    }
    return errorHandler(error);
  }
}


