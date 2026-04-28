import pdfParse from "pdf-parse";

export async function parsePdfBuffer(buffer: Buffer) {
  const parsed = await pdfParse(buffer);

  return {
    text: parsed.text?.trim() ?? "",
    pages: parsed.numpages ?? 0,
    info: parsed.info ?? {},
    metadata: parsed.metadata ?? null,
  };
}
