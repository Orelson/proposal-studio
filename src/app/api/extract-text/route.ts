/**
 * app/api/extract-text/route.ts
 * Route Handler POST — extraction de texte depuis un fichier uploadé.
 * Runtime : Node.js (nécessaire pour pdf-parse et mammoth).
 */

import { NextRequest, NextResponse } from "next/server";
import { extractText } from "@/lib/extract-text";
import { validateFile } from "@/lib/file-utils";
import { FILE_UPLOAD_BODY_LIMIT_BYTES, requireAuthenticatedRequest, validateApiRequest } from "@/lib/security";

// Force le runtime Node.js (pas Edge — requis pour pdf-parse & mammoth)
export const runtime = "nodejs";

// ── Types de réponse ────────────────────────────────────────────────────────

export interface ExtractTextSuccess {
  ok: true;
  filename: string;
  extension: string;
  text: string;
  charCount: number;
  wordCount: number;
  warning?: string;
}

export interface ExtractTextError {
  ok: false;
  error: string;
}

export type ExtractTextResponse = ExtractTextSuccess | ExtractTextError;

// ── Handler POST ─────────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse<ExtractTextResponse>> {
  const securityError = validateApiRequest(request, {
    maxContentLengthBytes: FILE_UPLOAD_BODY_LIMIT_BYTES,
  });
  if (securityError) return securityError;
  const authError = requireAuthenticatedRequest(request);
  if (authError) return authError;

  // 1. Lire le FormData
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Requête invalide : impossible de lire le FormData." },
      { status: 400 }
    );
  }

  // 2. Récupérer le fichier
  const fileEntry = formData.get("file");

  if (!fileEntry || typeof fileEntry === "string") {
    return NextResponse.json(
      { ok: false, error: 'Aucun fichier reçu. Le champ doit s\'appeler "file".' },
      { status: 400 }
    );
  }

  const file = fileEntry as File;

  // 3. Valider via file-utils (extension + taille)
  const validation = validateFile(file);
  if (!validation.valid) {
    return NextResponse.json(
      { ok: false, error: validation.error ?? "Fichier invalide." },
      { status: 422 }
    );
  }

  // 4. Vérification taille à nouveau côté serveur (défense en profondeur)
  const MAX_BYTES = 10 * 1024 * 1024; // 10 Mo
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Le fichier dépasse la limite de 10 Mo." },
      { status: 413 }
    );
  }

  // 5. Vérifier que le fichier n'est pas vide
  if (file.size === 0) {
    return NextResponse.json(
      { ok: false, error: "Le fichier est vide." },
      { status: 422 }
    );
  }

  // 6. Convertir en Buffer
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // 7. Extraire le texte
  try {
    const result = await extractText(buffer, file.name);
    const extension = file.name.toLowerCase().split(".").pop() ?? "";

    return NextResponse.json({
      ok: true,
      filename: file.name,
      extension,
      text: result.text,
      charCount: result.charCount,
      wordCount: result.wordCount,
      warning: result.warning,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur inconnue lors de l'extraction.";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 422 }
    );
  }
}
