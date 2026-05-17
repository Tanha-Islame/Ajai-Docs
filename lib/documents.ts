import { canAccessDocument } from "@/lib/access";
import { createSupabaseClient, type Json } from "@/lib/supabaseClient";
import { createUuid } from "@/lib/uuid";
import { type AppUser } from "@/lib/users";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type AppDocument = {
  id: string;
  owner_id: string | null;
  title: string;
  content_json: Json | null;
  content_text: string | null;
  created_at: string;
  updated_at: string;
  owner?: AppUser;
};

export type DocumentUpdate = {
  title?: string;
  content_text?: string;
  content_json?: Json;
};

type CreateDocumentOptions = {
  title?: string;
  contentText?: string;
  contentJson?: Json;
};

function isJsonObject(value: Json | undefined): value is {
  [key: string]: Json | undefined;
} {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function createTiptapDocumentFromText(contentText: string): Json {
  const lines = contentText.split(/\r?\n/);
  const paragraphLines = lines.length > 0 ? lines : [""];

  return {
    type: "doc",
    content: paragraphLines.map((line) => {
      if (!line) {
        return {
          type: "paragraph",
        };
      }

      return {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: line,
          },
        ],
      };
    }),
  };
}

export function getTiptapDocumentContent(
  contentJson: Json | null,
  contentText: string | null,
): Json {
  if (isJsonObject(contentJson) && contentJson.type === "doc") {
    return contentJson;
  }

  return createTiptapDocumentFromText(contentText ?? "");
}

export function getReadableTextFromTiptapContent(contentJson: Json | null) {
  const textParts: string[] = [];

  function collectText(value: Json | undefined) {
    if (!isJsonObject(value)) {
      return;
    }

    if (typeof value.text === "string") {
      textParts.push(value.text);
    }

    if (Array.isArray(value.content)) {
      for (const child of value.content) {
        collectText(child);
      }
    }

    if (
      value.type === "paragraph" ||
      value.type === "heading" ||
      value.type === "listItem"
    ) {
      textParts.push("\n");
    }
  }

  collectText(contentJson ?? undefined);

  return textParts.join("").replace(/\n{3,}/g, "\n\n").trim();
}

export async function createDocument(
  ownerId: string,
  options: CreateDocumentOptions = {},
): Promise<AppDocument> {
  const supabase = createSupabaseClient();
  const documentId = createUuid();
  const title = options.title?.trim() || "Untitled Document";
  const contentText = options.contentText ?? "";
  const contentJson =
    options.contentJson ?? createTiptapDocumentFromText(contentText);

  const { data, error } = await supabase
    .from("documents")
    .insert({
      id: documentId,
      owner_id: ownerId,
      title,
      content_text: contentText,
      content_json: contentJson,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getOwnedDocuments(
  userId: string,
): Promise<AppDocument[]> {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("owner_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function getSharedDocuments(
  userId: string,
): Promise<AppDocument[]> {
  const supabase = createSupabaseClient();

  const { data: shares, error: sharesError } = await supabase
    .from("document_shares")
    .select("document_id")
    .eq("user_id", userId);

  if (sharesError) {
    throw new Error(sharesError.message);
  }

  const sharedDocumentIds = Array.from(
    new Set(
      (shares ?? [])
        .map((share) => share.document_id)
        .filter((documentId): documentId is string => Boolean(documentId)),
    ),
  );

  if (sharedDocumentIds.length === 0) {
    return [];
  }

  const { data: documents, error: documentsError } = await supabase
    .from("documents")
    .select("*")
    .in("id", sharedDocumentIds)
    .neq("owner_id", userId)
    .order("updated_at", { ascending: false });

  if (documentsError) {
    throw new Error(documentsError.message);
  }

  const ownerIds = Array.from(
    new Set(
      (documents ?? [])
        .map((document) => document.owner_id)
        .filter((ownerId): ownerId is string => Boolean(ownerId)),
    ),
  );

  if (ownerIds.length === 0) {
    return documents ?? [];
  }

  const { data: owners, error: ownersError } = await supabase
    .from("app_users")
    .select("id, name, email")
    .in("id", ownerIds);

  if (ownersError) {
    throw new Error(ownersError.message);
  }

  const ownersById = new Map((owners ?? []).map((owner) => [owner.id, owner]));

  return (documents ?? []).map((document) => ({
    ...document,
    owner: document.owner_id
      ? ownersById.get(document.owner_id)
      : undefined,
  }));
}

export async function getDocumentById(
  documentId: string,
): Promise<AppDocument | null> {
  if (!uuidPattern.test(documentId)) {
    return null;
  }

  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("id", documentId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateDocument(
  documentId: string,
  updates: DocumentUpdate,
): Promise<AppDocument> {
  if (!uuidPattern.test(documentId)) {
    throw new Error("Invalid document id.");
  }

  const supabase = createSupabaseClient();
  const nextUpdates = {
    ...updates,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("documents")
    .update(nextUpdates)
    .eq("id", documentId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function userCanAccessDocument(
  userId: string,
  documentId: string,
): Promise<boolean> {
  if (!userId || !uuidPattern.test(documentId)) {
    return false;
  }

  const supabase = createSupabaseClient();

  const { data: document, error: documentError } = await supabase
    .from("documents")
    .select("owner_id")
    .eq("id", documentId)
    .maybeSingle();

  if (documentError) {
    throw new Error(documentError.message);
  }

  if (!document) {
    return false;
  }

  if (
    canAccessDocument({
      userId,
      ownerId: document.owner_id,
    })
  ) {
    return true;
  }

  const { data: share, error: shareError } = await supabase
    .from("document_shares")
    .select("user_id")
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .maybeSingle();

  if (shareError) {
    throw new Error(shareError.message);
  }

  return canAccessDocument({
    userId,
    ownerId: document.owner_id,
    sharedUserIds: share?.user_id ? [share.user_id] : [],
  });
}
