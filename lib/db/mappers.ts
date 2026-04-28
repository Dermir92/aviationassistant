import type { AviationDocument, DocumentConflict, QueryAuditLog } from "@/types";

type RawDocument = {
  id: string;
  title: string;
  filename: string;
  blobUrl: string | null;
  blobPathname: string | null;
  revision: string;
  effectiveDate: string;
  uploadedAt: Date;
  status: string;
  category: string;
  summary: string;
  pages: number;
  owner: string;
  conflicts: unknown;
};

type RawChunk = {
  id: string;
  documentId: string;
  section: string;
  page: number;
  text: string;
  excerpt: string;
  priority: number;
  embedding: number[] | null;
};

type RawAudit = {
  id: string;
  type: string;
  actor: string;
  createdAt: Date;
  documentId: string | null;
  query: string | null;
  outcome: string;
  notes: string;
};

export function mapDbDocument(
  document: RawDocument,
  chunks: RawChunk[],
): AviationDocument {
  return {
    id: document.id,
    title: document.title,
    filename: document.filename,
    blobUrl: document.blobUrl ?? undefined,
    blobPathname: document.blobPathname ?? undefined,
    revision: document.revision,
    effectiveDate: document.effectiveDate,
    uploadedAt: document.uploadedAt.toISOString(),
    status: document.status as AviationDocument["status"],
    category: document.category as AviationDocument["category"],
    summary: document.summary,
    pages: document.pages,
    owner: document.owner,
    conflicts: (document.conflicts as DocumentConflict[]) ?? [],
    chunks: chunks.map((chunk) => ({
      id: chunk.id,
      documentId: chunk.documentId,
      section: chunk.section,
      page: chunk.page,
      text: chunk.text,
      excerpt: chunk.excerpt,
      priority: chunk.priority / 1000,
      embedding: chunk.embedding ?? undefined,
    })),
  };
}

export function mapDbAudit(log: RawAudit): QueryAuditLog {
  return {
    id: log.id,
    type: log.type as QueryAuditLog["type"],
    actor: log.actor,
    createdAt: log.createdAt.toISOString(),
    documentId: log.documentId ?? undefined,
    query: log.query ?? undefined,
    outcome: log.outcome as QueryAuditLog["outcome"],
    notes: log.notes,
  };
}
