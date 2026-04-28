import { put } from "@vercel/blob";

import { hasBlob } from "@/lib/env";

function sanitizeFilename(filename: string) {
  return filename.replace(/[^a-zA-Z0-9._-]+/g, "-").toLowerCase();
}

export async function storePdfInBlob(file: File) {
  if (!hasBlob()) {
    return null;
  }

  const pathname = `documents/${Date.now()}-${sanitizeFilename(file.name)}`;

  try {
    const blob = await put(pathname, file, {
      access: "private",
      addRandomSuffix: false,
    });

    return {
      url: blob.url,
      pathname: blob.pathname,
    };
  } catch {
    return null;
  }
}
