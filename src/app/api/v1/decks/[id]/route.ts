import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/infrastructure/auth/session";
import { deckService } from "@/core/services";
import { updateDeckSchema, deckIdSchema } from "@/core/schemas";
import { errorHandler } from "@/infrastructure/errors/handler";
import { checkRateLimit } from "@/infrastructure/rate-limit";
import { ValidationError } from "@/infrastructure/errors";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUserId();
    const { id } = await params;
    
    const validated = deckIdSchema.parse({ id });
    const deck = await deckService.getDeck(validated.id, userId);
    
    return NextResponse.json({ deck });
  } catch (error) {
    return errorHandler(error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUserId();
    const { id } = await params;

    // Rate limiting
    await checkRateLimit(`user:${userId}`, {
      windowMs: 60000,
      maxRequests: 30,
    });

    const validated = deckIdSchema.parse({ id });
    const body = await request.json();
    const input = updateDeckSchema.parse(body);

    const deck = await deckService.updateDeck(validated.id, userId, input);
    return NextResponse.json({ deck });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return errorHandler(new ValidationError("Invalid input", error));
    }
    return errorHandler(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUserId();
    const { id } = await params;

    const validated = deckIdSchema.parse({ id });
    await deckService.deleteDeck(validated.id, userId);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorHandler(error);
  }
}


