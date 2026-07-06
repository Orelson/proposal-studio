/**
 * lib/file-utils.ts
 * Utilitaires pour la gestion des fichiers importés dans Proposal Studio.
 */

// ── Types acceptés ──────────────────────────────────────────────────────────

export interface AcceptedFileType {
  extension: string;
  mime: string[];
  label: string;
  icon: "txt" | "md" | "pdf" | "docx" | "file";
}

export const ACCEPTED_FILE_TYPES: AcceptedFileType[] = [
  {
    extension: ".txt",
    mime: ["text/plain"],
    label: "Texte brut",
    icon: "txt",
  },
  {
    extension: ".md",
    mime: ["text/markdown", "text/x-markdown", "text/plain"],
    label: "Markdown",
    icon: "md",
  },
  {
    extension: ".pdf",
    mime: ["application/pdf"],
    label: "PDF",
    icon: "pdf",
  },
  {
    extension: ".docx",
    mime: [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    label: "Word",
    icon: "docx",
  },
];

/** Extensions valides sous forme de chaîne pour l'attribut `accept` du input. */
export const ACCEPT_ATTRIBUTE = ACCEPTED_FILE_TYPES.map((t) => t.extension).join(",");

/** Taille maximale : 10 Mo */
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_FILENAME_LENGTH = 180;

// ── Validation ──────────────────────────────────────────────────────────────

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  fileType?: AcceptedFileType;
}

/**
 * Valide un fichier en vérifiant son extension et son type MIME.
 * Les fichiers .md n'ont pas toujours un MIME cohérent selon les OS,
 * donc on privilégie l'extension.
 */
export function validateFile(file: File): FileValidationResult {
  const rawFileName = file.name.trim();

  if (!rawFileName || rawFileName.length > MAX_FILENAME_LENGTH) {
    return {
      valid: false,
      error: "Nom de fichier invalide ou trop long.",
    };
  }

  if (/[/\\\u0000-\u001f]/.test(rawFileName)) {
    return {
      valid: false,
      error: "Nom de fichier invalide : les chemins et caractères de contrôle sont refusés.",
    };
  }

  // Vérification taille
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Fichier trop lourd. Taille maximale : 10 Mo (reçu : ${formatFileSize(file.size)}).`,
    };
  }

  // Vérification extension
  const fileName = rawFileName.toLowerCase();
  const matchedType = ACCEPTED_FILE_TYPES.find((type) =>
    fileName.endsWith(type.extension)
  );

  if (!matchedType) {
    const acceptedExtensions = ACCEPTED_FILE_TYPES.map((t) => t.extension).join(", ");
    return {
      valid: false,
      error: `Format non accepté. Formats autorisés : ${acceptedExtensions}.`,
    };
  }

  const mimeType = file.type.trim().toLowerCase();
  const canTrustMime = mimeType.length > 0 && mimeType !== "application/octet-stream";
  if (canTrustMime && !matchedType.mime.includes(mimeType)) {
    return {
      valid: false,
      error: "Type MIME incohérent avec l'extension du fichier.",
    };
  }

  return { valid: true, fileType: matchedType };
}

// ── Formatage ───────────────────────────────────────────────────────────────

/**
 * Formate une taille en octets en chaîne lisible (Ko, Mo).
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

/**
 * Retourne l'icône et le label correspondant à un fichier.
 */
export function getFileTypeMeta(file: File): Pick<AcceptedFileType, "icon" | "label"> {
  const fileName = file.name.toLowerCase();
  const matched = ACCEPTED_FILE_TYPES.find((t) => fileName.endsWith(t.extension));
  return {
    icon: matched?.icon ?? "file",
    label: matched?.label ?? "Fichier",
  };
}

// ── Lecture ─────────────────────────────────────────────────────────────────

/**
 * Lit un fichier texte (.txt, .md) comme chaîne UTF-8.
 * Pour PDF et DOCX, retourne null (extraction serveur requise).
 */
export function readFileAsText(file: File): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const fileName = file.name.toLowerCase();

    // Seuls txt et md sont lisibles directement côté client
    if (!fileName.endsWith(".txt") && !fileName.endsWith(".md")) {
      resolve(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string ?? null);
    reader.onerror = () => reject(new Error("Impossible de lire le fichier."));
    reader.readAsText(file, "utf-8");
  });
}
