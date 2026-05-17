type DocumentAccessInput = {
  userId: string;
  ownerId: string | null;
  sharedUserIds?: string[];
};

export function canAccessDocument({
  userId,
  ownerId,
  sharedUserIds = [],
}: DocumentAccessInput) {
  if (!userId) {
    return false;
  }

  if (ownerId === userId) {
    return true;
  }

  return sharedUserIds.includes(userId);
}
