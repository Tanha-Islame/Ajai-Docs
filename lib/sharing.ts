import { createSupabaseClient } from "@/lib/supabaseClient";
import { createUuid } from "@/lib/uuid";
import { getUsers, type AppUser } from "@/lib/users";

export type DocumentShare = {
  id: string;
  document_id: string | null;
  user_id: string | null;
  role: string | null;
  created_at: string;
  user?: AppUser;
};

export type ShareDocumentResult = {
  share: DocumentShare;
  alreadyShared: boolean;
};

async function attachUsersToShares(shares: DocumentShare[]) {
  const userIds = Array.from(
    new Set(
      shares
        .map((share) => share.user_id)
        .filter((userId): userId is string => Boolean(userId)),
    ),
  );

  if (userIds.length === 0) {
    return shares;
  }

  const supabase = createSupabaseClient();
  const { data: users, error } = await supabase
    .from("app_users")
    .select("id, name, email")
    .in("id", userIds);

  if (error) {
    throw new Error(error.message);
  }

  const usersById = new Map((users ?? []).map((user) => [user.id, user]));

  return shares.map((share) => ({
    ...share,
    user: share.user_id ? usersById.get(share.user_id) : undefined,
  }));
}

export async function getDocumentShares(
  documentId: string,
): Promise<DocumentShare[]> {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("document_shares")
    .select("*")
    .eq("document_id", documentId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return attachUsersToShares(data ?? []);
}

async function getExistingShare(documentId: string, targetUserId: string) {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("document_shares")
    .select("*")
    .eq("document_id", documentId)
    .eq("user_id", targetUserId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  const [share] = await attachUsersToShares(data ? [data] : []);

  return share ?? null;
}

export async function shareDocumentWithUser(
  documentId: string,
  targetUserId: string,
): Promise<ShareDocumentResult> {
  const supabase = createSupabaseClient();

  const { data: document, error: documentError } = await supabase
    .from("documents")
    .select("owner_id")
    .eq("id", documentId)
    .single();

  if (documentError) {
    throw new Error(documentError.message);
  }

  if (document.owner_id === targetUserId) {
    throw new Error("The owner already has access to this document.");
  }

  const existingShare = await getExistingShare(documentId, targetUserId);

  if (existingShare) {
    return {
      share: existingShare,
      alreadyShared: true,
    };
  }

  const { data, error } = await supabase
    .from("document_shares")
    .insert({
      id: createUuid(),
      document_id: documentId,
      user_id: targetUserId,
      role: "editor",
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      const duplicateShare = await getExistingShare(documentId, targetUserId);

      if (duplicateShare) {
        return {
          share: duplicateShare,
          alreadyShared: true,
        };
      }
    }

    throw new Error(error.message);
  }

  const [share] = await attachUsersToShares([data]);

  return {
    share,
    alreadyShared: false,
  };
}

export async function getShareableUsers(
  ownerId: string,
  documentId: string,
): Promise<AppUser[]> {
  const [users, shares] = await Promise.all([
    getUsers(),
    getDocumentShares(documentId),
  ]);
  const sharedUserIds = new Set(shares.map((share) => share.user_id));

  return users.filter(
    (user) => user.id !== ownerId && !sharedUserIds.has(user.id),
  );
}
