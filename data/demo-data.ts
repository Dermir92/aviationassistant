import type { AviationDocument, QueryAuditLog } from "@/types";

export const demoDocuments: AviationDocument[] = [
  {
    id: "sop-flight-deck-001",
    title: "Flight Deck Sterile Cockpit SOP",
    filename: "sterile-cockpit-sop-rev-7.pdf",
    revision: "Rev 7",
    effectiveDate: "2026-02-15",
    uploadedAt: "2026-04-15T18:22:00.000Z",
    status: "active",
    category: "SOP",
    summary:
      "Defines sterile cockpit phases, callout discipline, and non-operational communication restrictions during taxi, takeoff, approach, and landing.",
    pages: 18,
    owner: "Flight Operations",
    conflicts: [],
    chunks: [
      {
        id: "chunk-sterile-1",
        documentId: "sop-flight-deck-001",
        section: "2.1 Sterile Cockpit Rule",
        page: 4,
        priority: 1,
        excerpt:
          "From initial taxi clearance until climb passing 10,000 feet MSL, crew conversation must remain operationally relevant.",
        text:
          "The sterile cockpit rule applies from initial taxi clearance through climb passing 10,000 feet MSL and again from descent through landing and clear of all active runways. During these phases, crew conversation must remain operationally relevant. Non-essential administrative discussion, cabin service coordination unrelated to safety, and personal conversation are prohibited.",
      },
      {
        id: "chunk-sterile-2",
        documentId: "sop-flight-deck-001",
        section: "3.4 Cabin Coordination",
        page: 9,
        priority: 0.95,
        excerpt:
          "Cabin calls during sterile cockpit are limited to safety-critical information, security issues, or captain-requested updates.",
        text:
          "Cabin calls during sterile cockpit are limited to safety-critical information, security issues, or captain-requested updates. Routine service coordination must wait until the sterile cockpit phase is complete unless a safety threat exists.",
      },
    ],
  },
  {
    id: "manual-ground-ops-014",
    title: "Ground Operations Manual",
    filename: "ground-operations-manual-rev-14.pdf",
    revision: "Rev 14",
    effectiveDate: "2025-12-01",
    uploadedAt: "2026-04-14T09:10:00.000Z",
    status: "active",
    category: "Manual",
    summary:
      "Covers aircraft turn procedures, dispatch coordination, deicing triggers, towing handoff, and apron communication standards.",
    pages: 122,
    owner: "Ground Operations",
    conflicts: [
      {
        field: "procedure",
        summary:
          "Pushback headset disconnect timing differs from archived Rev 13 wording.",
        severity: "medium",
        comparedDocumentId: "manual-ground-ops-013",
      },
    ],
    chunks: [
      {
        id: "chunk-ground-1",
        documentId: "manual-ground-ops-014",
        section: "5.2 Pushback Clearance",
        page: 27,
        priority: 0.92,
        excerpt:
          "Headset disconnect is permitted only after brake set confirmation and explicit flight deck hand signal.",
        text:
          "The headset operator may disconnect only after receiving brake set confirmation from the flight deck and the explicit hand signal from the headset lead. If either confirmation is missing, the headset remains connected and pushback is considered incomplete.",
      },
      {
        id: "chunk-ground-2",
        documentId: "manual-ground-ops-014",
        section: "7.8 Deicing Coordination",
        page: 64,
        priority: 0.88,
        excerpt:
          "Dispatch, station operations, and the flight crew must all confirm fluid type and holdover assumptions before departure release.",
        text:
          "When deicing is required, dispatch, station operations, and the flight crew must confirm the planned fluid type, the expected holdover assumptions, and any revised off-block constraints before departure release is accepted.",
      },
    ],
  },
  {
    id: "manual-ground-ops-013",
    title: "Ground Operations Manual",
    filename: "ground-operations-manual-rev-13.pdf",
    revision: "Rev 13",
    effectiveDate: "2025-06-10",
    uploadedAt: "2026-02-20T12:45:00.000Z",
    status: "archived",
    category: "Manual",
    summary:
      "Archived prior revision kept for audit history and comparison during procedure review.",
    pages: 118,
    owner: "Ground Operations",
    conflicts: [],
    chunks: [
      {
        id: "chunk-ground-archived-1",
        documentId: "manual-ground-ops-013",
        section: "5.2 Pushback Clearance",
        page: 26,
        priority: 0.62,
        excerpt:
          "Headset disconnect may occur after brake set confirmation unless instructed otherwise by the pushback lead.",
        text:
          "The headset operator may disconnect after brake set confirmation from the flight deck unless instructed otherwise by the pushback lead. This wording is retained only for historical reference because Rev 14 supersedes it.",
      },
    ],
  },
  {
    id: "proc-cabin-sec-003",
    title: "Cabin Security Reporting Procedure",
    filename: "cabin-security-procedure-rev-3.pdf",
    revision: "Rev 3",
    effectiveDate: "2026-03-30",
    uploadedAt: "2026-04-15T07:30:00.000Z",
    status: "active",
    category: "Procedure",
    summary:
      "Defines immediate reporting paths for cabin disturbances, security concerns, and coordination requirements with the commander.",
    pages: 22,
    owner: "Safety & Security",
    conflicts: [],
    chunks: [
      {
        id: "chunk-cabin-1",
        documentId: "proc-cabin-sec-003",
        section: "4.2 In-Flight Escalation",
        page: 11,
        priority: 0.9,
        excerpt:
          "The senior cabin crew member must notify the commander immediately when a disturbance could affect flight deck workload or security.",
        text:
          "The senior cabin crew member must notify the commander immediately when a disturbance could affect flight deck workload, impede access control, or introduce a security concern. The report must include location, persons involved, and whether restraint support is requested.",
      },
    ],
  },
];

export const demoAuditLogs: QueryAuditLog[] = [
  {
    id: "audit-1",
    type: "upload",
    actor: "ops.manager@carrier.aero",
    createdAt: "2026-04-15T18:24:00.000Z",
    documentId: "sop-flight-deck-001",
    outcome: "indexed",
    notes: "PDF parsed, metadata stored, 12 chunks embedded.",
  },
  {
    id: "audit-2",
    type: "query",
    actor: "captain@carrier.aero",
    createdAt: "2026-04-16T08:10:00.000Z",
    outcome: "answered",
    query: "When does sterile cockpit begin and what cabin calls are allowed?",
    notes: "Answered from 2 active documents with 3 citations.",
  },
  {
    id: "audit-3",
    type: "query",
    actor: "dispatcher@carrier.aero",
    createdAt: "2026-04-16T10:42:00.000Z",
    outcome: "refused",
    query: "Can we delay deicing coordination if ATC slots are tight?",
    notes: "Refused because retrieved support was weak and non-specific.",
  },
];
