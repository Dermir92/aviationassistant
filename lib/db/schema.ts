import { index, integer, jsonb, pgTable, text, timestamp, vector } from "drizzle-orm/pg-core";

export const documents = pgTable("documents", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  filename: text("filename").notNull(),
  blobUrl: text("blob_url"),
  blobPathname: text("blob_pathname"),
  revision: text("revision").notNull(),
  effectiveDate: text("effective_date").notNull(),
  uploadedAt: timestamp("uploaded_at", { withTimezone: true }).notNull(),
  status: text("status").notNull(),
  category: text("category").notNull(),
  summary: text("summary").notNull(),
  pages: integer("pages").notNull(),
  owner: text("owner").notNull(),
  conflicts: jsonb("conflicts").notNull(),
});

export const documentChunks = pgTable(
  "document_chunks",
  {
    id: text("id").primaryKey(),
    documentId: text("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    section: text("section").notNull(),
    page: integer("page").notNull(),
    text: text("text").notNull(),
    excerpt: text("excerpt").notNull(),
    priority: integer("priority_basis_points").notNull(),
    embedding: vector("embedding", { dimensions: 1536 }),
  },
  (table) => [
    index("document_chunks_embedding_idx").using(
      "hnsw",
      table.embedding.op("vector_cosine_ops"),
    ),
  ],
);

export const auditLogs = pgTable("audit_logs", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  actor: text("actor").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  documentId: text("document_id"),
  query: text("query"),
  outcome: text("outcome").notNull(),
  notes: text("notes").notNull(),
});
