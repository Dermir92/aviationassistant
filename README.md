# Aviation Assistant

Vercel-hosted MVP for an aviation SOP and document assistant built with Next.js and TypeScript.

## Current MVP scope

- Dashboard
- Document library
- Upload and manage placeholder flow
- Ask assistant page with retrieval-first answer simulation
- Document detail page
- API routes for documents and question answering
- Architecture notes for a production Vercel deployment

## Planned production integrations

- Vercel Blob for PDF storage
- Neon Postgres plus `pgvector` for metadata, chunks, vectors, and audit logs
- OpenAI embeddings and answer generation with a strict grounding prompt
- Vercel Workflow for ingestion jobs

## Current backend behavior

- Live PDF upload route with text extraction and chunking
- Optional Vercel Blob upload for original PDFs
- Optional OpenAI embeddings for chunk and query scoring
- Neon `pgvector` storage and vector-ready schema for chunk retrieval
- In-memory repository fallback for local MVP sessions
- Query route with retrieval, citation payloads, refusal behavior, and audit logging
- Production schema scaffold in [lib/db/schema.ts](/C:/Users/Danni/Desktop/Repos/Aviation%20Assistant/lib/db/schema.ts)

## Run locally

```bash
npm install
npm run dev
```

## Database setup

When `DATABASE_URL` is present, the repository layer will use Neon/Postgres through Drizzle.

```bash
npm run db:generate
npm run db:push
```
