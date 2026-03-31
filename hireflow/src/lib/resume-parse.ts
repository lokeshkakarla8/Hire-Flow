import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

const MAX_BYTES = 5 * 1024 * 1024;

export const ALLOWED_RESUME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export function assertResumeSize(length: number) {
  if (length > MAX_BYTES) {
    throw new Error("File too large (max 5 MB).");
  }
}

export async function extractTextFromBuffer(
  buffer: Buffer,
  mime: string,
): Promise<string> {
  if (mime === "application/pdf") {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return normalizeText(result.text);
    } finally {
      await parser.destroy().catch(() => undefined);
    }
  }
  if (mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const { value } = await mammoth.extractRawText({ buffer });
    return normalizeText(value);
  }
  throw new Error("Unsupported file type.");
}

function normalizeText(s: string) {
  return s.replace(/\u0000/g, "").replace(/\s+/g, " ").trim();
}
