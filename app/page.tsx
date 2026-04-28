import Link from "next/link";
import { AlertTriangle, ArrowRight, BookMarked, Clock3, ShieldCheck, Upload } from "lucide-react";

import { StatusBadge } from "@/components/ui/status-badge";
import { getAuditLogs } from "@/lib/audit";
import { getDocuments } from "@/lib/documents";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const documents = await getDocuments();
  const auditLogs = await getAuditLogs();
  const activeDocuments = documents.filter((document) => document.status === "active");
  const archivedDocuments = documents.filter((document) => document.status === "archived");
  const conflictCount = documents.reduce(
    (total, document) => total + document.conflicts.length,
    0,
  );

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.04] shadow-panel">
        <div className="grid gap-8 p-6 lg:grid-cols-[1.2fr_0.8fr] lg:p-8">
          <div>
            <StatusBadge label="Retrieval-first MVP" tone="success" />
            <h2 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Evidence-locked answers for SOPs, manuals, and live procedure history.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-mist/72">
              Upload controlled aviation documents, parse and chunk them, retrieve the
              strongest passages, and answer only when evidence is sufficient. Every
              answer is paired with citations and source excerpts.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/upload"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-accent/90"
              >
                Upload a document
                <Upload className="h-4 w-4" />
              </Link>
              <Link
                href="/assistant"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Ask the assistant
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-[28px] border border-white/10 bg-slate-950/40 p-5">
              <p className="text-sm text-mist/60">Controlled documents</p>
              <p className="mt-3 text-4xl font-semibold text-white">{documents.length}</p>
              <p className="mt-2 text-sm text-mist/70">
                {activeDocuments.length} active, {archivedDocuments.length} archived
              </p>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-slate-950/40 p-5">
              <p className="text-sm text-mist/60">Conflict signals</p>
              <p className="mt-3 text-4xl font-semibold text-white">{conflictCount}</p>
              <p className="mt-2 text-sm text-mist/70">
                surfaced during retrieval and revision review
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-mist/60">Current document posture</p>
              <h3 className="mt-2 text-2xl font-semibold text-white">Active set</h3>
            </div>
            <ShieldCheck className="h-5 w-5 text-accent" />
          </div>
          <div className="mt-6 space-y-4">
            {activeDocuments.map((document) => (
              <div
                key={document.id}
                className="rounded-3xl border border-white/10 bg-slate-950/30 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-white">{document.title}</p>
                    <p className="mt-1 text-sm text-mist/65">
                      {document.revision} • Effective {document.effectiveDate}
                    </p>
                  </div>
                  <StatusBadge label={document.status} tone="success" />
                </div>
                <p className="mt-4 text-sm leading-6 text-mist/72">{document.summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-mist/60">Audit trail</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Recent events</h3>
              </div>
              <Clock3 className="h-5 w-5 text-accentWarm" />
            </div>
            <div className="mt-6 space-y-4">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-3xl border border-white/10 bg-slate-950/30 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <StatusBadge
                      label={log.outcome}
                      tone={log.outcome === "refused" ? "danger" : "default"}
                    />
                    <p className="text-xs text-mist/55">{log.createdAt.slice(0, 16)}</p>
                  </div>
                  <p className="mt-3 text-sm font-medium text-white">
                    {log.query ?? log.documentId ?? "System event"}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-mist/68">{log.notes}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-amber-300/20 bg-amber-300/10 p-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-100" />
              <p className="text-lg font-semibold text-amber-50">Safety posture</p>
            </div>
            <p className="mt-3 text-sm leading-6 text-amber-50/85">
              The assistant refuses unsupported procedural guidance, prioritizes active
              revisions, and flags conflicting language whenever archived wording could
              alter an operational step.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: BookMarked,
            title: "Metadata-first document control",
            body: "Store revision, effective date, owner, status, and filename with each upload so retrieval can prefer the current controlled set.",
          },
          {
            icon: ShieldCheck,
            title: "Citation-first answer generation",
            body: "Every response is grounded in retrieved chunks and returned alongside page-level citations and side-panel excerpts.",
          },
          {
            icon: AlertTriangle,
            title: "Conflict-aware retrieval",
            body: "The MVP highlights revision conflicts instead of blending contradictory procedures into one answer.",
          },
        ].map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6"
          >
            <Icon className="h-5 w-5 text-accent" />
            <h3 className="mt-5 text-xl font-semibold text-white">{title}</h3>
            <p className="mt-3 text-sm leading-6 text-mist/70">{body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
