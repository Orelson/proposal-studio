/**
 * lib/extract-text.ts
 * Extraction de texte côté serveur depuis les formats .txt, .md, .pdf, .docx.
 * Utilisé uniquement dans les Route Handlers (Node.js runtime).
 */

// ── Types ───────────────────────────────────────────────────────────────────

export interface ExtractionResult {
  text: string;
  charCount: number;
  wordCount: number;
  warning?: string; // avertissement non bloquant (ex: PDF partiellement lisible)
}

// ── Dispatcher principal ────────────────────────────────────────────────────

/**
 * Extrait le texte d'un Buffer selon l'extension du fichier.
 * @throws {Error} si le format est non supporté, le fichier vide ou illisible.
 */
export async function extractText(
  buffer: Buffer,
  filename: string
): Promise<ExtractionResult> {
  const ext = filename.toLowerCase().split(".").pop() ?? "";

  switch (ext) {
    case "txt":
    case "md":
      return extractPlainText(buffer);

    case "pdf":
      return extractPdf(buffer);

    case "docx":
      return extractDocx(buffer);

    default:
      throw new Error(
        `Format non supporté : .${ext}. Formats acceptés : .txt, .md, .pdf, .docx`
      );
  }
}

// ── Extracteurs par format ──────────────────────────────────────────────────

function extractPlainText(buffer: Buffer): ExtractionResult {
  const text = buffer.toString("utf-8").trim();

  if (!text) {
    throw new Error("Le fichier est vide.");
  }

  return buildResult(text);
}

async function extractPdf(buffer: Buffer): Promise<ExtractionResult> {
  // pdf-parse v1 exporte une fonction directement (module CommonJS)
  // On utilise require() via createRequire pour compatibilité ESM / Next.js
  let pdfParseFn: (buffer: Buffer) => Promise<{ text: string; numpages: number }>;

  try {
    const { createRequire } = await import("module");
    const requireFn = createRequire(import.meta.url);
    pdfParseFn = requireFn("pdf-parse");
  } catch {
    throw new Error(
      "Impossible de charger le module pdf-parse. Vérifiez l'installation."
    );
  }

  let data: { text: string; numpages: number };
  try {
    data = await pdfParseFn(buffer);
  } catch {
    throw new Error(
      "Impossible d'analyser ce PDF. Il est peut-être protégé, corrompu ou scanné sans OCR."
    );
  }

  const text = data.text?.trim() ?? "";

  if (!text) {
    throw new Error(
      "Aucun texte extractible dans ce PDF. Le fichier est peut-être scanné (image) et nécessite un OCR."
    );
  }

  const result = buildResult(text);

  if (data.numpages > 3 && result.wordCount < 50) {
    result.warning = `Ce PDF contient ${data.numpages} pages mais très peu de texte extractible. Il est peut-être majoritairement composé d'images.`;
  }

  return result;
}


async function extractDocx(buffer: Buffer): Promise<ExtractionResult> {
  let mammoth: typeof import("mammoth");

  try {
    mammoth = await import("mammoth");
  } catch {
    throw new Error(
      "Impossible de charger le module mammoth. Vérifiez l'installation."
    );
  }

  let result;
  try {
    result = await mammoth.extractRawText({ buffer });
  } catch {
    throw new Error(
      "Impossible d'analyser ce fichier Word. Il est peut-être corrompu."
    );
  }

  const text = result.value?.trim() ?? "";

  if (!text) {
    throw new Error("Le document Word ne contient aucun texte extractible.");
  }

  const extraction = buildResult(text);

  if (result.messages?.length > 0) {
    extraction.warning = `Avertissements lors de l'extraction : ${result.messages.map((m) => m.message).join(", ")}`;
  }

  return extraction;
}

// ── Utilitaire ──────────────────────────────────────────────────────────────

function buildResult(text: string): ExtractionResult {
  return {
    text,
    charCount: text.length,
    wordCount: text.split(/\s+/).filter(Boolean).length,
  };
}
