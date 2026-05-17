"use client";

import { type AppUser } from "@/lib/users";

export type UserSwitcherStatus = "loading" | "ready" | "empty" | "error";

type UserSwitcherProps = {
  users: AppUser[];
  selectedUserId: string;
  status: UserSwitcherStatus;
  errorMessage: string;
  onSelectedUserChange: (userId: string) => void;
};

export function UserSwitcher({
  users,
  selectedUserId,
  status,
  errorMessage,
  onSelectedUserChange,
}: UserSwitcherProps) {
  return (
    <div className="flex flex-col gap-1.5 sm:min-w-56">
      <label
        className="text-xs font-medium text-slate-500"
        htmlFor="current-user"
      >
        Current user
      </label>

      {status === "loading" ? (
        <div className="flex h-10 items-center rounded-md border border-line/80 bg-white px-3 text-sm text-slate-500">
          Loading users...
        </div>
      ) : null}

      {status === "error" ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <p className="font-semibold">Failed to load users</p>
          <p className="mt-1 leading-5">{errorMessage}</p>
        </div>
      ) : null}

      {status === "empty" ? (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          No users found. Run the seed data in hosted Supabase.
        </div>
      ) : null}

      {status === "ready" ? (
        <select
          id="current-user"
          value={selectedUserId}
          onChange={(event) => onSelectedUserChange(event.target.value)}
          className="h-10 min-w-56 rounded-md border border-line/80 bg-white px-3 text-sm font-medium text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
        >
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      ) : null}
    </div>
  );
}
