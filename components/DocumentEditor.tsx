"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { JSONContent } from "@tiptap/core";
import { RichTextEditor } from "@/components/RichTextEditor";
import { SharePanel } from "@/components/SharePanel";
import {
  getReadableTextFromTiptapContent,
  getTiptapDocumentContent,
  getDocumentById,
  updateDocument,
  userCanAccessDocument,
  type AppDocument,
} from "@/lib/documents";
import {
  resolveSelectedUserId,
  storeSelectedUserId,
} from "@/lib/currentUser";
import type { Json } from "@/lib/supabaseClient";
import { getUsers } from "@/lib/users";

type DocumentEditorProps = {
  documentId: string;
};

type LoadStatus = "loading" | "ready" | "not-found" | "denied" | "error";
type SaveStatus = "saved" | "unsaved" | "saving" | "error";

function saveStatusLabel(status: SaveStatus) {
  switch (status) {
    case "saving":
      return "Saving";
    case "unsaved":
      return "Unsaved";
    case "error":
      return "Save error";
    case "saved":
    default:
      return "Saved";
  }
}

export function DocumentEditor({ documentId }: DocumentEditorProps) {
  const [document, setDocument] = useState<AppDocument | null>(null);
  const [currentUserId, setCurrentUserId] = useState("");
  const [currentUserName, setCurrentUserName] = useState("");
  const [ownerName, setOwnerName] = useState("Unknown owner");
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
  const [loadErrorMessage, setLoadErrorMessage] = useState("");
  const [title, setTitle] = useState("");
  const [contentJson, setContentJson] = useState<Json>(
    getTiptapDocumentContent(null, ""),
  );
  const [contentText, setContentText] = useState("");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [saveErrorMessage, setSaveErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadDocument() {
      setLoadStatus("loading");
      setLoadErrorMessage("");
      setSaveErrorMessage("");

      try {
        const users = await getUsers();

        if (users.length === 0) {
          if (isMounted) {
            setLoadStatus("error");
            setLoadErrorMessage("No seeded users found. Run the seed SQL first.");
          }
          return;
        }

        const selectedUserId = resolveSelectedUserId(users);
        const selectedUser = users.find((user) => user.id === selectedUserId);
        storeSelectedUserId(selectedUserId);

        const loadedDocument = await getDocumentById(documentId);

        if (!isMounted) {
          return;
        }

        setCurrentUserId(selectedUserId);
        setCurrentUserName(selectedUser?.name ?? "Selected user");

        if (!loadedDocument) {
          setLoadStatus("not-found");
          return;
        }

        const canAccess = await userCanAccessDocument(selectedUserId, documentId);

        if (!isMounted) {
          return;
        }

        if (!canAccess) {
          setDocument(loadedDocument);
          setLoadStatus("denied");
          return;
        }

        setDocument(loadedDocument);
        setOwnerName(
          users.find((user) => user.id === loadedDocument.owner_id)?.name ??
            "Unknown owner",
        );
        setTitle(loadedDocument.title);
        const nextContentJson = getTiptapDocumentContent(
          loadedDocument.content_json,
          loadedDocument.content_text,
        );
        setContentJson(nextContentJson);
        setContentText(
          loadedDocument.content_text ??
            getReadableTextFromTiptapContent(nextContentJson),
        );
        setSaveStatus("saved");
        setLoadStatus("ready");
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setLoadStatus("error");
        setLoadErrorMessage(
          error instanceof Error ? error.message : "Unable to load document.",
        );
      }
    }

    loadDocument();

    return () => {
      isMounted = false;
    };
  }, [documentId]);

  function markUnsaved() {
    setSaveErrorMessage("");
    setSaveStatus((currentStatus) =>
      currentStatus === "saving" ? currentStatus : "unsaved",
    );
  }

  async function handleSave() {
    if (!document) {
      return;
    }

    setSaveStatus("saving");
    setSaveErrorMessage("");

    try {
      const canSave = await userCanAccessDocument(currentUserId, document.id);

      if (!canSave) {
        setLoadStatus("denied");
        setSaveStatus("error");
        setSaveErrorMessage("Current user no longer has access to save.");
        return;
      }

      const nextTitle = title.trim() || "Untitled Document";
      const savedDocument = await updateDocument(document.id, {
        title: nextTitle,
        content_text: contentText,
        content_json: contentJson,
      });

      setDocument(savedDocument);
      setTitle(savedDocument.title);
      const savedContentJson = getTiptapDocumentContent(
        savedDocument.content_json,
        savedDocument.content_text,
      );
      setContentJson(savedContentJson);
      setContentText(
        savedDocument.content_text ??
          getReadableTextFromTiptapContent(savedContentJson),
      );
      setSaveStatus("saved");
    } catch (error) {
      setSaveStatus("error");
      setSaveErrorMessage(
        error instanceof Error ? error.message : "Unable to save document.",
      );
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        href="/"
        className="text-sm font-medium text-slate-500 underline-offset-4 hover:text-brand hover:underline"
      >
        Back to dashboard
      </Link>

      {loadStatus === "loading" ? (
        <div className="mt-6 rounded-md border border-line bg-white p-6 text-sm text-slate-600">
          Loading document...
        </div>
      ) : null}

      {loadStatus === "error" ? (
        <div className="mt-6 rounded-md border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <p className="font-semibold">Unable to load document</p>
          <p className="mt-2 leading-6">{loadErrorMessage}</p>
        </div>
      ) : null}

      {loadStatus === "not-found" ? (
        <div className="mt-6 rounded-md border border-line bg-white p-6">
          <h1 className="text-2xl font-semibold text-ink">
            Document not found
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            This document does not exist, or the id is invalid.
          </p>
        </div>
      ) : null}

      {loadStatus === "denied" ? (
        <div className="mt-6 rounded-md border border-amber-200 bg-amber-50 p-6">
          <h1 className="text-2xl font-semibold text-ink">Access denied</h1>
          <p className="mt-3 text-sm leading-6 text-amber-800">
            {currentUserName} does not own this document and it has not been
            shared with them.
          </p>
        </div>
      ) : null}

      {loadStatus === "ready" ? (
        <div className="mt-9 flex flex-col gap-7">
          <div className="flex flex-col gap-6 border-b border-line/70 pb-7 md:flex-row md:items-start md:justify-between">
            <div className="flex flex-1 flex-col gap-1">
              <label className="sr-only" htmlFor="document-title">
                Document title
              </label>
              <input
                id="document-title"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  markUnsaved();
                }}
                className="w-full border-0 bg-transparent px-0 py-1 text-4xl font-semibold leading-tight text-ink outline-none placeholder:text-slate-300 focus:ring-0"
              />
              <p className="text-sm text-slate-500">
                {document?.owner_id === currentUserId
                  ? "Owned by you"
                  : `Shared by ${ownerName}`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:pt-2">
              {document ? (
                <SharePanel
                  documentId={document.id}
                  ownerId={document.owner_id}
                  ownerName={ownerName}
                  currentUserId={currentUserId}
                />
              ) : null}
              <span className="px-1 text-xs font-medium text-slate-500">
                {saveStatusLabel(saveStatus)}
              </span>
              <button
                type="button"
                onClick={handleSave}
                disabled={saveStatus === "saving"}
                className="inline-flex h-10 items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-brand/25 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Save
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="sr-only" htmlFor="document-content">
              Rich-text content
            </label>
            <div id="document-content">
              <RichTextEditor
                key={document?.id}
                initialContent={contentJson as JSONContent}
                onChange={(change) => {
                  setContentJson(change.json as Json);
                  setContentText(change.text);
                  markUnsaved();
                }}
                onFormatApplied={markUnsaved}
              />
            </div>
          </div>

          {saveErrorMessage ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {saveErrorMessage}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
