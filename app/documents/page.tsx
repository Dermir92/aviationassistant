import Link from "next/link";
import { ArrowUpRight, FileStack, TriangleAlert } from "lucide-react";

import { StatusBadge } from "@/components/ui/status-badge";
import { getDocuments, sortDocumentsForRetrieval } from "@/lib/documents";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const documents = sortDocumentsForRetrieval(await getDocuments());

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-accent">
            Document Library
          </p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white">
            Controlled documents and revision state
          </h2>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-mist/72">
          Active documents rank above archived content in retrieval.
        </div>
      </section>

      <div className="space-y-4">
        {documents.map((document) => (
          <article
            key={document.id}
            className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-2xl font-semibold text-white">{document.title}</h3>
                  <StatusBadge
                    label={document.status}
                    tone={document.status === "active" ? "success" : "warn"}
                  />
                </div>
                <p className="mt-3 text-sm leading-6 text-mist/70">{document.summary}</p>
              </div>

              <Link
                href={`/documents/${document.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10"
              >
                Open detail
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-mist/45">Revision</p>
                <p className="mt-2 text-sm font-medium text-white">{document.revision}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-mist/45">Effective</p>
                <p className="mt-2 text-sm font-medium text-white">{document.effectiveDate}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-mist/45">Pages</p>
                <p className="mt-2 text-sm font-medium text-white">{document.pages}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-mist/45">Chunks</p>
                <p className="mt-2 text-sm font-medium text-white">{document.chunks.length}</p>
              </div>
            </div>

            {document.conflicts.length > 0 ? (
              <div className="mt-5 rounded-3xl border border-amber-300/20 bg-amber-300/10 p-5">
                <div className="flex items-center gap-3">
                  <TriangleAlert className="h-4 w-4 text-amber-100" />
                  <p className="text-sm font-semibold text-amber-50">
                    Conflict signals detected
                  </p>
                </div>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-amber-50/85">
                  {document.conflicts.map((conflict) => (
                    <li key={`${document.id}-${conflict.comparedDocumentId}`}>
                      {conflict.summary}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="mt-5 flex items-center gap-2 text-sm text-mist/65">
                <FileStack className="h-4 w-4 text-accent" />
                No active conflict signals on this revision.
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
