"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createDocument, createTiptapDocumentFromText } from "@/lib/documents";
import {
  getImportedDocumentTitle,
  readImportedTextFile,
} from "@/lib/fileImport";

type FileImportButtonProps = {
  ownerId: string;
  disabled?: boolean;
};

export function FileImportButton({
  ownerId,
  disabled = false,
}: FileImportButtonProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importErrorMessage, setImportErrorMessage] = useState("");

  function openFilePicker() {
    setImportErrorMessage("");
    fileInputRef.current?.click();
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || !ownerId) {
      return;
    }

    setIsImporting(true);
    setImportErrorMessage("");

    try {
      const contentText = await readImportedTextFile(file);
      const document = await createDocument(ownerId, {
        title: getImportedDocumentTitle(file.name),
        contentText,
        contentJson: createTiptapDocumentFromText(contentText),
      });

      router.push(`/documents/${document.id}`);
    } catch (error) {
      setImportErrorMessage(
        error instanceof Error ? error.message : "Unable to import this file.",
      );
      setIsImporting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setImportErrorMessage("");
          setIsOpen(true);
        }}
        disabled={disabled || isImporting}
        className="inline-flex h-10 items-center justify-center rounded-md border border-line/80 bg-white px-4 text-sm font-medium text-ink transition hover:border-brand hover:text-brand focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:text-slate-400"
      >
        {isImporting ? "Importing..." : "Import .txt/.md"}
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 px-4 py-6">
          <div
            aria-modal="true"
            aria-labelledby="import-dialog-title"
            role="dialog"
            className="w-full max-w-lg overflow-hidden rounded-md border border-line bg-white shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line/80 px-6 py-5">
              <div>
                <h2
                  id="import-dialog-title"
                  className="text-base font-semibold text-ink"
                >
                  Import document
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Create a new editable document from a supported text file.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={isImporting}
                className="rounded-md px-2 py-1 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-ink focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed"
              >
                Close
              </button>
            </div>

            <div className="px-6 py-6">
              <div className="mb-5 rounded-md bg-slate-50 px-4 py-4">
                <p className="text-sm font-semibold text-ink">
                  Supports .txt and .md only
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Ajaia Docs imports the file contents into a new rich-text
                  document. The original file is not stored.
                </p>
              </div>
              <button
                type="button"
                onClick={openFilePicker}
                disabled={disabled || isImporting}
                className="flex min-h-40 w-full flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-white px-6 py-8 text-center transition hover:border-brand hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="text-sm font-semibold text-ink">
                  {isImporting ? "Importing file..." : "Choose file"}
                </span>
                <span className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Select a .txt or .md file to create a new editable document.
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                className="sr-only"
                onChange={handleFileChange}
              />
              <p className="mt-3 text-xs font-medium text-slate-500">
                Unsupported files and empty files are rejected before import.
              </p>
              {importErrorMessage ? (
                <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {importErrorMessage}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
