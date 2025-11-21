import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/infrastructure/auth/session";
import { documentRepository } from "@/core/repositories";
import { documentIdSchema } from "@/core/schemas";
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
    
    const validated = documentIdSchema.parse({ id });
    const document = await documentRepository.findById(validated.id, userId);
    
    if (!document) {
      return errorHandler(new Error("Document not found"));
    }
    
    return NextResponse.json({ document });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return errorHandler(new ValidationError("Invalid input", error));
    }
    return errorHandler(error);
  }
}


