/**
 * lib/repositories/proposals-repository.ts
 * Repository SQLite pour l'historique local des propositions.
 */

import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";

export const PROPOSAL_STATUSES = [
  "brouillon",
  "brief généré",
  "offre générée",
  "proposition générée",
  "contrôle validé",
  "contrôle à corriger",
  "pdf généré",
  "envoyé",
  "gagné",
  "perdu",
  "archivé",
] as const;

export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

export interface SaveProposalInput {
  id?: string;
  title: string;
  prospectName: string;
  companyName: string;
  sector: string;
  sourceName: string;
  status: ProposalStatus;
  rawText: string;
  brief?: unknown;
  offer?: unknown;
  proposal?: unknown;
  review?: unknown;
  pdfFileName?: string | null;
  pdfGeneratedAt?: string | null;
}

export interface UpdateProposalInput {
  status?: ProposalStatus;
  proposal?: unknown;
  review?: unknown;
  pdfFileName?: string | null;
  pdfGeneratedAt?: string | null;
}

export interface ProposalListItem {
  id: string;
  title: string;
  prospectName: string;
  companyName: string;
  sector: string;
  status: ProposalStatus;
  createdAt: string;
  updatedAt: string;
  qualityScore: number | null;
}

export interface ProposalDetail extends ProposalListItem {
  sourceName: string;
  rawText: string;
  brief: unknown | null;
  offer: unknown | null;
  proposal: unknown | null;
  review: unknown | null;
  pdfFileName: string | null;
  pdfGeneratedAt: string | null;
}

interface ProposalRow {
  id: string;
  title: string;
  prospect_name: string;
  company_name: string;
  sector: string;
  source_name: string;
  status: ProposalStatus;
  raw_text: string;
  brief_json: string | null;
  offer_json: string | null;
  proposal_json: string | null;
  review_json: string | null;
  pdf_file_name: string | null;
  pdf_generated_at: string | null;
  created_at: string;
  updated_at: string;
}

function jsonString(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  return JSON.stringify(value);
}

function parseJson(value: string | null): unknown | null {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function cleanString(value: string | undefined, fallback = "Non précisé"): string {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

export function isProposalStatus(value: unknown): value is ProposalStatus {
  return typeof value === "string" && PROPOSAL_STATUSES.includes(value as ProposalStatus);
}

function qualityScoreFromReview(reviewJson: string | null): number | null {
  const review = parseJson(reviewJson);
  if (!review || typeof review !== "object") return null;
  const score = (review as Record<string, unknown>).score_global;
  return typeof score === "number" && Number.isFinite(score) ? score : null;
}

function toListItem(row: ProposalRow): ProposalListItem {
  return {
    id: row.id,
    title: row.title,
    prospectName: row.prospect_name,
    companyName: row.company_name,
    sector: row.sector,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    qualityScore: qualityScoreFromReview(row.review_json),
  };
}

function toDetail(row: ProposalRow): ProposalDetail {
  return {
    ...toListItem(row),
    sourceName: row.source_name,
    rawText: row.raw_text,
    brief: parseJson(row.brief_json),
    offer: parseJson(row.offer_json),
    proposal: parseJson(row.proposal_json),
    review: parseJson(row.review_json),
    pdfFileName: row.pdf_file_name,
    pdfGeneratedAt: row.pdf_generated_at,
  };
}

export function saveProposal(input: SaveProposalInput): { id: string } {
  const db = getDb();
  const now = new Date().toISOString();
  const id = input.id || randomUUID();
  const existing = db.prepare("SELECT id, created_at FROM proposals WHERE id = ?").get(id) as Pick<ProposalRow, "id" | "created_at"> | undefined;

  const payload = {
    id,
    title: cleanString(input.title, "Proposition commerciale"),
    prospect_name: cleanString(input.prospectName),
    company_name: cleanString(input.companyName),
    sector: cleanString(input.sector),
    source_name: cleanString(input.sourceName, "Notes de réunion"),
    status: input.status,
    raw_text: input.rawText || "",
    brief_json: jsonString(input.brief),
    offer_json: jsonString(input.offer),
    proposal_json: jsonString(input.proposal),
    review_json: jsonString(input.review),
    pdf_file_name: input.pdfFileName || null,
    pdf_generated_at: input.pdfGeneratedAt || null,
    created_at: existing?.created_at || now,
    updated_at: now,
  };

  db.prepare(`
    INSERT INTO proposals (
      id, title, prospect_name, company_name, sector, source_name, status, raw_text,
      brief_json, offer_json, proposal_json, review_json, pdf_file_name, pdf_generated_at,
      created_at, updated_at
    )
    VALUES (
      @id, @title, @prospect_name, @company_name, @sector, @source_name, @status, @raw_text,
      @brief_json, @offer_json, @proposal_json, @review_json, @pdf_file_name, @pdf_generated_at,
      @created_at, @updated_at
    )
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      prospect_name = excluded.prospect_name,
      company_name = excluded.company_name,
      sector = excluded.sector,
      source_name = excluded.source_name,
      status = excluded.status,
      raw_text = excluded.raw_text,
      brief_json = excluded.brief_json,
      offer_json = excluded.offer_json,
      proposal_json = excluded.proposal_json,
      review_json = excluded.review_json,
      pdf_file_name = excluded.pdf_file_name,
      pdf_generated_at = excluded.pdf_generated_at,
      updated_at = excluded.updated_at
  `).run(payload);

  return { id };
}

export function listProposals(): ProposalListItem[] {
  const rows = getDb()
    .prepare("SELECT * FROM proposals ORDER BY datetime(updated_at) DESC")
    .all() as ProposalRow[];
  return rows.map(toListItem);
}

export function getProposalById(id: string): ProposalDetail | null {
  const row = getDb().prepare("SELECT * FROM proposals WHERE id = ?").get(id) as ProposalRow | undefined;
  return row ? toDetail(row) : null;
}

export function updateProposal(id: string, input: UpdateProposalInput): ProposalDetail | null {
  const current = getProposalById(id);
  if (!current) return null;

  const db = getDb();
  const nextStatus = input.status || current.status;
  const nextProposal = input.proposal === undefined ? current.proposal : input.proposal;
  const nextReview = input.review === undefined ? current.review : input.review;
  const nextPdfFileName = input.pdfFileName === undefined ? current.pdfFileName : input.pdfFileName;
  const nextPdfGeneratedAt = input.pdfGeneratedAt === undefined ? current.pdfGeneratedAt : input.pdfGeneratedAt;

  db.prepare(`
    UPDATE proposals SET
      status = @status,
      proposal_json = @proposal_json,
      review_json = @review_json,
      pdf_file_name = @pdf_file_name,
      pdf_generated_at = @pdf_generated_at,
      updated_at = @updated_at
    WHERE id = @id
  `).run({
    id,
    status: nextStatus,
    proposal_json: jsonString(nextProposal),
    review_json: jsonString(nextReview),
    pdf_file_name: nextPdfFileName,
    pdf_generated_at: nextPdfGeneratedAt,
    updated_at: new Date().toISOString(),
  });

  return getProposalById(id);
}
