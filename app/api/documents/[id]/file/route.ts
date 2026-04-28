import { get as getBlob } from "@vercel/blob";
import { NextResponse } from "next/server";

import { getDocumentById } from "@/lib/documents";
import { hasBlob } from "@/lib/env";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const document = await getDocumentById(id);

  if (!document) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  if (!hasBlob() || !document.blobPathname) {
    return NextResponse.json(
      { error: "Private blob storage is not configured for this document." },
      { status: 404 },
    );
  }

  try {
    const blob = await getBlob(document.blobPathname, {
      access: "private",
    });

    if (!blob) {
      return NextResponse.json(
        { error: "Private blob was not found for this document." },
        { status: 404 },
      );
    }

    return new Response(blob.stream, {
      headers: {
        "Content-Type": blob.blob.contentType || "application/pdf",
        "Content-Disposition": `inline; filename="${document.filename}"`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to read the private blob for this document." },
      { status: 500 },
    );
  }
}
