export type DocumentStatus = "active" | "archived";

export type DocumentConflict = {
  field: "procedure" | "effectiveDate" | "revision";
  summary: string;
  severity: "low" | "medium" | "high";
  comparedDocumentId: string;
};

export type DocumentChunk = {
  id: string;
  documentId: string;
  section: string;
  page: number;
  text: string;
  excerpt: string;
  priority: number;
  embedding?: number[];
};

export type AviationDocument = {
  id: string;
  title: string;
  filename: string;
  blobUrl?: string;
  blobPathname?: string;
  revision: string;
  effectiveDate: string;
  uploadedAt: string;
  status: DocumentStatus;
  category: "SOP" | "Manual" | "Procedure" | "Bulletin";
  summary: string;
  pages: number;
  owner: string;
  conflicts: DocumentConflict[];
  chunks: DocumentChunk[];
};

export type Citation = {
  documentId: string;
  documentName: string;
  revision: string;
  section: string;
  page: number;
  excerpt: string;
  score: number;
  status: DocumentStatus;
};

export type QueryAuditLog = {
  id: string;
  type: "upload" | "query";
  actor: string;
  createdAt: string;
  documentId?: string;
  query?: string;
  outcome: "indexed" | "answered" | "refused";
  notes: string;
};

export type AssistantResponse = {
  answer: string;
  citations: Citation[];
  refusal: boolean;
  refusalReason?: string;
  conflictWarning?: string;
};

export type UploadDocumentInput = {
  title: string;
  revision: string;
  effectiveDate: string;
  category: AviationDocument["category"];
  owner: string;
  status: DocumentStatus;
  filename: string;
  blobUrl?: string;
  blobPathname?: string;
  text: string;
  actor: string;
};
