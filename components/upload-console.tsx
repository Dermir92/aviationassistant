"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, FileUp, LoaderCircle, ShieldCheck, Workflow } from "lucide-react";

import { StatusBadge } from "@/components/ui/status-badge";
import type { AviationDocument } from "@/types";

const defaultActor = "ops.manager@carrier.aero";

export function UploadConsole() {
  const [result, setResult] = useState<AviationDocument | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
      <div className="rounded-[28px] border border-dashed border-white/15 bg-slate-950/30 p-8">
        <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
          <div className="rounded-full border border-white/10 bg-white/5 p-4">
            <FileUp className="h-7 w-7 text-accent" />
          </div>
          <h3 className="mt-5 text-2xl font-semibold text-white">PDF intake</h3>
          <p className="mt-3 max-w-md text-sm leading-6 text-mist/70">
            Upload a real PDF, attach controlled metadata, and let the ingestion route
            extract text, create chunks, and write an audit event.
          </p>

          <form
            className="mt-8 grid w-full max-w-xl gap-3 text-left"
            onSubmit={(event) => {
              event.preventDefault();
              setError(null);
              const form = event.currentTarget;
              const formData = new FormData(form);

              startTransition(async () => {
                const response = await fetch("/api/documents", {
                  method: "POST",
                  body: formData,
                });

                const payload = await response.json();

                if (!response.ok) {
                  setResult(null);
                  setError(payload.error ?? "Upload failed.");
                  return;
                }

                setResult(payload.document);
                form.reset();
              });
            }}
          >
            <label className="grid gap-2">
              <span className="text-sm text-mist/70">PDF file</span>
              <input
                name="file"
                type="file"
                accept="application/pdf"
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white"
                required
              />
            </label>
            <label className="grid gap-2">
              <span className="text-sm text-mist/70">Document title</span>
              <input
                name="title"
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-mist/35"
                placeholder="Line Operations Manual"
                required
              />
            </label>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm text-mist/70">Revision</span>
                <input
                  name="revision"
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-mist/35"
                  placeholder="Rev 8"
                  required
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm text-mist/70">Effective date</span>
                <input
                  name="effectiveDate"
                  type="date"
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  required
                />
              </label>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm text-mist/70">Category</span>
                <select
                  name="category"
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  defaultValue="SOP"
                >
                  <option value="SOP">SOP</option>
                  <option value="Manual">Manual</option>
                  <option value="Procedure">Procedure</option>
                  <option value="Bulletin">Bulletin</option>
                </select>
              </label>
              <label className="grid gap-2">
                <span className="text-sm text-mist/70">Status</span>
                <select
                  name="status"
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  defaultValue="active"
                >
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm text-mist/70">Owner</span>
                <input
                  name="owner"
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-mist/35"
                  placeholder="Flight Operations"
                  required
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm text-mist/70">Actor</span>
                <input
                  name="actor"
                  defaultValue={defaultActor}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  required
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={isPending}
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-slate-950 disabled:opacity-60"
            >
              {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
              Upload and index
            </button>
          </form>
        </div>
      </div>

      <div className="space-y-4">
        {[
          {
            icon: Workflow,
            title: "Ingestion pipeline",
            body: "The route parses the PDF, chunks extracted text, checks for revision conflicts, and stores the result in the active repository state.",
          },
          {
            icon: ShieldCheck,
            title: "Safety controls",
            body: "Uploads require explicit metadata and preserve active versus archived state so retrieval favors the current controlled set.",
          },
        ].map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6"
          >
            <Icon className="h-5 w-5 text-accent" />
            <h3 className="mt-4 text-xl font-semibold text-white">{title}</h3>
            <p className="mt-3 text-sm leading-6 text-mist/70">{body}</p>
          </div>
        ))}

        {error ? (
          <div className="rounded-[28px] border border-rose-300/20 bg-rose-300/10 p-6">
            <p className="text-sm font-semibold text-rose-50">Upload refused</p>
            <p className="mt-3 text-sm leading-6 text-rose-50/85">{error}</p>
          </div>
        ) : null}

        {result ? (
          <div className="rounded-[28px] border border-emerald-300/20 bg-emerald-300/10 p-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-100" />
              <p className="text-lg font-semibold text-emerald-50">Indexed successfully</p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <StatusBadge label={result.status} tone="success" />
              <p className="text-sm text-emerald-50/90">
                {result.title} • {result.revision}
              </p>
            </div>
            <p className="mt-3 text-sm leading-6 text-emerald-50/85">
              Parsed {result.chunks.length} chunks across {result.pages} pages. The new
              document is immediately available to retrieval in this running MVP session.
            </p>
            <p className="mt-3 text-sm leading-6 text-emerald-50/85">
              {result.blobPathname
                ? "Original PDF stored in private Blob storage."
                : "Blob storage is not configured, so the original PDF is not yet persisted remotely."}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
