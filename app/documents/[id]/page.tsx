import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink, FileText, ShieldAlert } from "lucide-react";

import { StatusBadge } from "@/components/ui/status-badge";
import { getDocumentById } from "@/lib/documents";

export const dynamic = "force-dynamic";

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const document = await getDocumentById(id);

  if (!document) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[32px] border border-white/10 bg-white/[0.04] p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-accent">
                Document detail
              </p>
              <StatusBadge
                label={document.status}
                tone={document.status === "active" ? "success" : "warn"}
              />
            </div>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white">
              {document.title}
            </h2>
            <p className="mt-4 text-base leading-7 text-mist/72">{document.summary}</p>
          </div>
          {document.blobPathname ? (
            <Link
              href={`/api/documents/${document.id}/file`}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10"
            >
              Open private PDF
              <ExternalLink className="h-4 w-4" />
            </Link>
          ) : null}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {[
            ["Filename", document.filename],
            ["Revision", document.revision],
            ["Effective date", document.effectiveDate],
            ["Owner", document.owner],
            ["Pages", String(document.pages)],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-3xl border border-white/10 bg-slate-950/30 p-4"
            >
              <p className="text-xs uppercase tracking-[0.2em] text-mist/45">{label}</p>
              <p className="mt-2 text-sm font-medium text-white">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-accent" />
            <h3 className="text-2xl font-semibold text-white">Indexed chunks</h3>
          </div>
          <div className="mt-6 space-y-4">
            {document.chunks.map((chunk) => (
              <article
                key={chunk.id}
                className="rounded-3xl border border-white/10 bg-slate-950/30 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-white">{chunk.section}</p>
                    <p className="mt-1 text-sm text-mist/60">Page {chunk.page}</p>
                  </div>
                  <StatusBadge label={`priority ${chunk.priority.toFixed(2)}`} />
                </div>
                <p className="mt-4 text-sm leading-7 text-mist/72">{chunk.text}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
            <h3 className="text-2xl font-semibold text-white">Conflict review</h3>
            {document.conflicts.length ? (
              <div className="mt-5 space-y-4">
                {document.conflicts.map((conflict) => (
                  <div
                    key={`${conflict.comparedDocumentId}-${conflict.field}`}
                    className="rounded-3xl border border-amber-300/20 bg-amber-300/10 p-5"
                  >
                    <p className="text-sm font-semibold text-amber-50">
                      {conflict.field} • {conflict.severity} severity
                    </p>
                    <p className="mt-3 text-sm leading-6 text-amber-50/85">
                      {conflict.summary}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-sm leading-6 text-mist/68">
                No known conflicts detected for this controlled revision.
              </p>
            )}
          </div>

          <div className="rounded-[28px] border border-rose-300/20 bg-rose-300/10 p-6">
            <div className="flex items-center gap-3">
              <ShieldAlert className="h-5 w-5 text-rose-100" />
              <h3 className="text-xl font-semibold text-rose-50">Answering guardrail</h3>
            </div>
            <p className="mt-4 text-sm leading-6 text-rose-50/85">
              This document can only contribute to answers when the retrieved chunk is
              explicit enough to support the exact procedural claim being asked.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
