import type { AviationDocument, DocumentConflict } from "@/types";

export function detectConflicts(
  candidate: Pick<AviationDocument, "id" | "title" | "revision" | "effectiveDate" | "chunks">,
  existingDocuments: AviationDocument[],
) {
  const related = existingDocuments.filter(
    (document) =>
      document.title.toLowerCase() === candidate.title.toLowerCase() &&
      document.id !== candidate.id,
  );

  const conflicts: DocumentConflict[] = [];

  for (const relatedDocument of related) {
    if (relatedDocument.revision !== candidate.revision) {
      conflicts.push({
        field: "revision",
        severity: "medium",
        comparedDocumentId: relatedDocument.id,
        summary: `Revision ${candidate.revision} overlaps with ${relatedDocument.revision} for the same document title.`,
      });
    }

    if (relatedDocument.effectiveDate !== candidate.effectiveDate) {
      conflicts.push({
        field: "effectiveDate",
        severity: "low",
        comparedDocumentId: relatedDocument.id,
        summary: `Effective date ${candidate.effectiveDate} differs from ${relatedDocument.effectiveDate}.`,
      });
    }

    const relatedFirstChunk = relatedDocument.chunks[0]?.excerpt;
    const candidateFirstChunk = candidate.chunks[0]?.excerpt;

    if (
      relatedFirstChunk &&
      candidateFirstChunk &&
      relatedFirstChunk.toLowerCase() !== candidateFirstChunk.toLowerCase()
    ) {
      conflicts.push({
        field: "procedure",
        severity: "high",
        comparedDocumentId: relatedDocument.id,
        summary:
          "Initial indexed procedure language differs from another revision with the same title.",
      });
    }
  }

  return conflicts;
}
