interface ChunkMetadata {
  order: number;
  topics?: string[];
  sourceMapping?: {
    start: number;
    end: number;
  };
  deckContext?: string;
}

export interface SemanticChunk {
  content: string;
  metadata: ChunkMetadata;
}

export class DocumentChunkerService {
  private readonly maxChunkSize = 1000; // characters
  private readonly overlapSize = 200; // characters

  /**
   * Split text into semantic chunks with overlap
   */
  chunkText(text: string, deckContext?: string): SemanticChunk[] {
    const chunks: SemanticChunk[] = [];
    const sentences = this.splitIntoSentences(text);
    let currentChunk: string[] = [];
    let currentLength = 0;
    let chunkIndex = 0;

    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i];
      const sentenceLength = sentence.length;

      if (currentLength + sentenceLength > this.maxChunkSize && currentChunk.length > 0) {
        // Save current chunk
        chunks.push({
          content: currentChunk.join(" "),
          metadata: {
            order: chunkIndex++,
            deckContext,
            sourceMapping: {
              start: this.getCharPosition(text, sentences.slice(0, i - currentChunk.length)),
              end: this.getCharPosition(text, sentences.slice(0, i)),
            },
          },
        });

        // Start new chunk with overlap
        const overlapStart = Math.max(0, currentChunk.length - Math.floor(this.overlapSize / 20));
        currentChunk = currentChunk.slice(overlapStart);
        currentLength = currentChunk.join(" ").length;
      }

      currentChunk.push(sentence);
      currentLength += sentenceLength + 1; // +1 for space
    }

    // Add final chunk
    if (currentChunk.length > 0) {
      chunks.push({
        content: currentChunk.join(" "),
        metadata: {
          order: chunkIndex,
          deckContext,
          sourceMapping: {
            start: this.getCharPosition(text, sentences.slice(0, sentences.length - currentChunk.length)),
            end: text.length,
          },
        },
      });
    }

    return chunks;
  }

  private splitIntoSentences(text: string): string[] {
    // Split on sentence boundaries
    const sentenceRegex = /([.!?]+\s+|[\n]+)/;
    const parts = text.split(sentenceRegex);
    const sentences: string[] = [];

    for (let i = 0; i < parts.length; i += 2) {
      const sentence = (parts[i] || "") + (parts[i + 1] || "");
      if (sentence.trim().length > 0) {
        sentences.push(sentence.trim());
      }
    }

    // If no sentences found, split by paragraphs
    if (sentences.length === 0) {
      return text.split(/\n\s*\n/).filter(s => s.trim().length > 0);
    }

    return sentences;
  }

  private getCharPosition(text: string, sentences: string[]): number {
    let position = 0;
    const target = sentences.join(" ");
    const index = text.indexOf(target);
    return index >= 0 ? index : position;
  }
}

export const documentChunkerService = new DocumentChunkerService();


