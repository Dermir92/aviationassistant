"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, LoaderCircle, Quote, SearchCheck } from "lucide-react";

import { StatusBadge } from "@/components/ui/status-badge";
import type { AssistantResponse } from "@/types";

const seedQuestion =
  "When does sterile cockpit begin and what cabin calls are allowed during that phase?";

export function AssistantConsole() {
  const [question, setQuestion] = useState(seedQuestion);
  const [response, setResponse] = useState<AssistantResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_420px]">
      <section className="rounded-[32px] border border-white/10 bg-white/[0.04] p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-accent">
              Ask assistant
            </p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white">
              Chat interface with refusal-first answer policy
            </h2>
          </div>
          {response ? (
            <StatusBadge
              label={response.refusal ? "refused" : "supported answer"}
              tone={response.refusal ? "danger" : "success"}
            />
          ) : null}
        </div>

        <div className="mt-8 space-y-5">
          <form
            className="rounded-[28px] border border-white/10 bg-white/[0.03] p-4"
            onSubmit={(event) => {
              event.preventDefault();
              setError(null);

              startTransition(async () => {
                const apiResponse = await fetch("/api/ask", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    question,
                    actor: "captain@carrier.aero",
                  }),
                });

                const payload = await apiResponse.json();

                if (!apiResponse.ok) {
                  setError(payload.error ?? "Question failed.");
                  setResponse(null);
                  return;
                }

                setResponse(payload);
              });
            }}
          >
            <label className="block">
              <span className="text-sm text-mist/60">Ask a question about uploaded SOPs</span>
              <textarea
                className="mt-3 min-h-28 w-full rounded-3xl border border-white/10 bg-slate-950/40 px-4 py-4 text-white outline-none placeholder:text-mist/30"
                placeholder="What is the required pushback headset disconnect sequence?"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
              />
            </label>
            <button
              type="submit"
              disabled={isPending}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-slate-950 disabled:opacity-60"
            >
              {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
              Ask with retrieval
            </button>
          </form>

          {error ? (
            <div className="rounded-[28px] border border-rose-300/20 bg-rose-300/10 p-6">
              <p className="text-sm font-semibold text-rose-50">Request failed</p>
              <p className="mt-3 text-sm leading-6 text-rose-50/85">{error}</p>
            </div>
          ) : null}

          {response ? (
            <>
              <div className="ml-auto max-w-3xl rounded-[28px] border border-white/10 bg-accent/12 p-5">
                <p className="text-sm font-medium text-accentWarm">Question</p>
                <p className="mt-3 text-base leading-7 text-white">{question}</p>
              </div>

              <div className="max-w-4xl rounded-[28px] border border-white/10 bg-slate-950/40 p-6">
                <div className="flex items-center gap-3">
                  <SearchCheck className="h-5 w-5 text-accent" />
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-mist/60">
                    Answer
                  </p>
                </div>
                <p className="mt-4 text-base leading-7 text-mist/82">{response.answer}</p>

                {response.refusalReason ? (
                  <div className="mt-5 rounded-3xl border border-rose-300/20 bg-rose-300/10 p-4 text-sm leading-6 text-rose-50/85">
                    {response.refusalReason}
                  </div>
                ) : null}

                {response.conflictWarning ? (
                  <div className="mt-5 rounded-3xl border border-amber-300/20 bg-amber-300/10 p-4 text-sm leading-6 text-amber-50/85">
                    {response.conflictWarning}
                  </div>
                ) : null}

                <div className="mt-6">
                  <p className="text-sm font-semibold text-white">Citations</p>
                  <div className="mt-3 grid gap-3">
                    {response.citations.length ? (
                      response.citations.map((citation) => (
                        <div
                          key={`${citation.documentId}-${citation.section}-${citation.page}`}
                          className="rounded-3xl border border-white/10 bg-white/[0.03] p-4"
                        >
                          <div className="flex flex-wrap items-center gap-3">
                            <StatusBadge
                              label={citation.status}
                              tone={citation.status === "active" ? "success" : "warn"}
                            />
                            <p className="text-sm font-medium text-white">
                              {citation.documentName}
                            </p>
                          </div>
                          <p className="mt-3 text-sm text-mist/70">
                            Page {citation.page} • {citation.revision}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-mist/65">
                        No citations were returned because the assistant refused to answer.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </section>

      <aside className="space-y-4">
        <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
          <div className="flex items-center gap-3">
            <Quote className="h-5 w-5 text-accent" />
            <h3 className="text-2xl font-semibold text-white">Source excerpts</h3>
          </div>
          <div className="mt-6 space-y-4">
            {response?.citations.length ? (
              response.citations.map((citation) => (
                <article
                  key={`${citation.documentId}-${citation.page}-excerpt`}
                  className="rounded-3xl border border-white/10 bg-slate-950/30 p-5"
                >
                  <p className="text-sm font-semibold text-white">{citation.documentName}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.2em] text-mist/45">
                    Page {citation.page}
                  </p>
                  <p className="mt-4 text-sm leading-6 text-mist/75">"{citation.excerpt}"</p>
                </article>
              ))
            ) : (
              <p className="text-sm leading-6 text-mist/65">
                Ask a question to view the exact source excerpts used in the answer.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-[28px] border border-rose-300/20 bg-rose-300/10 p-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-100" />
            <h3 className="text-xl font-semibold text-rose-50">Refusal condition</h3>
          </div>
          <p className="mt-4 text-sm leading-6 text-rose-50/85">
            If retrieval does not produce enough clean and explicit support, the
            assistant should refuse instead of guessing.
          </p>
        </div>
      </aside>
    </div>
  );
}
