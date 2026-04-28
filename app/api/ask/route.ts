import { NextResponse } from "next/server";
import { z } from "zod";

import { answerWithEvidence } from "@/lib/rag";

const requestSchema = z.object({
  question: z.string().min(5),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "A valid question is required." },
      { status: 400 },
    );
  }

  const response = await answerWithEvidence(
    parsed.data.question,
    body.actor ?? "operator@local",
  );

  return NextResponse.json(response);
}
