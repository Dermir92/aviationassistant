import type { DocumentChunk } from "@/types";

function toExcerpt(text: string) {
  return text.replace(/\s+/g, " ").trim().slice(0, 220);
}

function normalizeLine(line: string) {
  return line.replace(/\s+/g, " ").trim();
}

function isLikelyIndexLine(line: string) {
  const normalized = normalizeLine(line).toLowerCase();

  if (!normalized) {
    return true;
  }

  return (
    normalized.includes("revision highlights") ||
    normalized.includes("contents") ||
    normalized.includes("section name effective pages") ||
    /\.\.\.\.\.\.?/.test(normalized) ||
    /^(\d+(\.\d+){0,4}\s+)?[a-z].+\s+\d+$/.test(normalized)
  );
}

function isUsefulSentence(line: string) {
  const normalized = normalizeLine(line);
  const words = normalized.split(/\s+/);

  if (words.length < 6) {
    return false;
  }

  if (isLikelyIndexLine(normalized)) {
    return false;
  }

  return /[a-z]/.test(normalized) && /[.?!:]$/.test(normalized);
}

function cleanPageText(pageText: string) {
  return pageText
    .split(/\n+/)
    .map(normalizeLine)
    .filter(Boolean)
    .filter((line) => !isLikelyIndexLine(line))
    .join("\n");
}

function splitLongParagraph(paragraph: string) {
  const sentences = paragraph.match(/[^.!?]+[.!?]+/g) ?? [paragraph];
  const chunks: string[] = [];
  let buffer = "";

  for (const sentence of sentences.map(normalizeLine).filter(Boolean)) {
    const next = buffer ? `${buffer} ${sentence}` : sentence;

    if (next.length > 650 && buffer) {
      chunks.push(buffer);
      buffer = sentence;
    } else {
      buffer = next;
    }
  }

  if (buffer) {
    chunks.push(buffer);
  }

  return chunks;
}

export function splitIntoChunks(text: string, documentId: string) {
  const pages = text
    .split(/\f+/)
    .map((page) => page.trim())
    .filter(Boolean);

  const normalizedPages = pages.length > 0 ? pages : [text.trim()];

  const chunks: DocumentChunk[] = [];

  normalizedPages.forEach((pageText, pageIndex) => {
    const cleanedPage = cleanPageText(pageText);
    const sourcePage = cleanedPage || pageText;

    const sections = sourcePage
      .split(/\n{2,}/)
      .map((section) => section.trim())
      .flatMap((section) => splitLongParagraph(section))
      .filter((section) => section.length > 80)
      .filter((section) =>
        section
          .split(/\n+/)
          .map(normalizeLine)
          .some((line) => isUsefulSentence(line) || line.split(/\s+/).length > 12),
      );

    const normalizedSections = sections.length > 0 ? sections : [sourcePage];

    normalizedSections.forEach((sectionText, sectionIndex) => {
      const headingMatch = sectionText.match(/^([A-Z0-9][^\n:.]{4,80})[:.]?/m);
      const sectionTitle = headingMatch
        ? headingMatch[1].trim()
        : `Section ${pageIndex + 1}.${sectionIndex + 1}`;

      const body = sectionText.replace(/\s+/g, " ").trim();

      if (body.length < 90 || isLikelyIndexLine(body)) {
        return;
      }

      chunks.push({
        id: `${documentId}-chunk-${pageIndex + 1}-${sectionIndex + 1}`,
        documentId,
        section: sectionTitle,
        page: pageIndex + 1,
        text: body,
        excerpt: toExcerpt(body),
        priority: Math.max(0.55, 1 - sectionIndex * 0.08),
      });
    });
  });

  return chunks;
}
