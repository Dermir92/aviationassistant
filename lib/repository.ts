import { and, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";

import { demoAuditLogs, demoDocuments } from "@/data/demo-data";
import { splitIntoChunks } from "@/lib/chunking";
import { detectConflicts } from "@/lib/conflicts";
import { getDb } from "@/lib/db/client";
import { mapDbAudit, mapDbDocument } from "@/lib/db/mappers";
import { auditLogs, documentChunks, documents } from "@/lib/db/schema";
import { embedTexts } from "@/lib/embeddings";
import type {
  AviationDocument,
  DocumentStatus,
  QueryAuditLog,
  UploadDocumentInput,
} from "@/types";

type Store = {
  documents: AviationDocument[];
  auditLogs: QueryAuditLog[];
};

declare global {
  // eslint-disable-next-line no-var
  var __aviationAssistantStore: Store | undefined;
}

function getStore() {
  if (!globalThis.__aviationAssistantStore) {
    globalThis.__aviationAssistantStore = {
      documents: structuredClone(demoDocuments),
      auditLogs: structuredClone(demoAuditLogs),
    };
  }

  return globalThis.__aviationAssistantStore;
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function tryDb<T>(work: (db: NonNullable<ReturnType<typeof getDb>>) => Promise<T>) {
  const db = getDb();

  if (!db) {
    return null;
  }

  try {
    return await work(db);
  } catch {
    return null;
  }
}

async function listDocumentsFromDb() {
  return tryDb(async (db) => {
    const rawDocuments = await db.select().from(documents).orderBy(desc(documents.uploadedAt));

    if (rawDocuments.length === 0) {
      return [];
    }

    const ids = rawDocuments.map((document) => document.id);
    const rawChunks = await db
      .select()
      .from(documentChunks)
      .where(inArray(documentChunks.documentId, ids));

    return rawDocuments.map((document) =>
      mapDbDocument(
        document,
        rawChunks.filter((chunk) => chunk.documentId === document.id),
      ),
    );
  });
}

async function getDocumentFromDb(id: string) {
  return tryDb(async (db) => {
    const rawDocument = await db.query.documents.findFirst({
      where: eq(documents.id, id),
    });

    if (!rawDocument) {
      return null;
    }

    const rawChunks = await db
      .select()
      .from(documentChunks)
      .where(eq(documentChunks.documentId, id));

    return mapDbDocument(rawDocument, rawChunks);
  });
}

async function listAuditLogsFromDb() {
  return tryDb(async (db) => {
    const rows = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt));
    return rows.map(mapDbAudit);
  });
}

export async function listDocuments() {
  const dbDocuments = await listDocumentsFromDb();
  return dbDocuments ?? getStore().documents;
}

export async function getDocument(id: string) {
  const dbDocument = await getDocumentFromDb(id);

  if (dbDocument !== null) {
    return dbDocument;
  }

  return getStore().documents.find((document) => document.id === id) ?? null;
}

