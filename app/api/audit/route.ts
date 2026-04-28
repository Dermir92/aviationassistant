import { NextResponse } from "next/server";

import { getAuditLogs } from "@/lib/audit";

export async function GET() {
  return NextResponse.json({ logs: await getAuditLogs() });
}
