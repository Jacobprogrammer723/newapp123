import { NextResponse } from "next/server";
import { AppError } from "./AppError";
import { logger } from "../logging";

export function errorHandler(error: unknown): NextResponse {
  logger.error(error);

  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: {
          message: error.message,
          code: error.code,
          details: error.details,
        },
      },
      { status: error.statusCode }
    );
  }

  if (error instanceof Error) {
    return NextResponse.json(
      {
        error: {
          message: error.message,
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      error: {
        message: "An unexpected error occurred",
        code: "UNKNOWN_ERROR",
      },
    },
    { status: 500 }
  );
}


