import { NextResponse } from "next/server";
import { z } from "zod";

import { storePdfInBlob } from "@/lib/blob";
import { parsePdfBuffer } from "@/lib/pdf";
import { getDocuments } from "@/lib/documents";
import { hasProductionBackends } from "@/lib/env";
import { ingestUploadedDocument } from "@/lib/repository";

const metadataSchema = z.object({
  title: z.string().min(3),
  revision: z.string().min(1),
  effectiveDate: z.string().min(1),
  category: z.enum(["SOP", "Manual", "Procedure", "Bulletin"]),
  owner: z.string().min(2),
  status: z.enum(["active", "archived"]),
  actor: z.string().email().or(z.string().min(3)),
});

export async function GET() {
  return NextResponse.json({
    documents: await getDocuments(),
    backendMode: hasProductionBackends() ? "production-ready" : "in-memory-demo",
  });
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "A PDF file is required." }, { status: 400 });
  }

  const parsedMetadata = metadataSchema.safeParse({
    title: formData.get("title"),
    revision: formData.get("revision"),
    effectiveDate: formData.get("effectiveDate"),
    category: formData.get("category"),
    owner: formData.get("owner"),
    status: formData.get("status"),
    actor: formData.get("actor"),
  });

  if (!parsedMetadata.success) {
    return NextResponse.json(
      { error: "Missing or invalid document metadata." },
      { status: 400 },
    );
  }

  if (!file.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ error: "Only PDF uploads are supported." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const parsed = await parsePdfBuffer(buffer);
  const blob = await storePdfInBlob(file);

  if (!parsed.text || parsed.text.length < 120) {
    return NextResponse.json(
      { error: "The PDF text could not be extracted with enough content." },
      { status: 422 },
    );
  }

  const document = await ingestUploadedDocument({
    ...parsedMetadata.data,
    filename: file.name,
    blobUrl: blob?.url,
    blobPathname: blob?.pathname,
    text: parsed.text,
  });

  return NextResponse.json(
    {
      document,
      backendMode: hasProductionBackends() ? "production-ready" : "in-memory-demo",
    },
    { status: 201 },
  );
}