export async function listAuditLogs() {
  const dbLogs = await listAuditLogsFromDb();
  return dbLogs ?? [...getStore().auditLogs].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export async function appendAuditLog(
  log: Omit<QueryAuditLog, "id" | "createdAt"> & { createdAt?: string },
) {
  const entry: QueryAuditLog = {
    id: makeId("audit"),
    createdAt: log.createdAt ?? new Date().toISOString(),
    ...log,
  };

  const dbWrite = await tryDb(async (db) => {
    await db.insert(auditLogs).values({
      id: entry.id,
      type: entry.type,
      actor: entry.actor,
      createdAt: new Date(entry.createdAt),
      documentId: entry.documentId ?? null,
      query: entry.query ?? null,
      outcome: entry.outcome,
      notes: entry.notes,
    });

    return entry;
  });

  if (dbWrite) {
    return dbWrite;
  }

  const store = getStore();
  store.auditLogs.unshift(entry);
  return entry;
}

async function persistDocumentToDb(document: AviationDocument) {
  return tryDb(async (db) => {
    await db.insert(documents).values({
      id: document.id,
      title: document.title,
      filename: document.filename,
      blobUrl: document.blobUrl ?? null,
      blobPathname: document.blobPathname ?? null,
      revision: document.revision,
      effectiveDate: document.effectiveDate,
      uploadedAt: new Date(document.uploadedAt),
      status: document.status,
      category: document.category,
      summary: document.summary,
      pages: document.pages,
      owner: document.owner,
      conflicts: document.conflicts,
    });

    if (document.chunks.length > 0) {
      await db.insert(documentChunks).values(
        document.chunks.map((chunk) => ({
          id: chunk.id,
          documentId: chunk.documentId,
          section: chunk.section,
          page: chunk.page,
          text: chunk.text,
          excerpt: chunk.excerpt,
          priority: Math.round(chunk.priority * 1000),
          embedding: chunk.embedding ?? null,
        })),
      );
    }

    return document;
  });
}

export async function ingestUploadedDocument(input: UploadDocumentInput) {
  const currentDocuments = await listDocuments();
  const id = makeId("doc");
  const chunks = splitIntoChunks(input.text, id);
  const embeddings = await embedTexts(chunks.map((chunk) => chunk.text));

  const enrichedChunks = chunks.map((chunk, index) => ({
    ...chunk,
    embedding: embeddings[index] ?? undefined,
  }));

  const conflicts = detectConflicts(
    {
      id,
      title: input.title,
      revision: input.revision,
      effectiveDate: input.effectiveDate,
      chunks: enrichedChunks,
    },
    currentDocuments,
  );

  const document: AviationDocument = {
    id,
    title: input.title,
    filename: input.filename,
    blobUrl: input.blobUrl,
    blobPathname: input.blobPathname,
    revision: input.revision,
    effectiveDate: input.effectiveDate,
    uploadedAt: new Date().toISOString(),
    status: input.status,
    category: input.category,
    summary:
      enrichedChunks[0]?.excerpt ?? "Uploaded document awaiting summary generation.",
    pages: Math.max(...enrichedChunks.map((chunk) => chunk.page), 1),
    owner: input.owner,
    conflicts,
    chunks: enrichedChunks,
  };

  const dbDocument = await persistDocumentToDb(document);

  if (!dbDocument) {
    getStore().documents.unshift(document);
  }

  await appendAuditLog({
    type: "upload",
    actor: input.actor,
    documentId: id,
    outcome: "indexed",
    notes: `Uploaded ${input.filename}, parsed ${enrichedChunks.length} chunks, stored as ${input.status}.`,
  });

  return document;
}

export async function setDocumentStatus(
  id: string,
  status: AviationDocument["status"],
  actor: string,
) {
  const dbResult = await tryDb(async (db) => {
    await db.update(documents).set({ status }).where(eq(documents.id, id));
    return getDocument(id);
  });

  if (dbResult) {
    await appendAuditLog({
      type: "upload",
      actor,
      documentId: id,
      outcome: "indexed",
      notes: `Document status changed to ${status}.`,
    });

    return dbResult;
  }

  const store = getStore();
  const document = store.documents.find((item) => item.id === id) ?? null;

  if (!document) {
    return null;
  }

  document.status = status;

  await appendAuditLog({
    type: "upload",
    actor,
    documentId: id,
    outcome: "indexed",
    notes: `Document status changed to ${status}.`,
  });

  return document;
}

export async function findSiblingDocuments(title: string, excludeId?: string) {
  const docs = await listDocuments();
  return docs.filter(
    (document) =>
      document.title.toLowerCase() === title.toLowerCase() && document.id !== excludeId,
  );
}

export async function vectorSearchDocumentChunks(
  queryEmbedding: number[],
  limit = 8,
) {
  const dbResult = await tryDb(async (db) => {
    const embeddingLiteral = `[${queryEmbedding.join(",")}]`;
    const rows = await db
      .select({
        documentId: documents.id,
        documentName: documents.title,
        revision: documents.revision,
        status: documents.status,
        section: documentChunks.section,
        page: documentChunks.page,
        excerpt: documentChunks.excerpt,
        text: documentChunks.text,
        priority: documentChunks.priority,
        similarity: sql<number>`1 - (${documentChunks.embedding} <=> ${embeddingLiteral}::vector)`,
      })
      .from(documentChunks)
      .innerJoin(documents, eq(documentChunks.documentId, documents.id))
      .where(isNotNull(documentChunks.embedding))
      .orderBy(sql`(${documentChunks.embedding} <=> ${embeddingLiteral}::vector) asc`)
      .limit(limit);

    return rows.map((row) => ({
      ...row,
      status: row.status as DocumentStatus,
    }));
  });

  return dbResult ?? [];
}
