import { type AppUser } from "@/lib/users";

const selectedUserStorageKey = "ajaia-docs:selected-user-id";

export function getStoredSelectedUserId() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(selectedUserStorageKey);
}

export function storeSelectedUserId(userId: string) {
  window.localStorage.setItem(selectedUserStorageKey, userId);
}

export function resolveSelectedUserId(users: AppUser[]) {
  const storedUserId = getStoredSelectedUserId();
  const selectedUser =
    users.find((user) => user.id === storedUserId) ?? users[0] ?? null;

  return selectedUser?.id ?? "";
}
