const supportedExtensions = [".txt", ".md"] as const;

export type SupportedFileExtension = (typeof supportedExtensions)[number];

function getFileExtension(fileName: string) {
  const lastDotIndex = fileName.lastIndexOf(".");

  if (lastDotIndex === -1) {
    return "";
  }

  return fileName.slice(lastDotIndex).toLowerCase();
}

export function getImportedDocumentTitle(fileName: string) {
  const lastDotIndex = fileName.lastIndexOf(".");
  const nameWithoutExtension =
    lastDotIndex === -1 ? fileName : fileName.slice(0, lastDotIndex);

  return nameWithoutExtension.trim() || "Imported Document";
}

export function validateImportFile(file: File) {
  const extension = getFileExtension(file.name);

  if (!supportedExtensions.includes(extension as SupportedFileExtension)) {
    throw new Error("Only .txt and .md files can be imported.");
  }

  if (file.size === 0) {
    throw new Error("This file is empty. Choose a .txt or .md file with content.");
  }
}

export async function readImportedTextFile(file: File) {
  validateImportFile(file);

  const text = await file.text();

  if (text.trim().length === 0) {
    throw new Error("This file is empty. Choose a .txt or .md file with content.");
  }

  return text;
}
