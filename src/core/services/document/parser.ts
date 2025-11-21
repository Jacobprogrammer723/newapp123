import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import { logger } from "@/infrastructure/logging";

export interface ParsedDocument {
  text: string;
  metadata?: Record<string, unknown>;
}

export class DocumentParserService {
  async parsePdf(buffer: Buffer): Promise<ParsedDocument> {
    try {
      const data = await pdfParse(buffer);
      return {
        text: data.text,
        metadata: {
          pages: data.numpages,
          info: data.info,
        },
      };
    } catch (error) {
      logger.error({ error }, "Failed to parse PDF");
      throw new Error("Failed to parse PDF file");
    }
  }

  async parseDocx(buffer: Buffer): Promise<ParsedDocument> {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return {
        text: result.value,
        metadata: {
          messages: result.messages,
        },
      };
    } catch (error) {
      logger.error({ error }, "Failed to parse DOCX");
      throw new Error("Failed to parse DOCX file");
    }
  }

  async parseMarkdown(text: string): Promise<ParsedDocument> {
    // Clean markdown but keep structure
    const cleaned = text.replace(/^#+\s*/gm, ""); // Remove headers for cleaner text
    return {
      text: cleaned,
      metadata: {},
    };
  }

  async parsePlaintext(text: string): Promise<ParsedDocument> {
    return {
      text: text.trim(),
      metadata: {},
    };
  }

  async parse(buffer: Buffer, mimeType: string): Promise<ParsedDocument> {
    switch (mimeType) {
      case "application/pdf":
        return this.parsePdf(buffer);
      case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        return this.parseDocx(buffer);
      case "text/markdown":
        return this.parseMarkdown(buffer.toString("utf-8"));
      case "text/plain":
        return this.parsePlaintext(buffer.toString("utf-8"));
      default:
        throw new Error(`Unsupported file type: ${mimeType}`);
    }
  }

  normalizeText(text: string): string {
    return text
      .replace(/\s+/g, " ") // Normalize whitespace
      .replace(/\n{3,}/g, "\n\n") // Normalize line breaks
      .trim();
  }
}

export const documentParserService = new DocumentParserService();


