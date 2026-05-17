"use client";

import { useEffect, useState } from "react";
import {
  getDocumentShares,
  getShareableUsers,
  shareDocumentWithUser,
  type DocumentShare,
} from "@/lib/sharing";
import { type AppUser } from "@/lib/users";

type SharePanelProps = {
  documentId: string;
  ownerId: string | null;
  ownerName: string;
  currentUserId: string;
};

type SharePanelStatus = "loading" | "ready" | "error";

export function SharePanel({
  documentId,
  ownerId,
  ownerName,
  currentUserId,
}: SharePanelProps) {
  const [shares, setShares] = useState<DocumentShare[]>([]);
  const [shareableUsers, setShareableUsers] = useState<AppUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [status, setStatus] = useState<SharePanelStatus>("loading");
  const [isSharing, setIsSharing] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const isOwner = Boolean(ownerId) && currentUserId === ownerId;

  useEffect(() => {
    let isMounted = true;

    async function loadSharingData() {
      setStatus("loading");
      setErrorMessage("");

      try {
        const [nextShares, nextShareableUsers] = await Promise.all([
          getDocumentShares(documentId),
          ownerId ? getShareableUsers(ownerId, documentId) : Promise.resolve([]),
        ]);

        if (!isMounted) {
          return;
        }

        setShares(nextShares);
        setShareableUsers(nextShareableUsers);
        setSelectedUserId(nextShareableUsers[0]?.id ?? "");
        setStatus("ready");
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load sharing.",
        );
        setStatus("error");
      }
    }

    loadSharingData();

    return () => {
      isMounted = false;
    };
  }, [documentId, ownerId]);

  async function refreshSharingData() {
    const [nextShares, nextShareableUsers] = await Promise.all([
      getDocumentShares(documentId),
      ownerId ? getShareableUsers(ownerId, documentId) : Promise.resolve([]),
    ]);

    setShares(nextShares);
    setShareableUsers(nextShareableUsers);
    setSelectedUserId(nextShareableUsers[0]?.id ?? "");
  }

  async function handleShare() {
    if (!selectedUserId) {
      return;
    }

    setIsSharing(true);
    setMessage("");
    setErrorMessage("");

    try {
      const result = await shareDocumentWithUser(documentId, selectedUserId);
      await refreshSharingData();
      setMessage(
        result.alreadyShared
          ? "That user already has access."
          : `Shared with ${result.share.user?.name ?? "selected user"}.`,
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to share document.",
      );
    } finally {
      setIsSharing(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex h-10 items-center justify-center rounded-md border border-line/80 bg-white px-4 text-sm font-medium text-ink transition hover:border-brand hover:text-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
      >
        Share
      </button>

      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 px-4 py-6"
          role="presentation"
        >
          <section
            aria-modal="true"
            aria-labelledby="share-dialog-title"
            role="dialog"
            className="w-full max-w-xl overflow-hidden rounded-md border border-line bg-white shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line/80 px-6 py-5">
              <div>
                <h2
                  id="share-dialog-title"
                  className="text-base font-semibold text-ink"
                >
                  Share document
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Shared users can edit in this scoped assignment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-md px-2 py-1 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-ink focus:outline-none focus:ring-2 focus:ring-brand/20"
              >
                Close
              </button>
            </div>

            {status === "loading" ? (
              <p className="px-5 py-5 text-sm text-slate-500">
                Loading sharing...
              </p>
            ) : null}

            {status === "error" ? (
              <div className="m-5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {errorMessage}
              </div>
            ) : null}

            {status === "ready" ? (
              <div className="flex flex-col gap-6 px-6 py-6">
                <div className="rounded-md bg-slate-50 px-4 py-4">
                  <p className="text-xs font-medium text-slate-500">
                    Owner
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {ownerName}
                  </p>
                  {!isOwner ? (
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      This document is shared with you. You can edit it, but
                      only the owner can grant access.
                    </p>
                  ) : null}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    People with access
                  </h3>
                  <ul className="mt-3 flex flex-col divide-y divide-line overflow-hidden rounded-md border border-line">
                    <li className="flex items-center justify-between gap-3 px-4 py-3.5 text-sm">
                      <span className="font-medium text-ink">{ownerName}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                        Owner
                      </span>
                    </li>
                    {shares.map((share) => (
                      <li
                        key={share.id}
                        className="flex items-center justify-between gap-3 px-4 py-3.5 text-sm"
                      >
                        <span className="font-medium text-ink">
                          {share.user?.name ?? "Unknown user"}
                        </span>
                        <span className="rounded-full bg-blue-50/80 px-2 py-0.5 text-xs font-medium text-brand">
                          Editor
                        </span>
                      </li>
                    ))}
                  </ul>
                  {shares.length === 0 ? (
                    <p className="mt-2 text-sm text-slate-500">
                      No additional users have access yet.
                    </p>
                  ) : null}
                </div>

                {isOwner ? (
                  <div className="flex flex-col gap-2 border-t border-line/80 pt-5">
                    <label
                      className="text-sm font-semibold text-ink"
                      htmlFor="share-user"
                    >
                      Grant access
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <select
                        id="share-user"
                        value={selectedUserId}
                        onChange={(event) =>
                          setSelectedUserId(event.target.value)
                        }
                        disabled={shareableUsers.length === 0 || isSharing}
                        className="h-10 flex-1 rounded-md border border-line bg-white px-3 text-sm text-ink shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:text-slate-400"
                      >
                        {shareableUsers.length === 0 ? (
                          <option value="">No users available</option>
                        ) : null}
                        {shareableUsers.map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleShare}
                        disabled={!selectedUserId || isSharing}
                        className="inline-flex h-10 items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        {isSharing ? "Sharing..." : "Share"}
                      </button>
                    </div>
                  </div>
                ) : null}

                {message ? (
                  <div className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
                    {message}
                  </div>
                ) : null}

                {errorMessage && status === "ready" ? (
                  <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {errorMessage}
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>
      ) : null}
    </>
  );
}
