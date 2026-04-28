import type { AssistantResponse, Citation, DocumentChunk } from "@/types";

import { embedText } from "@/lib/embeddings";
import {
  appendAuditLog,
  listDocuments,
  vectorSearchDocumentChunks,
} from "@/lib/repository";

const STOP_WORDS = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "to",
  "of",
  "in",
  "on",
  "for",
  "is",
  "are",
  "can",
  "we",
  "what",
  "when",
  "does",
  "do",
  "be",
  "by",
]);

const AVIATION_TERMS = [
  "traffic pattern",
  "circuit",
  "downwind",
  "base leg",
  "final",
  "stabilisation gate",
  "stabilization gate",
  "go-around",
  "external lights",
  "approach",
  "landing",
  "manual distribution",
  "report errors",
];

function extractAcronymTarget(query: string) {
  const match = query.match(/what does\s+([A-Z]{2,10})\s+(stand for|mean)/i);
  return match?.[1]?.toUpperCase() ?? null;
}

function extractAircraftTarget(query: string) {
  const match = query.match(/\b(DA20|DA40|DA42|DA42NG|DA40NG)\b/i);
  return match?.[1]?.toUpperCase() ?? null;
}

function queryNeedsNumericAnswer(query: string) {
  const lowered = query.toLowerCase();
  return (
    /\b(min|max|minimum|maximum|how much|quantity|limit)\b/.test(lowered) ||
    /\b\d+\b/.test(lowered)
  );
}

function queryNeedsOilAnswer(query: string) {
  return /\boil\b/i.test(query);
}

function tokenize(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token && !STOP_WORDS.has(token));
}

function scoreChunk(queryTokens: string[], chunk: DocumentChunk) {
  const haystack = `${chunk.section} ${chunk.text}`.toLowerCase();
  const matchedTerms = queryTokens.filter((token) => haystack.includes(token));
  const lexicalScore = matchedTerms.length / Math.max(queryTokens.length, 1);

  return lexicalScore * 0.75 + chunk.priority * 0.25;
}

function normalizeWhitespace(input: string) {
  return input.replace(/\s+/g, " ").trim();
}

