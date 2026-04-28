import type { AviationDocument } from "@/types";
import { getDocument, listDocuments } from "@/lib/repository";

export async function getDocuments() {
  return listDocuments();
}

export async function getDocumentById(id: string) {
  return getDocument(id);
}

export async function getActiveDocuments() {
  const documents = await listDocuments();
  return documents.filter((document) => document.status === "active");
}

export function sortDocumentsForRetrieval(documents: AviationDocument[]) {
  return [...documents].sort((left, right) => {
    if (left.status !== right.status) {
      return left.status === "active" ? -1 : 1;
    }

    return (
      new Date(right.effectiveDate).getTime() - new Date(left.effectiveDate).getTime()
    );
  });
}
