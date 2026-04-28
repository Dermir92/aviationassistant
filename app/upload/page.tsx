import { UploadConsole } from "@/components/upload-console";

export default function UploadPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-[32px] border border-white/10 bg-white/[0.04] p-6 lg:p-8">
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-accent">
          Upload and manage
        </p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white">
          Ingest PDFs with metadata, chunking, indexing, and audit logging.
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-mist/72">
          This page now posts to a live route handler that parses a PDF, builds chunks,
          checks for revision conflicts, and writes an audit event into the running MVP
          repository state.
        </p>
      </section>

      <UploadConsole />
    </div>
  );
}