function sentenceCase(input: string) {
  const cleaned = normalizeWhitespace(input);

  if (!cleaned) {
    return cleaned;
  }

  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function chunkLooksNoisy(excerpt: string) {
  const text = normalizeWhitespace(excerpt);
  const hasSectionRun = /\b\d{1,2}\.\d{1,2}\.\d{1,2}/.test(text);
  const hasMergedWords = /[a-z][A-Z]/.test(text);
  const digitDensity = (text.match(/\d/g)?.length ?? 0) / Math.max(text.length, 1);
  const uppercaseDensity =
    (text.match(/[A-Z]/g)?.length ?? 0) /
    Math.max(text.replace(/[^A-Za-z]/g, "").length, 1);
  const looksLikeIndex =
    text.includes("revision highlights") ||
    text.includes("contents 0.1.") ||
    text.includes("section name effective pages") ||
    text.includes("references diamond") ||
    text.includes("standard operating procedures") ||
    /\.\.\.\.\.\.?/.test(text);

  return (
    (hasSectionRun && digitDensity > 0.08) ||
    hasMergedWords ||
    uppercaseDensity > 0.45 ||
    looksLikeIndex
  );
}

function chunkLooksDefinitionLike(query: string, chunk: DocumentChunk) {
  const acronymTarget = extractAcronymTarget(query);
  const text = normalizeWhitespace(`${chunk.section} ${chunk.text}`).toLowerCase();

  if (!acronymTarget) {
    return true;
  }

  const acronym = acronymTarget.toLowerCase();
  return (
    text.includes(acronym) &&
    (text.includes("acronym") ||
      text.includes("stands for") ||
      text.includes("means") ||
      text.includes("fuel") ||
      text.includes("radio") ||
      text.includes("engine"))
  );
}

function chunkMatchesAircraft(query: string, chunk: DocumentChunk) {
  const aircraft = extractAircraftTarget(query);

  if (!aircraft) {
    return true;
  }

  const text = normalizeWhitespace(`${chunk.section} ${chunk.text}`).toUpperCase();
  return text.includes(aircraft);
}

function chunkMatchesOilQuantityIntent(query: string, chunk: DocumentChunk) {
  const text = normalizeWhitespace(`${chunk.section} ${chunk.text}`).toLowerCase();
  const needsOil = queryNeedsOilAnswer(query);
  const needsNumeric = queryNeedsNumericAnswer(query);

  if (needsOil && !text.includes("oil")) {
    return false;
  }

  if (needsNumeric) {
    const hasNumber = /\b\d+([.,]\d+)?\b/.test(text);
    const hasUnit =
      /\b(l|litre|liter|litres|liters|qt|qts|quart|quarts)\b/.test(text) ||
      /\bminimum\b/.test(text) ||
      /\bmaximum\b/.test(text) ||
      /\bmin\b/.test(text) ||
      /\bmax\b/.test(text);

    if (!hasNumber || !hasUnit) {
      return false;
    }
  }

  return true;
}

function queryLooksSpecific(query: string) {
  const lowered = query.toLowerCase();
  return AVIATION_TERMS.some((term) => lowered.includes(term));
}

function shouldRefuseForWeakSupport(
  query: string,
  retrieved: Awaited<ReturnType<typeof retrieveRelevantPassages>>,
) {
  if (retrieved.length < 2) {
    return true;
  }

  const topScore = retrieved[0]?.score ?? 0;
  const lexicalTop = scoreChunk(tokenize(query), retrieved[0].chunk);
  const noisyTop = chunkLooksNoisy(retrieved[0].chunk.excerpt);
  const secondNoisy = retrieved[1] ? chunkLooksNoisy(retrieved[1].chunk.excerpt) : true;
  const excerptLength = normalizeWhitespace(retrieved[0].chunk.excerpt).length;

  if (topScore < 0.52 || lexicalTop < 0.18) {
    return true;
  }

  if (excerptLength > 260) {
    return true;
  }

  if (queryLooksSpecific(query) && noisyTop) {
    return true;
  }

  if (noisyTop && secondNoisy) {
    return true;
  }

  return false;
}

function cosineSimilarity(left: number[], right: number[]) {
  let dot = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;

  for (let index = 0; index < left.length; index += 1) {
    const leftValue = left[index] ?? 0;
    const rightValue = right[index] ?? 0;

    dot += leftValue * rightValue;
    leftMagnitude += leftValue * leftValue;
    rightMagnitude += rightValue * rightValue;
  }

  if (leftMagnitude === 0 || rightMagnitude === 0) {
    return 0;
  }

  return dot / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
}

export async function retrieveRelevantPassages(query: string) {
  const queryTokens = tokenize(query);
  const queryEmbedding = await embedText(query);

  if (queryEmbedding) {
    const dbMatches = await vectorSearchDocumentChunks(queryEmbedding, 8);

    if (dbMatches.length > 0) {
      const rescored = dbMatches
        .map((match) => {
          const chunk: DocumentChunk = {
            id: `${match.documentId}-${match.section}-${match.page}`,
            documentId: match.documentId,
            section: match.section,
            page: match.page,
            text: match.text,
            excerpt: match.excerpt,
            priority: match.priority / 1000,
          };

          const lexical = scoreChunk(queryTokens, chunk);
          const vector = Math.max(0, match.similarity);

          return {
            document: {
              id: match.documentId,
              title: match.documentName,
              revision: match.revision,
              status: match.status,
            },
            chunk,
            score:
              vector * 0.6 +
              lexical * 0.4 +
              (match.status === "active" ? 0.1 : -0.08),
          };
        })
        .filter((item) => !chunkLooksNoisy(item.chunk.excerpt))
        .filter((item) => chunkLooksDefinitionLike(query, item.chunk))
        .filter((item) => chunkMatchesAircraft(query, item.chunk))
        .filter((item) => chunkMatchesOilQuantityIntent(query, item.chunk))
        .filter((item) => item.score >= 0.35)
        .sort((left, right) => right.score - left.score)
        .slice(0, 4);

      if (rescored.length > 0) {
        return rescored;
      }
    }
  }

  const documents = await listDocuments();
  const scored = documents.flatMap((document) =>
    document.chunks.map((chunk) => {
      const lexical = scoreChunk(queryTokens, chunk);
      const vector =
        queryEmbedding && chunk.embedding
          ? Math.max(0, cosineSimilarity(queryEmbedding, chunk.embedding))
          : 0;

      return {
        document,
        chunk,
        score:
          (vector > 0 ? vector * 0.6 + lexical * 0.4 : lexical) +
          (document.status === "active" ? 0.1 : -0.08),
      };
    }),
  );

  return scored
    .filter((item) => !chunkLooksNoisy(item.chunk.excerpt))
    .filter((item) => chunkLooksDefinitionLike(query, item.chunk))
    .filter((item) => chunkMatchesAircraft(query, item.chunk))
    .filter((item) => chunkMatchesOilQuantityIntent(query, item.chunk))
    .filter((item) => item.score >= 0.35)
    .sort((left, right) => right.score - left.score)
    .slice(0, 4);
}

function buildConflictWarning(citations: Citation[]) {
  const archivedCitations = citations.filter((citation) => citation.status === "archived");

  if (archivedCitations.length === 0) {
    return undefined;
  }

  return "Archived language was retrieved alongside active guidance. Review revision state carefully before operational use.";
}

export async function answerWithEvidence(
  query: string,
  actor = "anonymous@local",
): Promise<AssistantResponse> {
  const retrieved = await retrieveRelevantPassages(query);

  if (shouldRefuseForWeakSupport(query, retrieved)) {
    await appendAuditLog({
      type: "query",
      actor,
      query,
      outcome: "refused",
      notes: "Refused because the retrieved support was too weak, noisy, or incomplete.",
    });

    return {
      answer:
        "I can't answer that clearly from the uploaded documents. The retrieved text is either too weak, too noisy, or not explicit enough for a reliable procedural answer.",
      citations: [],
      refusal: true,
      refusalReason:
        "Not enough clean, explicit support was found in the retrieved passages.",
    };
  }

  const citations: Citation[] = retrieved.map(({ document, chunk, score }) => ({
    documentId: document.id,
    documentName: document.title,
    revision: document.revision,
    section: chunk.section,
    page: chunk.page,
    excerpt: chunk.excerpt,
    score,
    status: document.status,
  }));

  const strongest = citations[0];
  const supporting = citations[1];
  const summary = sentenceCase(strongest.excerpt).replace(/[."]*$/, "");
  const answer = supporting
    ? `${summary}. More supporting text is shown in the references below.`
    : `${summary}.`;

  await appendAuditLog({
    type: "query",
    actor,
    query,
    outcome: "answered",
    notes: `Answered with ${citations.length} citations from retrieval.`,
  });

  return {
    answer,
    citations,
    refusal: false,
    conflictWarning: buildConflictWarning(citations),
  };
}
