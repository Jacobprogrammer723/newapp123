import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/infrastructure/auth/session";
import { documentRepository } from "@/core/repositories";
import { documentIngestionService } from "@/core/services";
import { uploadDocumentSchema } from "@/core/schemas";
import { errorHandler } from "@/infrastructure/errors/handler";
import { checkRateLimit } from "@/infrastructure/rate-limit";
import { ValidationError } from "@/infrastructure/errors";
import { logger } from "@/infrastructure/logging";

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId();
    
    // Rate limiting
    await checkRateLimit(`user:${userId}`, {
      windowMs: 60000,
      maxRequests: 10, // Lower limit for file uploads
    });

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const deckId = formData.get("deckId") as string | null;

    if (!file) {
      return errorHandler(new ValidationError("File is required"));
    }

    // Validate file type and size
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/markdown",
      "text/plain",
    ];

    if (!allowedTypes.includes(file.type)) {
      return errorHandler(
        new ValidationError("File type not supported. Supported types: PDF, DOCX, Markdown, Plaintext")
      );
    }

    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      return errorHandler(new ValidationError("File size exceeds 50MB limit"));
    }

    // Validate input
    const input = uploadDocumentSchema.parse({
      filename: file.name,
      mimeType: file.type,
      size: file.size,
      deckId: deckId || undefined,
    });

    // Create document record
    const document = await documentRepository.create({
      userId,
      deckId: input.deckId,
      filename: input.filename,
      mimeType: input.mimeType,
      size: input.size,
      status: "pending",
    });

    // Read file buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Process document in background (in production, use a queue)
    // For now, process immediately but this should be async
    documentIngestionService
      .ingestDocument(document.id, buffer, input.mimeType, userId, input.deckId)
      .catch((error) => {
        logger.error({ error, documentId: document.id }, "Background ingestion failed");
      });

    return NextResponse.json({ document }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return errorHandler(new ValidationError("Invalid input", error));
    }
    return errorHandler(error);
  }
}


