import { listAuditLogs } from "@/lib/repository";

export async function getAuditLogs() {
  return listAuditLogs();
}
