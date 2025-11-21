import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/infrastructure/auth/session";
import { cardService } from "@/core/services";
import { updateCardSchema, cardIdSchema } from "@/core/schemas";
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
    
    const validated = cardIdSchema.parse({ id });
    const card = await cardService.getCard(validated.id, userId);
    
    return NextResponse.json({ card });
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
      maxRequests: 50,
    });

    const validated = cardIdSchema.parse({ id });
    const body = await request.json();
    const input = updateCardSchema.parse(body);

    const card = await cardService.updateCard(validated.id, userId, input);
    return NextResponse.json({ card });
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

    const validated = cardIdSchema.parse({ id });
    await cardService.deleteCard(validated.id, userId);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorHandler(error);
  }
}


