# Aviation Assistant MVP Architecture

## Goal

Build a Vercel-hosted aviation SOP/document assistant that answers only from uploaded documents, always returns citations plus source excerpts, prefers active revisions, flags conflicts, and refuses unsupported questions.

## Vercel-friendly stack

- Frontend and API: Next.js App Router on Vercel
- Auth: Clerk or Auth0 in production
- File storage: Vercel Blob for uploaded PDFs
- Database: Neon Postgres
- ORM/query layer: Drizzle ORM
- Vector search: `pgvector` in Neon Postgres
- LLM and embeddings: OpenAI via server-side route handlers
- Background work: Vercel Workflow or a queue-driven ingestion endpoint
- Audit logs: Postgres table with immutable upload and query events

## Core data model

### documents

- `id`
- `title`
- `filename`
- `status`
- `revision`
- `effective_date`
- `category`
- `owner`
- `blob_url`
- `page_count`
- `uploaded_at`

### document_chunks

- `id`
- `document_id`
- `section`
- `page`
- `content`
- `excerpt`
- `embedding vector(1536)`
- `priority_score`

### audit_logs

- `id`
- `type`
- `actor`
- `document_id`
- `query`
- `outcome`
- `notes`
- `created_at`

## Retrieval and answer flow

1. User submits a question in the assistant UI.
2. Server embeds the query and searches `document_chunks` with `pgvector`.
3. Ranking boosts active documents and newer effective dates.
4. A conflict pass checks whether archived or competing revisions disagree with the active result.
5. The LLM receives only the retrieved passages plus strict rules to answer, cite, or refuse.
6. The response payload includes answer text, refusal state, citations, excerpts, and any conflict warning.
7. The query is written to `audit_logs`.

## Upload and ingestion flow

1. Client uploads PDF and metadata.
2. Route handler stores the file in Vercel Blob.
3. Metadata row is created in `documents`.
4. Background ingestion parses the PDF text.
5. Parser splits text by headings and page boundaries into chunks.
6. Embeddings are generated per chunk.
7. Chunks are stored in `document_chunks`.
8. Upload audit event is stored.

## Why background jobs

PDF parsing plus embedding can exceed a single request budget. The cleanest Vercel-compatible options are Vercel Workflow or a queue and a separate ingestion route.

## Environment variables

- `OPENAI_API_KEY`
- `DATABASE_URL`
- `BLOB_READ_WRITE_TOKEN`
- `NEXT_PUBLIC_APP_URL`

## Safety rules

- Never answer from model priors alone
- Never hide low-support retrieval
- Prefer active revisions over archived ones
- Surface conflicts explicitly
- Refuse unsupported operational guidance
