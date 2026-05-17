import { describe, expect, it } from "vitest";
import { canAccessDocument } from "../lib/access";

describe("canAccessDocument", () => {
  const ownerId = "owner-user";
  const sharedUserId = "shared-user";
  const unrelatedUserId = "unrelated-user";

  it("allows the document owner to access the document", () => {
    expect(
      canAccessDocument({
        userId: ownerId,
        ownerId,
        sharedUserIds: [],
      }),
    ).toBe(true);
  });

  it("allows a user with shared access to access the document", () => {
    expect(
      canAccessDocument({
        userId: sharedUserId,
        ownerId,
        sharedUserIds: [sharedUserId],
      }),
    ).toBe(true);
  });

  it("denies an unrelated user without owner or shared access", () => {
    expect(
      canAccessDocument({
        userId: unrelatedUserId,
        ownerId,
        sharedUserIds: [sharedUserId],
      }),
    ).toBe(false);
  });
});
