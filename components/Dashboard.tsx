"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DocumentCard } from "@/components/DocumentCard";
import { DocumentList } from "@/components/DocumentList";
import { EmptyState } from "@/components/EmptyState";
import { FileImportButton } from "@/components/FileImportButton";
import {
  UserSwitcher,
  type UserSwitcherStatus,
} from "@/components/UserSwitcher";
import {
  createDocument,
  getOwnedDocuments,
  getSharedDocuments,
  type AppDocument,
} from "@/lib/documents";
import {
  resolveSelectedUserId,
  storeSelectedUserId,
} from "@/lib/currentUser";
import { type AppUser, getUsers } from "@/lib/users";

type DocumentsStatus = "idle" | "loading" | "ready" | "error";

function formatUpdatedAt(updatedAt: string) {
  return `Updated ${new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(updatedAt))}`;
}

export function Dashboard() {
  const router = useRouter();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [userStatus, setUserStatus] =
    useState<UserSwitcherStatus>("loading");
  const [userErrorMessage, setUserErrorMessage] = useState("");
  const [ownedDocuments, setOwnedDocuments] = useState<AppDocument[]>([]);
  const [sharedDocuments, setSharedDocuments] = useState<AppDocument[]>([]);
  const [documentsStatus, setDocumentsStatus] =
    useState<DocumentsStatus>("idle");
  const [documentsErrorMessage, setDocumentsErrorMessage] = useState("");
  const [isCreatingDocument, setIsCreatingDocument] = useState(false);
  const [createErrorMessage, setCreateErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadUsers() {
      try {
        const loadedUsers = await getUsers();

        if (!isMounted) {
          return;
        }

        setUsers(loadedUsers);

        if (loadedUsers.length === 0) {
          setUserStatus("empty");
          return;
        }

        const nextSelectedUserId = resolveSelectedUserId(loadedUsers);
        setSelectedUserId(nextSelectedUserId);
        storeSelectedUserId(nextSelectedUserId);
        setUserStatus("ready");
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setUserErrorMessage(
          error instanceof Error ? error.message : "Unknown Supabase error.",
        );
        setUserStatus("error");
      }
    }

    loadUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedUserId) {
      return;
    }

    let isMounted = true;

    async function loadDocuments() {
      setDocumentsStatus("loading");
      setDocumentsErrorMessage("");

      try {
        const [owned, shared] = await Promise.all([
          getOwnedDocuments(selectedUserId),
          getSharedDocuments(selectedUserId),
        ]);

        if (!isMounted) {
          return;
        }

        setOwnedDocuments(owned);
        setSharedDocuments(shared);
        setDocumentsStatus("ready");
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setDocumentsErrorMessage(
          error instanceof Error ? error.message : "Unknown document error.",
        );
        setDocumentsStatus("error");
      }
    }

    loadDocuments();

    return () => {
      isMounted = false;
    };
  }, [selectedUserId]);

  function handleSelectedUserChange(userId: string) {
    setSelectedUserId(userId);
    storeSelectedUserId(userId);
    setCreateErrorMessage("");
  }

  async function handleCreateDocument() {
    if (!selectedUserId) {
      return;
    }

    setIsCreatingDocument(true);
    setCreateErrorMessage("");

    try {
      const document = await createDocument(selectedUserId);
      router.push(`/documents/${document.id}`);
    } catch (error) {
      setCreateErrorMessage(
        error instanceof Error ? error.message : "Unable to create document.",
      );
      setIsCreatingDocument(false);
    }
  }

  const canCreateDocument = userStatus === "ready" && selectedUserId;

  return (
    <section className="flex flex-col gap-10">
      <div className="flex flex-col gap-6 border-b border-line/70 pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal text-ink">
            Documents
          </h1>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Lightweight docs owned by or shared with the selected reviewer.
          </p>
        </div>

        <div className="flex flex-col gap-4 lg:items-end">
          <UserSwitcher
            users={users}
            selectedUserId={selectedUserId}
            status={userStatus}
            errorMessage={userErrorMessage}
            onSelectedUserChange={handleSelectedUserChange}
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleCreateDocument}
              disabled={!canCreateDocument || isCreatingDocument}
              className="inline-flex h-10 items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-brand/25 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isCreatingDocument ? "Creating..." : "New Document"}
            </button>
            <FileImportButton
              ownerId={selectedUserId}
              disabled={!canCreateDocument || isCreatingDocument}
            />
          </div>
          <p className="text-xs text-slate-500">
            Import supports .txt and .md files only.
          </p>
        </div>
      </div>

      {createErrorMessage ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {createErrorMessage}
        </div>
      ) : null}

      <div className="grid gap-12 lg:grid-cols-2">
        <DocumentList
          title="My Documents"
          description="Documents owned by the selected user."
          count={ownedDocuments.length}
        >
          {documentsStatus === "loading" ? (
            <EmptyState
              title="Loading documents"
              description="Fetching your saved documents from Supabase."
            />
          ) : null}

          {documentsStatus === "error" ? (
            <EmptyState
              title="Failed to load documents"
              description={documentsErrorMessage}
            />
          ) : null}

          {documentsStatus === "ready" && ownedDocuments.length === 0 ? (
            <EmptyState
              title="No documents yet"
              description="Create a document to see it appear here."
            />
          ) : null}

          {documentsStatus === "ready" && ownedDocuments.length > 0 ? (
            <div className="flex flex-col divide-y divide-line/60">
              {ownedDocuments.map((document) => (
                <DocumentCard
                  key={document.id}
                  href={`/documents/${document.id}`}
                  title={document.title}
                  description={document.content_text || "No content yet."}
                  meta={formatUpdatedAt(document.updated_at)}
                />
              ))}
            </div>
          ) : null}
        </DocumentList>

        <DocumentList
          title="Shared With Me"
          description="Documents other users have shared with this user."
          count={sharedDocuments.length}
        >
          {documentsStatus === "loading" ? (
            <EmptyState
              title="Loading shared documents"
              description="Fetching documents shared with the selected user."
            />
          ) : null}

          {documentsStatus === "error" ? (
            <EmptyState
              title="Failed to load shared documents"
              description={documentsErrorMessage}
            />
          ) : null}

          {documentsStatus === "ready" && sharedDocuments.length === 0 ? (
            <EmptyState
              title="Nothing shared yet"
              description="Documents other users share with you will appear here."
            />
          ) : null}

          {documentsStatus === "ready" && sharedDocuments.length > 0 ? (
            <div className="flex flex-col divide-y divide-line/60">
              {sharedDocuments.map((document) => (
                <DocumentCard
                  key={document.id}
                  href={`/documents/${document.id}`}
                  title={document.title}
                  description={document.content_text || "No content yet."}
                  badge="Shared"
                  meta={`Owned by ${document.owner?.name ?? "Unknown owner"} - ${formatUpdatedAt(document.updated_at)}`}
                />
              ))}
            </div>
          ) : null}
        </DocumentList>
      </div>
    </section>
  );
}
