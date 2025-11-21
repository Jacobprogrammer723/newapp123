import OpenAI from "openai";
import { z } from "zod";
import { logger } from "@/infrastructure/logging";
import { sanitizePrompt } from "@/infrastructure/validation";

const CardSchema = z.object({
  front: z.string().min(1),
  back: z.string().min(1),
  tags: z.array(z.string()).optional(),
});

const ParseResultSchema = z.object({
  cards: z.array(CardSchema),
  topics: z.array(z.string()).optional(),
});

export type ParsedCard = z.infer<typeof CardSchema>;
export type ParseResult = z.infer<typeof ParseResultSchema>;

export interface ParseOptions {
  deckContext?: string;
  maxCards?: number;
  focusAreas?: string[];
}

export class AIParserService {
  private client: OpenAI;
  private readonly model = "gpt-4o-mini";

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY environment variable is required");
    }
    this.client = new OpenAI({ apiKey });
  }

  async parseDocument(
    text: string,
    options: ParseOptions = {}
  ): Promise<ParseResult> {
    const sanitizedText = sanitizePrompt(text.slice(0, 100000)); // Limit input size

    const systemPrompt = this.buildSystemPrompt(options);
    const userPrompt = this.buildUserPrompt(sanitizedText, options);

    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("No response from AI");
      }

      const parsed = JSON.parse(content);
      const result = ParseResultSchema.parse(parsed);

      return result;
    } catch (error) {
      logger.error({ error, textLength: text.length }, "Failed to parse document");
      
      // Retry once on failure
      try {
        const retryResponse = await this.client.chat.completions.create({
          model: this.model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          response_format: { type: "json_object" },
          temperature: 0.5,
        });

        const content = retryResponse.choices[0]?.message?.content;
        if (!content) {
          throw error;
        }

        const parsed = JSON.parse(content);
        const result = ParseResultSchema.parse(parsed);

        return result;
      } catch (retryError) {
        logger.error({ retryError }, "Retry failed");
        throw error;
      }
    }
  }

  private buildSystemPrompt(options: ParseOptions): string {
    const maxCards = options.maxCards || 50;
    const focusAreas = options.focusAreas?.join(", ") || "general knowledge";

    return `You are an expert at extracting educational flashcards from text content.

Your task is to:
1. Analyze the provided text
2. Extract key concepts, facts, and information
3. Create high-quality flashcards (front/back pairs)
4. Tag topics appropriately

Guidelines:
- Create clear, concise front sides (questions or prompts)
- Provide detailed, accurate back sides (answers or explanations)
- Focus on: ${focusAreas}
- Maximum ${maxCards} cards
- Cards should test understanding, not just memorization
- Use appropriate tags for organization

Output format (JSON):
{
  "cards": [
    {
      "front": "Question or prompt",
      "back": "Answer or explanation",
      "tags": ["tag1", "tag2"]
    }
  ],
  "topics": ["topic1", "topic2"]
}`;
  }

  private buildUserPrompt(text: string, options: ParseOptions): string {
    const deckContext = options.deckContext 
      ? `\n\nDeck context: ${sanitizePrompt(options.deckContext)}`
      : "";

    return `Parse the following text into flashcards:${deckContext}

${text}

Extract the most important concepts and create flashcards that will help with learning and retention.`;
  }
}

export const aiParserService = new AIParserService();


