import { NextResponse } from "next/server";
import { z } from "zod";

import { setDocumentStatus } from "@/lib/repository";

const requestSchema = z.object({
  status: z.enum(["active", "archived"]),
  actor: z.string().email().or(z.string().min(3)),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const body = await request.json();
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status payload." }, { status: 400 });
  }

  const { id } = await params;
  const document = await setDocumentStatus(id, parsed.data.status, parsed.data.actor);

  if (!document) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  return NextResponse.json({ document });
}
